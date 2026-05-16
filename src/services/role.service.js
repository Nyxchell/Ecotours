import { prisma } from "../databases/prisma.database.js";
import {
	ConflictError,
	NotFoundError,
	DependencyError,
} from "../utils/errorTypes.util.js";

class RoleService {
	async create(data) {
		const { permissions, ...roleData } = data;

		const existingRole = await prisma.role.findFirst({
			where: {
				role_name: roleData.role_name,
				deletedAt: null,
			},
		});

		if (existingRole) {
			throw new ConflictError("Ya existe un rol con este nombre");
		}

		return await prisma.$transaction(async (tx) => {
			const role = await tx.role.create({
				data: roleData,
			});

			if (permissions && permissions.length > 0) {
				await tx.rolePermission.createMany({
					data: permissions.map((permissionId) => ({
						role_id: role.role_id,
						permission_id: permissionId,
					})),
				});
			}

			return this.findById(role.role_id, tx);
		});
	}

	async findAll({ page = 1, limit = 10, ...filters } = {}) {
		let where = {
			deletedAt: null,
		};

		if (typeof page !== "number") {
			page = Number(page);
		}

		if (typeof limit !== "number") {
			limit = Number(limit);
		}

		if (filters.role_name) {
			where.role_name = {
				contains: filters.role_name,
				mode: "insensitive",
			};
		}

		if (filters.role_description) {
			where.role_description = {
				contains: filters.role_description,
				mode: "insensitive",
			};
		}

		if (filters.search) {
			where.OR = [
				{ role_name: { contains: filters.search, mode: "insensitive" } },
				{
					role_description: {
						contains: filters.search,
						mode: "insensitive",
					},
				},
			];
		}

		const [roles, count] = await Promise.all([
			prisma.role.findMany({
				where,
				skip: (page - 1) * limit,
				take: limit,
				include: {
					role_permission: {
						include: {
							permission: true,
						},
					},
				},
			}),
			prisma.role.count({ where }),
		]);

		roles.forEach((role) => {
			role.permissions = role.role_permission.map((rp) => rp.permission);
			delete role.role_permission;
		});

		const meta = {
			page,
			limit,
			total: count,
			totalPages: Math.ceil(count / limit),
		};

		return { roles, meta };
	}

	async findById(id, tx = prisma) {
		const role = await tx.role.findUnique({
			where: {
				role_id: Number(id),
				deletedAt: null,
			},
			include: {
				role_permission: {
					include: {
						permission: true,
					},
				},
			},
		});

		if (!role) {
			throw new NotFoundError("Rol no encontrado");
		}

		role.permissions = role.role_permission.map((rp) => rp.permission);
		delete role.role_permission;

		return role;
	}

	async update(id, data) {
		id = Number(id);
		await this.findById(id);

		const { permissions, ...roleData } = data;

		if (roleData.role_name) {
			const existingRole = await prisma.role.findFirst({
				where: {
					role_name: roleData.role_name,
					role_id: { not: id },
					deletedAt: null,
				},
			});

			if (existingRole) {
				throw new ConflictError("Ya existe otro rol con este nombre");
			}
		}

		return await prisma.$transaction(async (tx) => {
			await tx.role.update({
				where: { role_id: id },
				data: {
					...roleData,
					updatedAt: new Date(),
				},
			});

			if (permissions) {
				// Delete existing permissions
				await tx.rolePermission.deleteMany({
					where: { role_id: id },
				});

				// Add new permissions
				if (permissions.length > 0) {
					await tx.rolePermission.createMany({
						data: permissions.map((permissionId) => ({
							role_id: id,
							permission_id: permissionId,
						})),
					});
				}
			}

			return this.findById(id, tx);
		});
	}

	async delete(id) {
		id = Number(id);
		await this.findById(id);

		const haveDependencies = await prisma.userRole.findFirst({
			where: {
				role_id: id,
			},
		});

		if (haveDependencies) {
			throw new DependencyError("El rol tiene usuarios asignados");
		}

		return await prisma.role.update({
			where: {
				role_id: id,
			},
			data: {
				deletedAt: new Date(),
			},
		});
	}
}

export default new RoleService();
