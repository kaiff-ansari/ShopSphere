import { z } from "zod";

export const createOrderSchema = z.object({
    addressId: z
        .number()
        .int("Address ID must be an integer")
        .positive("Valid address ID is required"),

    paymentMethod: z
        .enum(["COD", "ONLINE"])
        .default("COD"),
});
