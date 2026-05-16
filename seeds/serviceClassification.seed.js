import { prisma } from "../src/databases/prisma.database.js";

const classifications = [
  {
    service_classification_name: "Hotel",
    service_classification_description: "Servicios de alojamiento",
  },
  {
    service_classification_name: "Transporte",
    service_classification_description: "Servicios de transporte",
  },
  {
    service_classification_name: "Tour",
    service_classification_description: "Tours guiados y actividades",
  },
];

export default async function main() {
  console.log("Seeding Service Classifications...");
  for (const classification of classifications) {
    const exists = await prisma.serviceClassification.findFirst({
      where: {
        service_classification_name: classification.service_classification_name,
      },
    });
    if (!exists) {
      await prisma.serviceClassification.create({ data: classification });
    }
  }
  console.log("Service Classifications seeded.");
}

