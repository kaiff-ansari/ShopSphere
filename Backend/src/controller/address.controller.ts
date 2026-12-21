
import type { Request, Response } from "express";
import prisma from "../config/db.js";

export const addAddress = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;

        const {
            fullName,
            phone,
            addressLine,
            city,
            state,
            postalCode,
            country
        } = req.body;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const address = await prisma.address.create({
            data: {
                userId,
                fullName,
                phone,
                addressLine,
                city,
                state,
                postalCode,
                country
            }
        });

        return res.status(201).json({
            message: "Address added successfully",
            address
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to add address"
        });
    }
};



export const getMyAddresses = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const addresses = await prisma.address.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" }
        });

        return res.status(200).json({
            message: "Addresses fetched successfully",
            addresses
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to fetch addresses"
        });
    }
};



export const updateAddress = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const addressId = Number(req.params.addressId);

        const {
            fullName,
            phone,
            addressLine,
            city,
            state,
            postalCode,
            country
        } = req.body;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const address = await prisma.address.findFirst({
            where: {
                addressId,
                userId
            }
        });

        if (!address) {
            return res.status(404).json({
                message: "Address not found"
            });
        }

        const updatedAddress = await prisma.address.update({
            where: { addressId },
            data: {
                fullName,
                phone,
                addressLine,
                city,
                state,
                postalCode,
                country
            }
        });

        return res.status(200).json({
            message: "Address updated successfully",
            address: updatedAddress
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to update address"
        });
    }
};



export const deleteAddress = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const addressId = Number(req.params.addressId);

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const address = await prisma.address.findFirst({
            where: {
                addressId,
                userId
            }
        });

        if (!address) {
            return res.status(404).json({
                message: "Address not found"
            });
        }

        await prisma.address.delete({
            where: { addressId }
        });

        return res.status(200).json({
            message: "Address deleted successfully"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Failed to delete address"
        });
    }
};
