import { prisma } from "../src/databases/prisma.database.js";

const attributes = [
  {
    attribute_name: "WiFi",
    attribute_description: "Acceso a internet inalámbrico",
  },
  {
    attribute_name: "Piscina",
    attribute_description: "Acceso a piscina",
  },
  {
    attribute_name: "Desayuno",
    attribute_description: "Desayuno incluido",
  },
  {
    attribute_name: "Aire Acondicionado",
    attribute_description: "Control de clima",
  },
  {
    attribute_name: "Habitaciones",
    attribute_description: "Cantidad de habitaciones"
  },
];

export default async function main() {
  console.log("Seeding Service Option Attributes...");
  for (const attribute of attributes) {
    const exists = await prisma.serviceOptionAttribute.findFirst({
      where: { attribute_name: attribute.attribute_name },
    });
    if (!exists) {
      await prisma.serviceOptionAttribute.create({ data: attribute });
    }
  }
  console.log("Service Option Attributes seeded.");
}

