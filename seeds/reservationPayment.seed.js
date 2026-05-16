import { prisma } from "../src/databases/prisma.database.js";

export default async function seedReservationPayments() {
    console.log("Seeding Reservation Payments...");

    const reservations = await prisma.reservationList.findMany({
        where: {
            OR: [
                { status: "CONFIRMED" },
                { status: "COMPLETED" }
            ]
        },
        include: { reservation: true }
    });

    const paymentMethods = await prisma.paymentMethod.findMany();

    if (reservations.length === 0 || paymentMethods.length === 0) {
        console.warn("No confirmed/completed reservations or payment methods found. Skipping reservation payments.");
        return;
    }

    for (const reservation of reservations) {
        // Randomly decide if this reservation has a direct payment (70% chance)
        if (Math.random() > 0.3) {
            const totalAmount = reservation.reservation.reduce((sum, item) => sum + Number(item.reservation_price), 0);
            const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

            // Check if payment already exists
            const existingPayment = await prisma.reservationPayment.findFirst({
                where: { reservation_list_id: reservation.reservation_list_id }
            });

            if (!existingPayment) {
                await prisma.reservationPayment.create({
                    data: {
                        reservation_list_id: reservation.reservation_list_id,
                        reservation_payment_mount: totalAmount,
                        reservation_payment_date: reservation.createdAt, // Pay on creation date
                        reservation_payment_status: "COMPLETED",
                        reservation_payment_reference: `REF-${Math.floor(Math.random() * 1000000)}`,
                        payment_method_id: paymentMethod.payment_method_id
                    }
                });
            }
        }
    }

    console.log("Reservation Payments seeded.");
}
