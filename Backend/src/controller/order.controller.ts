import type { Request, Response } from "express";
import prisma from "../config/db.js";
import { sendOrderConfirmationEmail } from "../services/email.service.js";


export const createOrder = async (req: Request, res: Response) => {

    try {

        const userId = req.user?.id

        const { addressId, paymentMethod } = req.body;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            })
        }

        const address = await prisma.address.findFirst({
            where: { addressId, userId }
        });

        if (!address) {
            return res.status(404).json({ message: "Address not found" });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { email: true }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const cart = await prisma.cart.findUnique({
            where: {
                userId: userId
            }
        })

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            })
        }

        const cartItems = await prisma.cartItem.findMany({
            where: { cartId: cart.cartId },
            include: { product: true }
        });

        if (cartItems.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        let totalAmount = 0;

        for (const item of cartItems) {

            totalAmount += Number(item.product.price) * item.quantity;
        }


        const order = await prisma.$transaction(async (tx) => {

            for (const item of cartItems) {
                const updated = await tx.product.updateMany({
                    where: {
                        id: item.productId,
                        stock: { gte: item.quantity }
                    },
                    data: {
                        stock: { decrement: item.quantity }
                    }
                });

                if (updated.count === 0) {
                    throw new Error(`Insufficient stock for ${item.product.name}`);
                }
            }

            const newOrder = await tx.order.create({
                data: {
                    userId,
                    totalAmount,
                    paymentMethod,

                    fullName: address.fullName,
                    phone: address.phone,
                    addressLine: address.addressLine,
                    city: address.city,
                    state: address.state,
                    postalCode: address.postalCode,
                    country: address.country,

                    orderItems: {
                        create: cartItems.map((item) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            unitPrice: item.product.price
                        }))
                    }
                }
            });


            await tx.cartItem.deleteMany({
                where: { cartId: cart.cartId }
            });

            return newOrder;
        });


        try {
            await sendOrderConfirmationEmail(
                user.email,
                order.orderId,
                Number(order.totalAmount)
            );
        } catch (emailError) {
            console.error("Order confirmation email failed:", emailError);
        }


        return res.status(201).json({
            message: "Order created successfully",
            order
        });


    } catch (err) {
        if (err instanceof Error && err.message.startsWith("Insufficient stock for ")) {
            return res.status(400).json({
                message: err.message
            });
        }

        console.error("Create order error:", err);

        return res.status(500).json({
            message: "Order not successfully"
        })
    }


}

export const getMyOrders = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const orders = await prisma.order.findMany({
            where: {
                userId
            },
            include: {
                orderItems: {
                    include: {
                        product: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            message: "Orders fetched successfully",
            orders
        });

    } catch (err) {
        console.error("Get orders error:", err);

        return res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
};

export const getOrderById = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const orderId = Number(req.params.orderId);

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await prisma.order.findFirst({
            where: {
                orderId,
                userId
            },
            include: {
                orderItems: {
                    include: {
                        product: true
                    }
                }
            }
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        return res.status(200).json({
            message: "Order fetched successfully",
            order
        });

    } catch (err) {
        console.error("Get order error:", err);

        return res.status(500).json({
            message: "Failed to fetch order"
        });
    }
};

export const cancelOrder = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const orderId = Number(req.params.orderId);

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await prisma.order.findFirst({
            where: {
                orderId,
                userId
            }
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (!["PENDING", "CONFIRMED"].includes(order.status)) {
            return res.status(400).json({
                message: "This order cannot be cancelled"
            });
        }

        const updatedOrder = await prisma.order.update({
            where: {
                orderId
            },
            data: {
                status: "CANCELLED"
            }
        });

        return res.status(200).json({
            message: "Order cancelled successfully",
            order: updatedOrder
        });

    } catch (err) {
        console.error("Cancel order error:", err);

        return res.status(500).json({
            message: "Failed to cancel order"
        });
    }
};