import { prisma } from "../src/databases/prisma.database.js";

const paymentMethods = [
    {
        payment_method_name: "Tarjeta de Crédito",
        payment_method_details: "Visa/Mastercard",
    },
    {
        payment_method_name: "Transferencia Bancaria",
        payment_method_details: "Banco Mercantil",
    },
    {
        payment_method_name: "Pago Móvil",
        payment_method_details: "Banco de Venezuela",
    },
    {
        payment_method_name: "Efectivo",
        payment_method_details: "Dólares",
    },
];

export default async function seedPaymentMethods() {
    console.log("Seeding Payment Methods...");
    for (const method of paymentMethods) {
        const exists = await prisma.paymentMethod.findFirst({
            where: { payment_method_name: method.payment_method_name },
        });

        if (!exists) {
            await prisma.paymentMethod.create({ data: method });
        }
    }
    console.log("Payment Methods seeded.");
}
