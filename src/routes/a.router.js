import express from "express";
import { AuthRouter } from "./auth.router.js";
import { ServiceClassificationRouter } from "./serviceClassification.router.js";
import { ServiceRouter } from "./service.router.js";
import { TouristPackageRouter } from "./touristPackage.router.js";
import { ServiceOptionAttributeRouter } from "./serviceOptionAttribute.router.js";
import { ProviderRouter } from "./provider.router.js";
import { ServiceOptionRouter } from "./serviceOption.router.js";
import { RoleRouter } from "./role.router.js";
import { EmployeeRouter } from "./employee.router.js";
import { ClientRouter } from "./client.router.js";
import { ReservationRouter } from "./reservation.router.js";
import ReportRouter from "./report.router.js";
import { buildResponse } from "../utils/response.util.js";

const paths = {
  auth: "/auth",
  serviceClassifications: "/service-classifications",
  services: "/services",
  touristPackages: "/tourist-packages",
  serviceOptionAttributes: "/service-option-attributes",
  providers: "/providers",
  serviceOptions: "/service-options",
  roles: "/roles",
  employees: "/employees",
  clients: "/clients",
  reservations: "/reservations",
  reports: "/reports",
};

const router = express.Router();

// Rutas de autenticación
router.use(paths.auth, new AuthRouter().getRouter());

// Rutas de clasificaciones de servicios
router.use(
  paths.serviceClassifications,
  new ServiceClassificationRouter().getRouter()
);

// Rutas de servicios
router.use(paths.services, new ServiceRouter().getRouter());

// Rutas de paquetes turísticos
router.use(paths.touristPackages, new TouristPackageRouter().getRouter());

// Rutas de atributos para las opciones de servicio
router.use(paths.serviceOptionAttributes, new ServiceOptionAttributeRouter().getRouter());

// Rutas de proveedores
router.use(paths.providers, new ProviderRouter().getRouter());

// Rutas de opciones de servicio
router.use(paths.serviceOptions, new ServiceOptionRouter().getRouter());

// Rutas de roles
router.use(paths.roles, new RoleRouter().getRouter());

// Rutas de empleados
router.use(paths.employees, new EmployeeRouter().getRouter());

// Rutas de clientes
router.use(paths.clients, new ClientRouter().getRouter());

// Rutas de reservaciones
router.use(paths.reservations, new ReservationRouter().getRouter());

// Rutas de reportes
router.use(paths.reports, ReportRouter);

export default router;
