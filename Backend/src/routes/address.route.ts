import { Router } from "express";

import {
    addAddress,
    getMyAddresses,
    updateAddress,
    deleteAddress
} from "../controller/address.controller.js";

import { authUser } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { addAddressSchema, updateAddressSchema } from "../validations/address.validation.js";

const router = Router();

router.post("/", authUser, validate(addAddressSchema), addAddress);
router.get("/", authUser, getMyAddresses);
router.put("/:addressId", authUser, validate(updateAddressSchema), updateAddress);
router.delete("/:addressId", authUser, deleteAddress);

export default router;