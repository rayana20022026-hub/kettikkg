import { config } from "dotenv";
config();
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const users = await prisma.user.findMany({ select: { id: true, fullName: true, phone: true, role: true, verified: true } });
console.log("Users in DB:", users.length);
console.log(JSON.stringify(users, null, 2));
const trips = await prisma.trip.count();
console.log("Trips:", trips);
await prisma.$disconnect();
