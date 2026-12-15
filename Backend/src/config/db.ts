import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
    adapter,
});

export const connectDB = async (): Promise<void> =>{

    try {
        await prisma.$connect();
        console.log("Database connected successfully");
    } catch(error){

        console.error("Database connection failed:", error);
    }
}
export default prisma;