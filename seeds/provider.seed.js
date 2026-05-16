import { prisma } from "../src/databases/prisma.database.js";

const providers = [
  {
    provider_name: "Proveedor Uno",
    provider_identity_document: "1234567890",
    provider_address: "Calle Principal 123",
    provider_email: "proveedor1@ejemplo.com",
    provider_phone: "555-0101",
  },
  {
    provider_name: "Proveedor Dos",
    provider_identity_document: "0987654321",
    provider_address: "Calle Olmo 456",
    provider_email: "proveedor2@ejemplo.com",
    provider_phone: "555-0102",
  },
];

export default async function main() {
  console.log("Seeding Providers...");
  for (const provider of providers) {
    const exists = await prisma.provider.findFirst({
      where: { provider_name: provider.provider_name },
    });
    if (!exists) {
      await prisma.provider.create({ data: provider });
    }
  }
  console.log("Providers seeded.");
}

