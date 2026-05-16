import { prisma } from "../src/databases/prisma.database.js";
import seedProviders from "./provider.seed.js";
import seedServiceClassifications from "./serviceClassification.seed.js";
import seedServiceOptionAttributes from "./serviceOptionAttribute.seed.js";
import seedServices from "./service.seed.js";
import seedServiceOptions from "./serviceOption.seed.js";
import seedTouristPackages from "./touristPackage.seed.js";
import seedPermissions from "./permission.seed.js";
import seedRoles from "./role.seed.js";
import seedEmployees from "./employee.seed.js";
import seedClients from "./client.seed.js";
import seedReservations from "./reservation.seed.js";
import seedPaymentMethods from "./paymentMethod.seed.js";
import seedReservationPayments from "./reservationPayment.seed.js";
import seedReservationCredits from "./reservationCredit.seed.js";

async function main() {
  console.log("Starting database seeding...");

  try {
    await seedProviders();
    await seedServiceClassifications();
    await seedServiceOptionAttributes();
    await seedServices();
    await seedServiceOptions();
    await seedTouristPackages();
    await seedPermissions();
    await seedRoles();
    await seedEmployees();
    await seedClients();
    await seedPaymentMethods();
    await seedReservations();
    await seedReservationPayments();
    await seedReservationCredits();

    console.log("All seeds executed successfully.");
  } catch (error) {
    console.error("Error during seeding:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
