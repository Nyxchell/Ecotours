import { prisma } from "../src/databases/prisma.database.js";

const services = [
  {
    service_name: "Estancia en Hotel de Lujo",
    service_description: "Una experiencia de hotel de 5 estrellas",
    classification_name: "Hotel", // Helper to find ID
  },
  {
    service_name: "Tour en Autobús por la Ciudad",
    service_description: "Tour por la ciudad en autobús",
    classification_name: "Tour",
  },
  {
    service_name: "Traslado al Aeropuerto",
    service_description: "Traslado privado hacia/desde el aeropuerto",
    classification_name: "Transporte",
  },
];

export default async function main() {
  console.log("Seeding Services...");
  for (const service of services) {
    const classification = await prisma.serviceClassification.findFirst({
      where: {
        service_classification_name: service.classification_name,
      },
    });

    if (!classification) {
      console.warn(
        `Classification ${service.classification_name} not found. Skipping service ${service.service_name}.`
      );
      continue;
    }

    const exists = await prisma.service.findFirst({
      where: { service_name: service.service_name },
    });

    if (!exists) {
      await prisma.service.create({
        data: {
          service_name: service.service_name,
          service_description: service.service_description,
          service_classification_id: classification.service_classification_id,
        },
      });
    }
  }
  console.log("Services seeded.");
}

