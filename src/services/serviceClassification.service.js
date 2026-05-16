import { prisma } from "../databases/prisma.database.js";
import {
  ConflictError,
  NotFoundError,
  DependencyError,
} from "../utils/errorTypes.util.js";

class ServiceClassificationService {
  async create(data) {
    const existingClassification = await prisma.serviceClassification.findFirst(
      {
        where: {
          service_classification_name: data.service_classification_name,
          deletedAt: null,
        },
      }
    );

    if (existingClassification) {
      throw new ConflictError("Ya existe otra clasificación con este nombre");
    }

    return await prisma.serviceClassification.create({
      data: {
        service_classification_name: data.service_classification_name,
        service_classification_description:
          data.service_classification_description || null,
      },
    });
  }

  async findAll({ page = 1, limit = 10, ...filters } = {}) {
    const where = { deletedAt: null };

    if (filters.name) {
      where.service_classification_name = {
        contains: filters.name,
        mode: "insensitive",
      };
    }
    if (filters.description) {
      where.service_classification_description = {
        contains: filters.description,
        mode: "insensitive",
      };
    }
    if (filters.search) {
      where.OR = [
        {
          service_classification_name: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          service_classification_description: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.serviceClassification.count({ where }),
      prisma.serviceClassification.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { service_classification_name: "asc" },
      }),
    ]);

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
    const classification = await prisma.serviceClassification.findUnique({
      where: { service_classification_id: Number(id), deletedAt: null },
    });

    if (!classification) {
      throw new NotFoundError("Clasificación no encontrada");
    }

    return classification;
  }

  async update(id, data) {
    await this.findById(id);

    if (data.service_classification_name) {
      const existingClassification =
        await prisma.serviceClassification.findFirst({
          where: {
            service_classification_name: data.service_classification_name,
            service_classification_id: { not: Number(id) },
            deletedAt: null,
          },
        });

      if (existingClassification) {
        throw new ConflictError("Ya existe otra clasificación con este nombre");
      }
    }

    return await prisma.serviceClassification.update({
      where: { service_classification_id: Number(id) },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id) {
    await this.findById(id);

    const servicesWithDependency = await prisma.service.findMany({
      where: {
        service_classification_id: Number(id),
        deletedAt: null,
      },
    });

    if (servicesWithDependency.length > 0) {
      throw new DependencyError(
        "No se puede eliminar la clasificación porque tiene servicios asociados"
      );
    }

    return await prisma.serviceClassification.update({
      where: { service_classification_id: Number(id) },
      data: { deletedAt: new Date() },
    });
  }
}

export default new ServiceClassificationService();
