import { Router } from "express";
import { addCart, removeCartItem, getCart } from "../controller/cart.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { addCartSchema } from "../validations/cart.validation.js";

const router = Router();

router.get("/", authUser, getCart)
router.post("/add", authUser, validate(addCartSchema), addCart);
router.delete("/id/:productId", authUser, removeCartItem);


export default router