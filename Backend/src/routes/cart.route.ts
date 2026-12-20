import { Router } from "express";
import { addCart, removeCartItem, getCart } from "../controller/cart.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authUser, getCart)
router.post("/add", authUser, addCart);
router.delete("/id/:productId", authUser, removeCartItem);


export default router