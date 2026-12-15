import {addCategory, getAllCategories, getCategoryById, deleteCategory} from "../controller/category.controller.js";
import {Router} from "express";

const router = Router();

router.post("/add", addCategory);
router.get("/all", getAllCategories);
router.get("/id/:id", getCategoryById);
router.delete("/id/:id", deleteCategory);

export default router;