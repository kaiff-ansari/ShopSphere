import { Router } from "express";

import {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder
} from "../controller/order.controller.js";

import { authUser } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createOrderSchema } from "../validations/order.validation.js";

const router = Router();

router.post("/", authUser, validate(createOrderSchema), createOrder);

router.get("/", authUser, getMyOrders);

router.get("/:orderId", authUser, getOrderById);

router.patch("/:orderId/cancel", authUser, cancelOrder);

export default router;