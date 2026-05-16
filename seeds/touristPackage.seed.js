import { prisma } from "../src/databases/prisma.database.js";

const packages = [
  {
    tourist_package_name: "Escapada de Fin de Semana",
    tourist_package_description: "Un fin de semana relajante en la ciudad",
    tourist_package_policy: "No reembolsable",
    services: ["Estancia en Hotel de Lujo", "Tour en Autobús por la Ciudad"],
  },
  {
    tourist_package_name: "Especial Aeropuerto",
    tourist_package_description: "Traslado y hotel",
    tourist_package_policy: "Cancelación gratuita",
    services: ["Estancia en Hotel de Lujo", "Traslado al Aeropuerto"],
  },
];

export default async function main() {
  console.log("Seeding Tourist Packages...");
  for (const pkg of packages) {
    const exists = await prisma.touristPackage.findFirst({
      where: { tourist_package_name: pkg.tourist_package_name },
    });

    if (!exists) {
      const createdPackage = await prisma.touristPackage.create({
        data: {
          tourist_package_name: pkg.tourist_package_name,
          tourist_package_description: pkg.tourist_package_description,
          tourist_package_policy: pkg.tourist_package_policy,
        },
      });

      for (const serviceName of pkg.services) {
        const service = await prisma.service.findFirst({
          where: { service_name: serviceName },
        });

        if (service) {
          await prisma.touristPackageService.create({
            data: {
              tourist_package_id: createdPackage.tourist_package_id,
              service_id: service.service_id,
            },
          });
        }
      }
    }
  }
  console.log("Tourist Packages seeded.");
}

