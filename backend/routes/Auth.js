// backend/routes/Auth.js
import express from "express";
import { register, login, changePassword } from "../Controllers/AuthController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.post("/change-password", protect, changePassword);

export default router;
