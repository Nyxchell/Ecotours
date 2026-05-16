import { prisma } from "../databases/prisma.database.js";
import { ConflictError, NotFoundError } from "../utils/errorTypes.util.js";

class ServiceService {
  async create(data) {
    const existingService = await prisma.service.findFirst({
      where: {
        service_name: data.service_name,
        deletedAt: null,
      },
    });

    if (existingService) {
      throw new ConflictError("Ya existe otro servicio con este nombre");
    }

    const existingClassification =
      await prisma.serviceClassification.findUnique({
        where: {
          service_classification_id: data.service_classification_id,
          deletedAt: null,
        },
      });

    if (!existingClassification) {
      throw new NotFoundError("Clasificación no encontrada");
    }

    return await prisma.service.create({
      data: {
        service_name: data.service_name,
        service_description: data.service_description || null,
        service_classification_id: data.service_classification_id,
      },
    });
  }

  async findAll({ page = 1, limit = 10, ...filters } = {}) {
    let where = { deletedAt: null };

    if (filters.name) {
      where.service_name = {
        contains: filters.name,
        mode: "insensitive",
      };
    }
    if (filters.description) {
      where.service_description = {
        contains: filters.description,
        mode: "insensitive",
      };
    }
    if (filters.classification_id) {
      where.service_classification_id = filters.classification_id;
    }
    if (filters.search) {
      where.OR = [
        {
          service_name: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          service_description: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
      ];
    }

    const total = await prisma.service.count({ where });

    const items = await prisma.service.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id) {
    const service = await prisma.service.findUnique({
      where: {
        service_id: Number(id),
        deletedAt: null,
      },
    });

    if (!service) {
      throw new NotFoundError("Servicio no encontrado");
    }

    return service;
  }

  async update(id, data) {
    await this.findById(Number(id));

    if (data.service_name) {
      const existingService = await prisma.service.findFirst({
        where: {
          service_name: data.service_name,
          service_id: { not: Number(id) },
          deletedAt: null,
        },
      });

      if (existingService) {
        throw new ConflictError("Ya existe otro servicio con este nombre");
      }
    }

    return await prisma.service.update({
      where: {
        service_id: Number(id),
      },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id) {
    await this.findById(Number(id));

    let dependencies = {
      serviceOptions: [],
      touristPackages: [],
    };

    dependencies.serviceOptions = await prisma.serviceOption.findMany({
      where: { service_id: Number(id) },
    });

    dependencies.touristPackages = await prisma.touristPackageService.findMany({
      where: { service_id: Number(id) },
    });

    if (dependencies.serviceOptions.length > 0) {
      throw new DependencyError(
        "No se puede eliminar el servicio porque tiene opciones asociadas"
      );
    }

    if (dependencies.touristPackages.length > 0) {
      throw new DependencyError(
        "No se puede eliminar el servicio porque tiene paquetes turísticos asociados"
      );
    }

    return await prisma.service.update({
      where: {
        service_id: Number(id),
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}

export default new ServiceService();
