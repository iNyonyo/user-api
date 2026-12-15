
import { Router } from "express";
import UserController from "../controllers/UserController.js";

const authRouter = Router();

authRouter.post("/register", UserController.createUser);

authRouter.post("/login", UserController.loginUser);

export default authRouter;