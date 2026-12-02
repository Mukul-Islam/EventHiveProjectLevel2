import { Router } from "express";
import { signupController } from "./auth.controller";


const router = Router();

router.post("/signup",signupController.userSignup)

router.post("/login",signupController.userLogin)

export const authRouter = router;