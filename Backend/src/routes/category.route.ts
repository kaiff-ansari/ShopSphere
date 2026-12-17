import {addCategory, getAllCategories, getCategoryById, deleteCategory} from "../controller/category.controller.js";
import {Router} from "express";
import { authUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/role.middleware.js";

const router = Router();

router.post("/add", authUser, authorizeRole("ADMIN"), addCategory);
router.get("/all", getAllCategories);
router.get("/id/:id", getCategoryById);
router.delete("/id/:id", authUser, authorizeRole("ADMIN"), deleteCategory);

export default router;