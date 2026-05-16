import { prisma } from "../src/databases/prisma.database.js";

const permissions = [
    {
        permission_name: "VIEW_DASHBOARD",
        permission_description: "Allows viewing the dashboard",
    },
    {
        permission_name: "MANAGE_CLIENTS",
        permission_description: "Allows managing clients",
    },
    {
        permission_name: "MANAGE_EMPLOYEES",
        permission_description: "Allows creating, updating, and deleting employees",
    },
    {
        permission_name: "MANAGE_PROVIDERS",
        permission_description: "Allows managing providers",
    },
    {
        permission_name: "MANAGE_ROLES",
        permission_description: "Allows creating, updating, and deleting roles",
    },
    {
        permission_name: "MANAGE_SERVICES",
        permission_description: "Allows managing services",
    },
    {
        permission_name: "MANAGE_SERVICE_CLASSIFICATIONS",
        permission_description: "Allows managing service classifications",
    },
    {
        permission_name: "MANAGE_SERVICE_OPTIONS",
        permission_description: "Allows managing service options",
    },
    {
        permission_name: "MANAGE_OPTION_ATTRIBUTES",
        permission_description: "Allows managing option attributes",
    },
    {
        permission_name: "MANAGE_TOURIST_PACKAGES",
        permission_description: "Allows managing tourist packages",
    },
    {
        permission_name: "MANAGE_RESERVATIONS",
        permission_description: "Allows managing reservations",
    },
];

export default async function seedPermissions() {
    console.log("Seeding Permissions...");
    for (const permission of permissions) {
        const exists = await prisma.permission.findUnique({
            where: { permission_name: permission.permission_name },
        });
        if (!exists) {
            await prisma.permission.create({ data: permission });
        }
    }
    console.log("Permissions seeded.");
}
