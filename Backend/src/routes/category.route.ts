import {addCategory, getAllCategories, getCategoryById, deleteCategory} from "../controller/category.controller.js";
import {Router} from "express";
import { authUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/role.middleware.js";
import { categorySchema } from "../validations/category.validation.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.post("/add", authUser, authorizeRole("ADMIN"), validate(categorySchema), addCategory);
router.get("/all", getAllCategories);
router.get("/id/:id", getCategoryById);
router.delete("/id/:id", authUser, authorizeRole("ADMIN"), deleteCategory);

export default router;