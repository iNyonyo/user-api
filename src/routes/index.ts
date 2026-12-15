
import { Router } from "express";
import UserController from "../controllers/UserController.js";

const router = Router();

router.get("/users", UserController.getAllUser);
router.get("/users/:id", UserController.getUser);
router.put("/users/:id", UserController.updateUser);
router.delete("/users/:id", UserController.deleteUser);

export default router;