import { z } from "zod";

export const addCartSchema = z.object({
    productId: z
        .number()
        .int("Product ID must be an integer")
        .positive("Valid product ID is required"),

    quantity: z
        .number()
        .int("Quantity must be an integer")
        .min(1, "Quantity must be at least 1")
        .default(1),
});
