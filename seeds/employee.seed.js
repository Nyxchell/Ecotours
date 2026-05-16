import { prisma } from "../src/databases/prisma.database.js";
import { generatePasswordHash, generateSalt } from "../src/utils/password.util.js";

const employees = [
    {
        employee_names: "Admin",
        employee_lastnames: "Admin",
        employee_email: "admin@empresa.com",
        employee_identity_document: "V-12345678",
        employee_address: "Av. Bolívar, Caracas",
        employee_phone: "0212-1234567",
        employee_mobile: "0414-1234567",
    },
    {
        employee_names: "Juan",
        employee_lastnames: "Pérez",
        employee_email: "juan.perez@empresa.com",
        employee_identity_document: "V-12345678",
        employee_address: "Av. Bolívar, Caracas",
        employee_phone: "0212-1234567",
        employee_mobile: "0414-1234567",
    },
    {
        employee_names: "María",
        employee_lastnames: "González",
        employee_email: "maria.gonzalez@empresa.com",
        employee_identity_document: "V-87654321",
        employee_address: "Calle 5 de Julio, Maracaibo",
        employee_phone: "0261-7654321",
        employee_mobile: "0424-7654321",
    },
    {
        employee_names: "Carlos",
        employee_lastnames: "Rodríguez",
        employee_email: "carlos.rodriguez@empresa.com",
        employee_identity_document: "V-11223344",
        employee_address: "Av. Lara, Barquisimeto",
        employee_phone: "0251-1122334",
        employee_mobile: "0412-1122334",
    },
];

export default async function main() {
    console.log("Sembrando Empleados...");
    for (const employee of employees) {
        const exists = await prisma.employee.findFirst({
            where: { employee_email: employee.employee_email },
        });
        if (!exists) {
            if (employee.employee_email === "admin@empresa.com") {
                const password = "123456789";
                const salt = generateSalt();
                const hash = generatePasswordHash(password, salt);

                await prisma.employee.create({
                    data: {
                        ...employee, user: {
                            create: {
                                email: employee.employee_email,
                                password: hash,
                                password_salt: salt,
                                user_role: {
                                    create: {
                                        role_id: 2
                                    }
                                }
                            }
                        }
                    }
                });
            } else {
                await prisma.employee.create({ data: employee });
            }
        }
    }
    console.log("Empleados sembrados.");
}
