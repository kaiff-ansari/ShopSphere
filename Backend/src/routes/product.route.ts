import { Router } from "express";
import { addProduct, getAllProducts, getProductById, deleteProduct } from "../controller/product.controller.js";
import { upload } from "../middlewares/multer.js";
import { authUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/role.middleware.js";



const router = Router();

router.post("/add", authUser, authorizeRole("SELLER", "ADMIN"), upload.single("image"), addProduct);
router.get("/all", getAllProducts);
router.get("/id/:id",getProductById);
router.delete("/id/:id", authUser, authorizeRole("ADMIN"),deleteProduct);

export default router;