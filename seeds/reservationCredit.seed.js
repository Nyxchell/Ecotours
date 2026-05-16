import { prisma } from "../src/databases/prisma.database.js";

export default async function seedReservationCredits() {
    console.log("Seeding Reservation Credits...");

    // Find reservations that don't have direct payments yet (simulating credit need)
    // We'll look for CONFIRMED reservations without payments
    const reservations = await prisma.reservationList.findMany({
        where: { status: "CONFIRMED" },
        include: {
            reservation: true,
            reservation_payment: true
        }
    });

    const paymentMethods = await prisma.paymentMethod.findMany();

    if (reservations.length === 0 || paymentMethods.length === 0) {
        console.warn("No suitable reservations or payment methods found for credits.");
        return;
    }

    for (const reservation of reservations) {
        // Skip if already has direct payment
        if (reservation.reservation_payment.length > 0) continue;

        // 50% chance to have a credit plan
        if (Math.random() > 0.5) {
            const totalAmount = reservation.reservation.reduce((sum, item) => sum + Number(item.reservation_price), 0);
            const interestRate = 0.10; // 10%
            const creditAmount = totalAmount * (1 + interestRate);

            // Create Credit Plain
            const creditPlain = await prisma.reservationCreditPlain.create({
                data: {
                    reservation_list_id: reservation.reservation_list_id,
                    credit_mount: creditAmount,
                    interest_rate: interestRate,
                    credit_deadline: new Date(new Date(reservation.createdAt).setDate(new Date(reservation.createdAt).getDate() + 60))
                }
            });

            // Create Installments (2 installments)
            const installmentAmount = creditAmount / 2;

            const installment1 = await prisma.reservationCreditInstallment.create({
                data: {
                    credit_plain_id: creditPlain.credit_plain_id,
                    credit_installment_mount: installmentAmount,
                    credit_installment_interest: installmentAmount * interestRate,
                    credit_installment_deadline: new Date(new Date(reservation.createdAt).setDate(new Date(reservation.createdAt).getDate() + 30))
                }
            });

            const installment2 = await prisma.reservationCreditInstallment.create({
                data: {
                    credit_plain_id: creditPlain.credit_plain_id,
                    credit_installment_mount: installmentAmount,
                    credit_installment_interest: installmentAmount * interestRate,
                    credit_installment_deadline: new Date(new Date(reservation.createdAt).setDate(new Date(reservation.createdAt).getDate() + 60))
                }
            });

            // Randomly pay installments
            const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];

            // Pay first installment? (80% chance)
            if (Math.random() > 0.2) {
                await prisma.reservationCreditPayment.create({
                    data: {
                        credit_installment_id: installment1.credit_installment_id,
                        credit_payment_mount: installmentAmount,
                        credit_payment_date: new Date(new Date(reservation.createdAt).setDate(new Date(reservation.createdAt).getDate() + 5)),
                        credit_payment_status: "COMPLETED",
                        payment_method_id: paymentMethod.payment_method_id,
                        reference: `CREDIT-REF-${Math.floor(Math.random() * 1000000)}`
                    }
                });
            }

            // Pay second installment? (40% chance)
            if (Math.random() > 0.6) {
                await prisma.reservationCreditPayment.create({
                    data: {
                        credit_installment_id: installment2.credit_installment_id,
                        credit_payment_mount: installmentAmount,
                        credit_payment_date: new Date(new Date(reservation.createdAt).setDate(new Date(reservation.createdAt).getDate() + 35)),
                        credit_payment_status: "COMPLETED",
                        payment_method_id: paymentMethod.payment_method_id,
                        reference: `CREDIT-REF-${Math.floor(Math.random() * 1000000)}`
                    }
                });
            }
        }
    }

    console.log("Reservation Credits seeded.");
}
