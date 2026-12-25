import type { Request, Response } from 'express';
import uploadImage from "../config/cloudinary.js";
import prisma from "../config/db.js";

export const addProduct = async (req: Request, res: Response) => {

    const { name, price, description, categoryId, stock} = req.body;

    try {

        if (!name || !description || !price || !categoryId || !stock) {
            return res.status(400).json({ message: "All fields are required" });
        }
        
        
        const parsedStock = Number(stock)
        if(!Number.isInteger(parsedStock) || parsedStock < 0){
            return res.status(400).json({message: "Stock must be positive number"})
        }
        const categoryExist = await prisma.category.findUnique({
            where: {
                id: Number(categoryId)
            }
        })

        if (!categoryExist) {
            return res.status(400).json({ message: "Category not found" });
        }

        if (!req.file) {
            return res.status(400).json({ message: "Image file is required" });
        }

        const imageUrl = await uploadImage(req.file.path);

        if (!imageUrl) {
            return res.status(500).json({
                message: "Image upload failed"
            });
        }


        const product = await prisma.product.create({
            data: {
                name,
                image: imageUrl,
                price: Number(price),
                description,
                categoryId: Number(categoryId),
                stock: parsedStock
                
            }

        })

        return res.status(201).json(product);


    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }


}

export const getAllProducts = async (req: Request, res: Response) =>{
    const {page, limit, categoryId} = req.query;

    try {

        const pageNumber = Number(page) || 1;
        const limitNumber = Number(limit) || 10;

        const parsedCategoryId = categoryId ? Number(categoryId) : undefined;

        
        if (
            parsedCategoryId !== undefined &&
            (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid category ID"
            });
        }

         const products = await prisma.product.findMany({
            where: parsedCategoryId
                ? { categoryId: parsedCategoryId }
                : {},
            skip: (pageNumber - 1) * limitNumber,
            take: limitNumber,
            orderBy: {
                id: "desc"
            }
        });
        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getProductById = async (req: Request, res: Response) =>{
    const {id} = req.params;

    try {
        const product = await prisma.product.findUnique({
            where: {
                id: Number(id)
            }
        });

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const deleteProduct = async (req: Request, res: Response) =>{

    const {id} = req.params;

    try {

        const product = await prisma.product.findUnique({
            where: {
                id: Number(id)
            }
        })

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        await prisma.product.delete({
            where: {
                id: Number(id)
            }
        })

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}



