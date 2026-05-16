import { prisma } from "../databases/prisma.database.js";
import {
  ConflictError,
  NotFoundError,
  DependencyError,
} from "../utils/errorTypes.util.js";

class ServiceOptionAttributeService {
  async create(data) {
    const existingOptionAttribute =
      await prisma.serviceOptionAttribute.findFirst({
        where: {
          deletedAt: null,
          attribute_name: data.attribute_name,
        },
      });

    if (existingOptionAttribute) {
      throw new ConflictError("Ya existe otro atributo con este nombre");
    }

    return await prisma.serviceOptionAttribute.create({
      data,
    });
  }

  async findAll({ page = 1, limit = 10, ...filters } = {}) {
    const where = {
      deletedAt: null,
    };

    if (filters.attribute_name) {
      where.attribute_name = {
        contains: filters.attribute_name,
        mode: "insensitive",
      };
    }

    if (filters.attribute_description) {
      where.attribute_description = {
        contains: filters.attribute_description,
        mode: "insensitive",
      };
    }

    if (filters.search) {
      where.OR = [
        {
          attribute_name: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          attribute_description: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [total, data] = await prisma.$transaction([
      prisma.serviceOptionAttribute.count({ where }),
      prisma.serviceOptionAttribute.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const meta = {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };

    return { data, meta };
  }

  async findById(id) {
    const optionAttribute = await prisma.serviceOptionAttribute.findUnique({
      where: {
        attribute_id: Number(id),
      },
    });

    if (!optionAttribute) {
      throw new NotFoundError("Atributo de opción de servicio no encontrado");
    }

    return optionAttribute;
  }

  async update(id, data) {
    await this.findById(id);

    if (data.attribute_name) {
      const existingOptionAttribute =
        await prisma.serviceOptionAttribute.findFirst({
          where: {
            deletedAt: null,
            attribute_name: data.attribute_name,
            attribute_id: {
              not: Number(id),
            },
          },
        });

      if (existingOptionAttribute) {
        throw new ConflictError("Ya existe otro atributo con este nombre");
      }
    }

    return await prisma.serviceOptionAttribute.update({
      where: {
        attribute_id: Number(id),
      },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id) {
    const optionAttribute = await prisma.serviceOptionAttribute.findUnique({
      where: {
        attribute_id: Number(id),
      },
    });

    if (!optionAttribute) {
      throw new NotFoundError("Atributo de opción de servicio no encontrado");
    }

    return await prisma.serviceOptionAttribute.update({
      where: {
        attribute_id: Number(id),
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}

export default new ServiceOptionAttributeService();
