
import express from "express";
import type { Request, Response } from "express";
import { connectDB } from "./config/db.js";
import categoryRoutes from "./routes/category.route.js";
import productRoutes from "./routes/product.route.js";
import sellerRoutes from "./routes/seller.route.js";
import authRoutes from "./routes/auth.route.js";
import cartRoutes from "./routes/cart.route.js";
import  addressRoutes from "./routes/address.route.js";
import orderRoutes from "./routes/order.route.js";

import "dotenv/config";

const app = express();

const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
    res.send("ShopSphere API is running!");
});

app.use("/api", authRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/product", productRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/orders", orderRoutes);


const startServer = async (): Promise<void> => {
    try {
       
        await connectDB();

        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error);
        process.exitCode = 1;
    }
};

startServer();
