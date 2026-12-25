import { z } from "zod";

export const addProductSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Product name must be at least 2 characters")
        .max(120, "Product name must not exceed 120 characters"),

    description: z
        .string()
        .trim()
        .min(5, "Description must be at least 5 characters")
        .max(2000, "Description must not exceed 2000 characters"),

    price: z.coerce
        .number()
        .positive("Price must be greater than 0"),

    categoryId: z.coerce
        .number()
        .int("Category ID must be an integer")
        .positive("Valid category ID is required"),

    stock: z.coerce
        .number()
        .int("Stock must be an integer")
        .min(0, "Stock cannot be negative")
        .default(0),
});
