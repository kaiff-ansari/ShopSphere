import type { Request, Response } from "express";
import prisma from "../config/db.js";


export const addCart = async (req: Request, res: Response) => {

    try {

        const userId = req.user?.id
        const { productId, quantity = 1 } = req.body;

        if (!userId){
            return res.status(401).json({
                message: "Unauthorized"
            })
        }

        if (!productId || !Number.isInteger(productId)) {

            return res.status(400).json({ message: "Valid product id is required " })
        }

        if (!Number.isInteger(quantity) || quantity < 1) {

            return res.status(400).json({
                message: "Quantity must be positive integer"
            })
        }

        const product = await prisma.product.findUnique({
            where: {
                id: productId
            }
        })

        if (!product) {
            return res.status(400).json({
                message: "product not found "
            })
        }

        const cart = await prisma.cart.upsert({
            where: {
                userId: userId
            },
            update: {},
            create: {
                userId: userId
            }
        });

        const existingCartItem = await prisma.cartItem.findUnique({
            where: {
                cartId_productId: {
                    cartId: cart.cartId,
                    productId
                }
            }
        });

        if (product.stock < (existingCartItem?.quantity ?? 0) + quantity) {
            return res.status(400).json({ message: "stock is not available" });
        }

        const cartItem = await prisma.cartItem.upsert({

            where: {

                cartId_productId: {
                    cartId: cart.cartId,
                    productId
                }
            },

            update: {
                quantity: {
                    increment: quantity
                }
            },

            create: {
                cartId: cart.cartId,
                productId,
                quantity
            },

            include: {
                product: true
            }

        });

        return res.status(200).json({
            message: "Product added to cart successfully",
            cartItem
        })


    } catch (err) {

        res.status(500).json({
            message: "product added failed into cart"
        })
    }



}

export const removeCartItem = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const productId = Number(req.params.productId);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId }
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.cartId,
          productId
        }
      }
    });

    if (!cartItem) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    await prisma.cartItem.delete({
      where: {
        cartId_productId: {
          cartId: cart.cartId,
          productId
        }
      }
    });

    return res.status(200).json({
      message: "Product removed from cart successfully"
    });

  } catch (err) {
    console.error("Remove cart item error:", err);

    return res.status(500).json({
      message: "Failed to remove product from cart"
    });
  }
};

export const getCart = async (req: Request, res: Response) => {
    try {

        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const cart = await prisma.cart.findUnique({
            where: {
                userId
            },
            include: {
                items: {
                    include: {
                        product: true
                    }
                }
            }
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        return res.status(200).json({
            message: "Cart fetched successfully",
            cart
        });

    } catch (err) {

        console.error("Get cart error:", err);

        return res.status(500).json({
            message: "Failed to fetch cart"
        });
    }
};