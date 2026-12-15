import { Router } from "express";
import { addProduct, getAllProducts, getProductById, deleteProduct } from "../controller/product.controller.js";
import { upload } from "../middlewares/multer.js";



const router = Router();

router.post("/add", upload.single("image"), addProduct);
router.get("/all", getAllProducts);
router.get("/id/:id",getProductById);
router.delete("/id/:id",deleteProduct);

export default router;