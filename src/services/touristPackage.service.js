import { prisma } from "../databases/prisma.database.js";
import ServiceService from "./service.service.js";
import imagesManager from "../utils/imagesManager.util.js";
import { ConflictError, NotFoundError } from "../utils/errorTypes.util.js";

class TouristPackageService {
  async create(data) {
    const existingTouristPackage = await prisma.touristPackage.findFirst({
      where: {
        tourist_package_name: data.tourist_package_name,
        deletedAt: null,
      },
    });

    if (existingTouristPackage) {
      throw new ConflictError(
        "Ya existe otro paquete turístico con este nombre"
      );
    }

    return await prisma.touristPackage.create({
      data,
    });
  }

  async findAll({ page = 1, limit = 10, ...filters } = {}) {
    let where = {
      deletedAt: null,
    };

    if (filters.tourist_package_name) {
      where.tourist_package_name = {
        contains: filters.tourist_package_name,
        mode: "insensitive",
      };
    }

    if (filters.tourist_package_description) {
      where.tourist_package_description = {
        contains: filters.tourist_package_description,
        mode: "insensitive",
      };
    }

    if (filters.search) {
      where.OR = [
        {
          tourist_package_name: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
        {
          tourist_package_description: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
      ];
    }

    let [total, data] = await prisma.$transaction([
      prisma.touristPackage.count({
        where,
      }),
      prisma.touristPackage.findMany({
        include: {
          tourist_package_services: {
            include: {
              service: true,
            },
          },
          tourist_package_images: true,
        },
        where,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    data = data.map((touristPackage) => {
      return {
        ...touristPackage,
        tourist_package_services: touristPackage.tourist_package_services.map(
          (touristPackageService) => {
            const withUri = {
              ...touristPackageService.service,
              uri: "/api/services/" + touristPackageService.service.service_id,
            };
            return withUri;
          }
        ),
      };
    });
    data.forEach((touristPackage) => {
      touristPackage.tourist_package_images.forEach((image) => {
        image.uri =
          "/api/tourist-packages/" +
          touristPackage.tourist_package_id +
          "/images/" +
          image.tourist_package_image_id;
        delete image.image_path;
      });
    });

    const meta = {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };

    return { meta, data };
  }

  async findById(id) {
    let touristPackage = await prisma.touristPackage.findUnique({
      where: {
        tourist_package_id: Number(id),
        deletedAt: null,
      },
      include: {
        tourist_package_services: {
          include: {
            service: true,
          },
        },
        tourist_package_images: true,
      },
    });

    if (!touristPackage) {
      throw new NotFoundError("Paquete turístico no encontrado");
    }

    touristPackage.tourist_package_services =
      touristPackage.tourist_package_services.map((touristPackageService) => {
        const withUri = {
          ...touristPackageService.service,
          uri: "/api/services/" + touristPackageService.service.service_id,
        };
        return withUri;
      });

    touristPackage.tourist_package_images.forEach((image) => {
      image.uri =
        "/api/tourist-packages/" +
        touristPackage.tourist_package_id +
        "/images/" +
        image.tourist_package_image_id;
      delete image.image_path;
    });

    return touristPackage;
  }

  async update(id, data) {
    await this.findById(id);

    if (data.tourist_package_name) {
      const existingTouristPackage = await prisma.touristPackage.findFirst({
        where: {
          tourist_package_name: data.tourist_package_name,
          tourist_package_id: { not: Number(id) },
          deletedAt: null,
        },
      });

      if (existingTouristPackage) {
        throw new ConflictError(
          "Ya existe otro paquete turístico con este nombre"
        );
      }
    }

    return await prisma.touristPackage.update({
      where: { tourist_package_id: Number(id) },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async delete(id) {
    await this.findById(id);

    return await prisma.touristPackage.update({
      where: { tourist_package_id: Number(id) },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async addService(id, serviceId) {
    await this.findById(id);
    await ServiceService.findById(serviceId);

    const existingTouristPackageService =
      await prisma.touristPackageService.findFirst({
        where: {
          tourist_package_id: Number(id),
          service_id: Number(serviceId),
        },
      });

    if (existingTouristPackageService) {
      throw new ConflictError(
        "Este servicio ya se encuentra en el paquete turístico"
      );
    }

    return await prisma.touristPackageService.create({
      data: {
        tourist_package_id: Number(id),
        service_id: Number(serviceId),
      },
    });
  }

  async removeService(id, serviceId) {
    await this.findById(id);
    await ServiceService.findById(serviceId);

    const existingTouristPackageService =
      await prisma.touristPackageService.findFirst({
        where: {
          tourist_package_id: Number(id),
          service_id: Number(serviceId),
        },
      });

    if (!existingTouristPackageService) {
      throw new NotFoundError(
        "Este servicio no se encuentra en el paquete turístico"
      );
    }

    return await prisma.touristPackageService.deleteMany({
      where: {
        tourist_package_id: Number(id),
        service_id: Number(serviceId),
      },
    });
  }

  async findImage(id, imageUid) {
    await this.findById(id);

    const image = await prisma.touristPackageImage.findUnique({
      where: {
        tourist_package_image_id: imageUid,
      },
    });

    if (!image) {
      throw new NotFoundError("Imagen no encontrada");
    }

    try {
      const { file, fileType } = await imagesManager.getImage(image.image_path);

      return {
        image: file,
        type: fileType.mime,
      };
    } catch (error) {
      console.log(error);
      await prisma.touristPackageImage.delete({
        where: {
          tourist_package_image_id: imageUid,
        },
      });
      throw new NotFoundError("Imagen no encontrada");
    }
  }

  async addImage(id, image) {
    await this.findById(id);

    let imageUid;

    try {
      imageUid = imagesManager.saveImage(image);
    } catch (error) {
      console.log(error);
      throw new FileSaveError("Error al guardar la imagen");
    }

    return await prisma.touristPackageImage.create({
      data: {
        tourist_package_id: Number(id),
        image_path: imageUid,
      },
    });
  }

  async removeImage(id, imageUid) {
    await this.findById(id);

    const image = await prisma.touristPackageImage.findUnique({
      where: {
        tourist_package_image_id: imageUid,
      },
    });

    if (!image) {
      throw new NotFoundError("Imagen no encontrada");
    }

    try {
      imagesManager.deleteImage(image.image_path);
    } catch (error) {
      await prisma.touristPackageImage.delete({
        where: {
          tourist_package_image_id: imageUid,
        },
      });
      throw new NotFoundError("Imagen no encontrada");
    }

    return await prisma.touristPackageImage.delete({
      where: {
        tourist_package_image_id: imageUid,
      },
    });
  }
}

export default new TouristPackageService();
