import { prisma } from "../src/databases/prisma.database.js";

export default async function seedReservations() {
    console.log("Seeding Reservations...");

    const clients = await prisma.client.findMany();
    const serviceOptions = await prisma.serviceOption.findMany({
        include: {
            service_option_sell_price: {
                orderBy: { validity_date: 'desc' },
                take: 1
            }
        }
    });

    if (clients.length === 0 || serviceOptions.length === 0) {
        console.warn("No clients or service options found. Skipping reservation seeding.");
        return;
    }

    const statuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
    const reservations = [];

    // Generate 50 random reservations
    for (let i = 0; i < 50; i++) {
        const clientIndex = Math.floor(Math.random() * clients.length);
        const status = statuses[Math.floor(Math.random() * statuses.length)];

        // Random date within last 6 months and next 6 months
        const today = new Date();
        const randomDays = Math.floor(Math.random() * 365) - 180;
        const startDate = new Date(today);
        startDate.setDate(today.getDate() + randomDays);

        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + Math.floor(Math.random() * 7) + 1); // 1-7 days duration

        const items = [];
        const numItems = Math.floor(Math.random() * 3) + 1; // 1-3 items per reservation

        for (let j = 0; j < numItems; j++) {
            const serviceOptionIndex = Math.floor(Math.random() * serviceOptions.length);
            items.push({
                service_option_index: serviceOptionIndex,
                start_date: startDate,
                end_date: endDate,
                reserved_units: Math.floor(Math.random() * 3) + 1
            });
        }

        reservations.push({
            client_index: clientIndex,
            status: status,
            items: items,
            createdAt: new Date(startDate.getTime() - 86400000) // Created 1 day before start
        });
    }

    for (const resData of reservations) {
        const client = clients[resData.client_index];
        const reservationItems = [];

        for (const item of resData.items) {
            const serviceOption = serviceOptions[item.service_option_index];
            const price = serviceOption.service_option_sell_price[0]?.sell_price || 0;
            const total = Number(price) * item.reserved_units;

            reservationItems.push({
                service_option_id: serviceOption.service_option_id,
                start_date: item.start_date,
                end_date: item.end_date,
                reserved_units: item.reserved_units,
                reservation_price: total
            });
        }

        if (reservationItems.length > 0) {
            await prisma.reservationList.create({
                data: {
                    client_id: client.client_id,
                    status: resData.status,
                    createdAt: resData.createdAt,
                    reservation: {
                        create: reservationItems
                    }
                }
            });
        }
    }

    console.log("Reservations seeded.");
}
