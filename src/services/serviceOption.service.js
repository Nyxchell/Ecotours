import { prisma } from "../databases/prisma.database.js";
import {
  ConflictError,
  NotFoundError,
  DependencyError,
} from "../utils/errorTypes.util.js";

class ServiceOptionService {
  async create(data) {
    const [existingOption, existingService, existingProvider] =
      await prisma.$transaction([
        prisma.serviceOption.findFirst({
          where: {
            service_option_name: data.service_option_name,
            service_id: Number(data.service_id),
            provider_id: Number(data.provider_id),
            deletedAt: null,
          },
        }),
        prisma.service.findUnique({
          where: {
            service_id: Number(data.service_id),
            deletedAt: null,
          },
        }),
        prisma.provider.findUnique({
          where: {
            provider_id: Number(data.provider_id),
            deletedAt: null,
          },
        }),
      ]);

    if (existingOption) {
      throw new ConflictError(
        "Ya existe otra opción con este nombre, servicio y proveedor"
      );
    }

    if (!existingService) {
      throw new NotFoundError("Servicio no encontrado");
    }

    if (!existingProvider) {
      throw new NotFoundError("Proveedor no encontrado");
    }

    let [serviceOption, sellPrice] = await prisma.$transaction(async (tx) => {
      const serviceOption = await tx.serviceOption.create({
        data: {
          service_option_name: data.service_option_name,
          service_option_description: data.service_option_description || null,
          service_policy: data.service_policy || null,
          service_id: Number(data.service_id),
          provider_id: Number(data.provider_id),
        },
        include: {
          service: true,
          provider: true,
        },
      });

      const sellPrice = await tx.serviceOptionSellPrice.create({
        data: {
          service_option_id: Number(serviceOption.service_option_id),
          sell_price: Number(data.sell_price),
          validity_date: new Date(),
        },
      });

      return [serviceOption, sellPrice];
    });

    serviceOption.service_option_sell_price = sellPrice;
    delete serviceOption.service_id;
    delete serviceOption.provider_id;

    return serviceOption;
  }

  async findAll({ page = 1, limit = 10, ...filters } = {}) {
    const where = { deletedAt: null };

    if (filters.service_option_name) {
      where.service_option_name = {
        contains: filters.service_option_name,
        mode: "insensitive",
      };
    }
    if (filters.service_option_description) {
      where.service_option_description = {
        contains: filters.service_option_description,
        mode: "insensitive",
      };
    }
    if (filters.service_id) {
      where.service = {
        service_id: Number(filters.service_id),
      };
    }
    if (filters.provider_id) {
      where.provider = {
        provider_id: Number(filters.provider_id),
      };
    }
    if (filters.search) {
      where.OR = [
        {
          service_option_name: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          service_option_description: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          service: {
            service_name: { contains: filters.search, mode: "insensitive" },
          },
        },
        {
          provider: {
            provider_name: { contains: filters.search, mode: "insensitive" },
          },
        },
      ];
    }

    let [total, serviceOptions] = await prisma.$transaction(async (tx) => {
      const total = await tx.serviceOption.count({ where });
      const serviceOptions = await tx.serviceOption.findMany({
        where,
        include: {
          service: true,
          provider: true,
          service_option_sell_price: {
            orderBy: {
              validity_date: "desc",
            },
            take: 1,
            where: {
              deletedAt: null,
            },
          },
          service_option_attribute_value: {
            include: {
              ServiceOptionAttribute: true
            }
          },
        },
        skip: (page - 1) * limit,
        take: limit,
      });

      serviceOptions.forEach((serviceOption) => {
        serviceOption.service_option_sell_price =
          serviceOption.service_option_sell_price[0];
        serviceOption.service_option_sell_price.sell_price = Number(
          serviceOption.service_option_sell_price.sell_price
        );

        serviceOption.service_option_attribute_value.forEach((attributeValue) => {
          delete attributeValue.attribute_id
          delete attributeValue.service_option_id
        });

        delete serviceOption.service_id;
        delete serviceOption.provider_id;
      });

      return [total, serviceOptions];
    });

    const meta = {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };

    return { meta, serviceOptions };
  }

  async findById(id) {
    const serviceOption = await prisma.serviceOption.findUnique({
      where: { service_option_id: Number(id), deletedAt: null },
      include: {
        service: true,
        provider: true,
        service_option_sell_price: {
          orderBy: {
            validity_date: "desc",
          },
          take: 1,
          where: {
            deletedAt: null,
          },
        },
      },
    });

    if (!serviceOption) {
      throw new NotFoundError("Opción de servicio no encontrada");
    }

    serviceOption.service_option_sell_price =
      serviceOption.service_option_sell_price[0];
    serviceOption.service_option_sell_price.sell_price = Number(
      serviceOption.service_option_sell_price.sell_price
    );

    delete serviceOption.service_id;
    delete serviceOption.provider_id;

    return serviceOption;
  }

  async update(id, data) {
    await this.findById(id);

    if (data.service_id) {
      data.service_id = Number(data.service_id);
    }
    if (data.provider_id) {
      data.provider_id = Number(data.provider_id);
    }

    let serviceOption, sellPrice;
    if (data.sell_price) {
      const price = Number(data.sell_price);
      delete data.sell_price;

      await prisma.$transaction(async (tx) => {
        if (data.service_id) {
          const service = await prisma.service.findUnique({
            where: { service_id: Number(data.service_id), deletedAt: null },
          });
          if (!service) {
            throw new NotFoundError("Servicio no encontrado");
          }
        }
        if (data.provider_id) {
          const provider = await prisma.provider.findUnique({
            where: { provider_id: Number(data.provider_id), deletedAt: null },
          });
          if (!provider) {
            throw new NotFoundError("Proveedor no encontrado");
          }
        }

        serviceOption = await prisma.serviceOption.update({
          where: { service_option_id: Number(id) },
          data: {
            ...data,
            updatedAt: new Date(),
          },
          include: {
            service: true,
            provider: true,
          },
        });

        const existingServiceOption = await prisma.serviceOption.findMany({
          where: {
            service_option_name: serviceOption.service_option_name,
            service_id: Number(serviceOption.service_id),
            provider_id: Number(serviceOption.provider_id),
            deletedAt: null,
            service_option_id: {
              not: Number(id),
            },
          },
        });

        if (existingServiceOption.length > 0) {
          throw new ConflictError(
            "Ya existe otra opción con el mismo nombre, servicio y proveedor"
          );
        }

        delete serviceOption.service_id;
        delete serviceOption.provider_id;

        const existingSellPrice = await prisma.serviceOptionSellPrice.findFirst(
          {
            orderBy: {
              validity_date: "desc",
            },
            where: {
              service_option_id: Number(serviceOption.service_option_id),
              deletedAt: null,
            },
            take: 1,
          }
        );

        if (
          !existingSellPrice ||
          Number(existingSellPrice.sell_price) !== Number(price)
        ) {
          sellPrice = await tx.serviceOptionSellPrice.create({
            data: {
              service_option_id: Number(serviceOption.service_option_id),
              sell_price: price,
              validity_date: new Date(),
            },
          });
          serviceOption.service_option_sell_price = sellPrice;
        } else {
          serviceOption.service_option_sell_price = existingSellPrice;
        }
      });
    } else {
      await prisma.$transaction(async (tx) => {
        if (data.service_id) {
          const service = await prisma.service.findUnique({
            where: { service_id: Number(data.service_id), deletedAt: null },
          });
          if (!service) {
            throw new NotFoundError("Servicio no encontrado");
          }
        }
        if (data.provider_id) {
          const provider = await prisma.provider.findUnique({
            where: { provider_id: Number(data.provider_id), deletedAt: null },
          });
          if (!provider) {
            throw new NotFoundError("Proveedor no encontrado");
          }
        }

        serviceOption = await prisma.serviceOption.update({
          where: { service_option_id: Number(id) },
          data: {
            ...data,
            updatedAt: new Date(),
          },
          include: {
            service: true,
            provider: true,
          },
        });

        const existingServiceOption = await prisma.serviceOption.findMany({
          where: {
            service_option_name: serviceOption.service_option_name,
            service_id: Number(serviceOption.service_id),
            provider_id: Number(serviceOption.provider_id),
            deletedAt: null,
            service_option_id: {
              not: Number(id),
            },
          },
        });

        if (existingServiceOption.length > 0) {
          throw new ConflictError(
            "Ya existe otra opción con el mismo nombre, servicio y proveedor"
          );
        }

        delete serviceOption.service_id;
        delete serviceOption.provider_id;
      });
    }

    return serviceOption;
  }

  async delete(id) {
    await this.findById(id);

    const [reservationsWithDependency, agencyBookingsWithDependency] =
      await prisma.$transaction([
        prisma.reservation.findFirst({
          where: {
            service_option_id: Number(id),
            deletedAt: null,
          },
        }),
        prisma.agencyBooking.findFirst({
          where: {
            service_option_id: Number(id),
            deletedAt: null,
          },
        }),
      ]);

    if (reservationsWithDependency) {
      throw new DependencyError(
        "No se puede eliminar la opción de servicio porque tiene reservas asociadas"
      );
    }

    if (agencyBookingsWithDependency) {
      throw new DependencyError(
        "No se puede eliminar la opción de servicio porque tiene reservas asociadas"
      );
    }

    return await prisma.serviceOption.update({
      where: { service_option_id: Number(id) },
      data: { deletedAt: new Date() },
    });
  }

  async addAttribute(serviceOptionId, attributeId, data) {
    await this.findById(serviceOptionId);

    const attribute = await prisma.serviceOptionAttribute.findUnique({
      where: { attribute_id: Number(attributeId) },
    });

    if (!attribute) {
      throw new NotFoundError("Atributo no encontrado");
    }

    const existingValue = await prisma.serviceOptionAttributeValue.findFirst({
      where: {
        service_option_id: Number(serviceOptionId),
        attribute_id: Number(attributeId),
      },
    });

    if (existingValue) {
      throw new ConflictError(
        "Esta opción de servicio ya tiene un valor para este atributo"
      );
    }

    return await prisma.serviceOptionAttributeValue.create({
      data: {
        service_option_id: Number(serviceOptionId),
        attribute_id: Number(attributeId),
        attribute_value: data.attribute_value,
      },
    });
  }

  async updateAttribute(serviceOptionId, attributeId, data) {
    await this.findById(serviceOptionId);

    const existingValue = await prisma.serviceOptionAttributeValue.findFirst({
      where: {
        service_option_id: Number(serviceOptionId),
        attribute_id: Number(attributeId),
      },
    });

    if (!existingValue) {
      throw new NotFoundError("Valor de atributo no encontrado para esta opción");
    }

    return await prisma.serviceOptionAttributeValue.update({
      where: {
        attribute_value_id: existingValue.attribute_value_id,
      },
      data: {
        attribute_value: data.attribute_value,
      },
    });
  }

  async deleteAttribute(serviceOptionId, attributeId) {
    await this.findById(serviceOptionId);

    const existingValue = await prisma.serviceOptionAttributeValue.findFirst({
      where: {
        service_option_id: Number(serviceOptionId),
        attribute_id: Number(attributeId),
      },
    });

    if (!existingValue) {
      throw new NotFoundError("Valor de atributo no encontrado para esta opción");
    }

    return await prisma.serviceOptionAttributeValue.delete({
      where: {
        attribute_value_id: existingValue.attribute_value_id,
      },
    });
  }

  async getPriceHistory(id) {
    await this.findById(id);

    return await prisma.serviceOptionSellPrice.findMany({
      where: {
        service_option_id: Number(id),
        deletedAt: null,
      },
      orderBy: {
        validity_date: "desc",
      },
    });
  }
}

export default new ServiceOptionService();
