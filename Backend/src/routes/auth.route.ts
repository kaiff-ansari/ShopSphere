import { Router } from "express";
import { registerUser, loginUser, refreshToken } from "../controller/auth.controller.js";


const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/refresh", refreshToken);

export default router;