import { prisma } from "../src/databases/prisma.database.js";

const options = [
  {
    service_option_name: "Habitación Estándar",
    service_option_description: "Habitación estándar con vista a la ciudad",
    service_policy: "Sin cancelación",
    service_name: "Estancia en Hotel de Lujo",
    provider_name: "Proveedor Uno",
    sell_price: 100.0,
    service_option_attribute_value: {
      create: [{
        attribute_id: 1,
        attribute_value: "Sí",
      }, {
        attribute_id: 2,
        attribute_value: "No",
      }, {
        attribute_id: 5,
        attribute_value: "5"
      }]
    },
  },
  {
    service_option_name: "Suite de Lujo",
    service_option_description: "Suite con vista al mar",
    service_policy: "Cancelación gratuita hasta 24h",
    service_name: "Estancia en Hotel de Lujo",
    provider_name: "Proveedor Uno",
    sell_price: 250.0,
    service_option_attribute_value: {
      create: [{
        attribute_id: 1,
        attribute_value: "No",
      }, {
        attribute_id: 2,
        attribute_value: "No",
      }, {
        attribute_id: 5,
        attribute_value: "2"
      }]
    },
  },
  {
    service_option_name: "Tour Matutino",
    service_option_description: "Tour comenzando a las 9 AM",
    service_policy: "No reembolsable",
    service_name: "Tour en Autobús por la Ciudad",
    provider_name: "Proveedor Dos",
    sell_price: 50.0,
    service_option_attribute_value: {
      create: [{
        attribute_id: 1,
        attribute_value: "No",
      }, {
        attribute_id: 2,
        attribute_value: "No",
      }, {
        attribute_id: 5,
        attribute_value: "2"
      }]
    },
  },
];

export default async function main() {
  console.log("Seeding Service Options...");
  for (const option of options) {
    const service = await prisma.service.findFirst({
      where: { service_name: option.service_name },
    });
    const provider = await prisma.provider.findFirst({
      where: { provider_name: option.provider_name },
    });

    if (!service || !provider) {
      console.warn(
        `Service or Provider not found for option ${option.service_option_name}. Skipping.`
      );
      continue;
    }

    const exists = await prisma.serviceOption.findFirst({
      where: {
        service_option_name: option.service_option_name,
        service_id: service.service_id,
        provider_id: provider.provider_id,
      },
    });

    if (!exists) {
      await prisma.serviceOption.create({
        data: {
          service_option_name: option.service_option_name,
          service_option_description: option.service_option_description,
          service_policy: option.service_policy,
          service_id: service.service_id,
          provider_id: provider.provider_id,
          service_option_sell_price: {
            create: {
              sell_price: option.sell_price,
              validity_date: new Date(),
            },
          },
          service_option_attribute_value: option.service_option_attribute_value,
        },
      });
    }
  }
  console.log("Service Options seeded.");
}

