import { prisma } from "../src/databases/prisma.database.js";

const roles = [
    {
        role_name: "CLIENT",
        role_description: "Regular client",
        permissions: ["VIEW_DASHBOARD"],
    },
    {
        role_name: "ADMIN",
        role_description: "Administrator with full access",
        permissions: ["*"],
    },
    {
        role_name: "EMPLOYEE",
        role_description: "Employee with limited access",
        permissions: ["VIEW_DASHBOARD", "MANAGE_SERVICES", "MANAGE_PROVIDERS", "MANAGE_TOURIST_PACKAGES"],
    }
];

export default async function seedRoles() {
    console.log("Seeding Roles...");
    for (const roleData of roles) {
        const { permissions, ...roleInfo } = roleData;

        let role = await prisma.role.findFirst({
            where: { role_name: roleInfo.role_name },
        });

        if (!role) {
            role = await prisma.role.create({ data: roleInfo });
        }

        // Assign permissions
        if (permissions && permissions.length > 0) {
            let where = {}
            if (!permissions.includes("*")) {
                where = {
                    permission_name: { in: permissions },
                }
            }
            const permissionRecords = await prisma.permission.findMany({
                where
            });

            for (const permission of permissionRecords) {
                // Check if relation exists
                const exists = await prisma.rolePermission.findUnique({
                    where: {
                        role_id_permission_id: {
                            role_id: role.role_id,
                            permission_id: permission.permission_id,
                        },
                    }
                });

                if (!exists) {
                    await prisma.rolePermission.create({
                        data: {
                            role_id: role.role_id,
                            permission_id: permission.permission_id,
                        },
                    });
                }
            }
        }
    }
    console.log("Roles seeded.");
}
