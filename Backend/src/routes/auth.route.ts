import { Router } from "express";
import { registerUser, loginUser, refreshToken } from "../controller/auth.controller.js";
import { registerSchema, loginSchema } from "../validations/auth.validation.js";
import { validate } from "../middlewares/validate.middleware.js";


const router = Router();

router.post("/register", validate(registerSchema), registerUser);
router.post("/login", validate(loginSchema), loginUser);
router.get("/refresh", refreshToken);

export default router;