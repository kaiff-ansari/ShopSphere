import type { Request, Response } from "express";
import prisma from "../config/db.js";

export const addCategory = async (req: Request, res: Response) => {


    try {
        const {name} = req.body;

        const existingCategory = await prisma.category.findUnique({
            where: {
                name
            }
        });

        if (existingCategory) {
            return res.status(409).json({ error: "Category already exists" });
        }

        const category = await prisma.category.create({
            data:{
                name
            }
        })

        res.status(201).json(category);
    } catch(err){
        res.status(500).json({ error: "Failed to add category" });
    }
}

export const getAllCategories = async (req: Request, res: Response) =>{

    try {

        const categories = await prisma.category.findMany();
        res.status(200).json(categories);
    } catch(err){
        res.status(500).json({ error: "Failed to fetch categories" });
    }
}

export const getCategoryById = async (req: Request, res: Response) =>{

    const {id} = req.params;

    const category = await prisma.category.findUnique({
        where: {
            id: Number(id)
        }
    })

    if (!category){

        return res.status(404).json({ error: "Category not found" });
    }
    res.status(200).json(category);
}

export const deleteCategory = async (req: Request, res: Response) =>{

    const {id} = req.params;

    const category = await prisma.category.findUnique({
        where: {
            id: Number(id)
        }
    })

    if (!category){
        return res.status(404).json({ error: "Category not found" });
    }

    await prisma.category.delete({
        where: {
            id: Number(id)
        }
    })

    res.status(200).json({ message: "Category deleted successfully" });
}