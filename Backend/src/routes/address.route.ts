import { Router } from "express";

import {
    addAddress,
    getMyAddresses,
    updateAddress,
    deleteAddress
} from "../controller/address.controller.js";

import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authUser, addAddress);
router.get("/", authUser, getMyAddresses);
router.put("/:addressId", authUser, updateAddress);
router.delete("/:addressId", authUser, deleteAddress);

export default router;