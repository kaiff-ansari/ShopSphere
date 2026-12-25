import { Router } from "express";
import { addProduct, getAllProducts, getProductById, deleteProduct } from "../controller/product.controller.js";
import { upload } from "../middlewares/multer.js";
import { authUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { addProductSchema } from "../validations/product.validation.js";



const router = Router();

router.post("/add", authUser, authorizeRole("SELLER", "ADMIN"), upload.single("image"), validate(addProductSchema), addProduct);
router.get("/all", getAllProducts);
router.get("/id/:id",getProductById);
router.delete("/id/:id", authUser, authorizeRole("ADMIN"),deleteProduct);

export default router;