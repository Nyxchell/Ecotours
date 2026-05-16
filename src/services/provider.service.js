import { prisma } from "../databases/prisma.database.js";
import {
  ConflictError,
  NotFoundError,
  DependencyError,
} from "../utils/errorTypes.util.js";

class ProviderService {
  async create(data) {
    const existingProvider = await prisma.provider.findFirst({
      where: {
        OR: [
          {
            provider_identity_document: data.provider_identity_document,
          },
          {
            provider_email: data.provider_email,
          },
        ],
        deletedAt: null,
      },
    });

    if (existingProvider) {
      throw new ConflictError(
        "Ya existe un proveedor con este documento de identidad o correo electrónico"
      );
    }

    return await prisma.provider.create({ data });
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

    if (filters.provider_name) {
      where.provider_name = {
        contains: filters.provider_name,
        mode: "insensitive",
      };
    }
    if (filters.provider_description) {
      where.provider_description = {
        contains: filters.provider_description,
        mode: "insensitive",
      };
    }
    if (filters.provider_identity_document) {
      where.provider_identity_document = {
        contains: filters.provider_identity_document,
        mode: "insensitive",
      };
    }
    if (filters.provider_address) {
      where.provider_address = {
        contains: filters.provider_address,
        mode: "insensitive",
      };
    }
    if (filters.provider_phone) {
      where.provider_phone = {
        contains: filters.provider_phone,
        mode: "insensitive",
      };
    }
    if (filters.provider_mobile) {
      where.provider_mobile = {
        contains: filters.provider_mobile,
        mode: "insensitive",
      };
    }
    if (filters.provider_email) {
      where.provider_email = {
        contains: filters.provider_email,
        mode: "insensitive",
      };
    }
    if (filters.search) {
      where.OR = [
        { provider_name: { contains: filters.search, mode: "insensitive" } },
        {
          provider_description: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          provider_identity_document: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        { provider_address: { contains: filters.search, mode: "insensitive" } },
        { provider_phone: { contains: filters.search, mode: "insensitive" } },
        { provider_mobile: { contains: filters.search, mode: "insensitive" } },
        { provider_email: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const [providers, count] = await Promise.all([
      prisma.provider.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.provider.count({ where }),
    ]);

    const meta = {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    };

    return { providers, meta };
  }

  async findById(id) {
    const provider = await prisma.provider.findUnique({
      where: {
        provider_id: Number(id),
      },
    });

    if (!provider) {
      throw new NotFoundError("Proveedor no encontrado");
    }

    return provider;
  }

  async update(id, data) {
    id = Number(id);
    this.findById(id);

    if (data.provider_identity_document) {
      const existingDocument = await prisma.provider.findFirst({
        where: {
          OR: [
            {
              provider_identity_document: data.provider_identity_document,
            },
            {
              provider_email: data.provider_email,
            },
          ],
          provider_id: { not: id },
        },
      });

      if (existingDocument) {
        throw new ConflictError(
          "Ya existe otro proveedor con este documento de identidad o correo electrónico"
        );
      }
    }

    return await prisma.provider.update({
      where: {
        provider_id: id,
      },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id) {
    id = Number(id);
    this.findById(id);

    const haveDependencies = await prisma.serviceOption.findFirst({
      where: {
        provider_id: id,
      },
    });

    if (haveDependencies) {
      throw new DependencyError("El proveedor tiene dependencias");
    }

    return await prisma.provider.update({
      where: {
        provider_id: id,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}

export default new ProviderService();
