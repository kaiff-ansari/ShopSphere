import { z } from "zod";

const addressFields = {
    fullName: z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(100, "Full name must not exceed 100 characters"),

    phone: z
        .string()
        .trim()
        .regex(/^[0-9+\-\s]{7,15}$/, "Invalid phone number"),

    addressLine: z
        .string()
        .trim()
        .min(5, "Address line must be at least 5 characters")
        .max(255, "Address line must not exceed 255 characters"),

    city: z
        .string()
        .trim()
        .min(2, "City must be at least 2 characters")
        .max(100, "City must not exceed 100 characters"),

    state: z
        .string()
        .trim()
        .min(2, "State must be at least 2 characters")
        .max(100, "State must not exceed 100 characters"),

    postalCode: z
        .string()
        .trim()
        .min(4, "Postal code must be at least 4 characters")
        .max(12, "Postal code must not exceed 12 characters"),
};

export const addAddressSchema = z.object({
    ...addressFields,
    country: z
        .string()
        .trim()
        .min(2, "Country must be at least 2 characters")
        .max(100, "Country must not exceed 100 characters")
        .default("India"),
});

export const updateAddressSchema = z
    .object({
        ...addressFields,
        country: z
            .string()
            .trim()
            .min(2, "Country must be at least 2 characters")
            .max(100, "Country must not exceed 100 characters"),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required to update",
    });
