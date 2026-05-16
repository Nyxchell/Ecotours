import { prisma } from "../src/databases/prisma.database.js";
import { generatePasswordHash, generateSalt } from "../src/utils/password.util.js";

const password = "123456789";
const salt = generateSalt();
const hash = generatePasswordHash(password, salt);

const clients = [
    {
        client_names: "Juan Carlos",
        client_lastnames: "García Pérez",
        client_email: "juan.garcia@ejemplo.com",
        client_identity_document: "1234567890",
        client_address: "Calle Principal 123, Apartamento 4B",
        client_phone: "555-0201",
        client_mobile: "555-0301",
        user: {
            create: {
                email: "juan.garcia@ejemplo.com",
                password: hash,
                password_salt: salt,
                user_role: {
                    create: {
                        role_id: 1
                    }
                }
            }
        }
    },
    {
        client_names: "María José",
        client_lastnames: "Rodríguez López",
        client_email: "maria.rodriguez@ejemplo.com",
        client_identity_document: "0987654321",
        client_address: "Avenida Central 456",
        client_phone: "555-0202",
        client_mobile: "555-0302",
        user: {
            create: {
                email: "maria.rodriguez@ejemplo.com",
                password: hash,
                password_salt: salt,
                user_role: {
                    create: {
                        role_id: 1
                    }
                }
            }
        }
    },
    {
        client_names: "Pedro Antonio",
        client_lastnames: "Martínez Sánchez",
        client_email: "pedro.martinez@ejemplo.com",
        client_identity_document: "1122334455",
        client_address: "Calle del Sol 789, Piso 2",
        client_phone: "555-0203",
        client_mobile: "555-0303",
        user: {
            create: {
                email: "pedro.martinez@ejemplo.com",
                password: hash,
                password_salt: salt,
                user_role: {
                    create: {
                        role_id: 1
                    }
                }
            }
        }
    },
    {
        client_names: "Ana Lucía",
        client_lastnames: "Hernández Torres",
        client_email: "ana.hernandez@ejemplo.com",
        client_identity_document: "5544332211",
        client_address: "Avenida Libertad 321",
        client_phone: "555-0204",
        client_mobile: "555-0304",
    },
    {
        client_names: "Carlos Eduardo",
        client_lastnames: "Fernández Gómez",
        client_email: "carlos.fernandez@ejemplo.com",
        client_identity_document: "6677889900",
        client_address: "Calle Esperanza 654, Casa 12",
        client_phone: "555-0205",
        client_mobile: "555-0305",
    },
];

export default async function main() {
    console.log("Seeding Clients...");
    for (const clientData of clients) {
        const existsClient = await prisma.client.findFirst({
            where: { client_email: clientData.client_email },
        });

        if (!existsClient) {
            await prisma.client.create({
                data: {
                    ...clientData,
                },
            });
        }
    }
    console.log("Clients seeded.");
}
