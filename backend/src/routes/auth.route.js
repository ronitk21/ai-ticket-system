import express, { Router } from "express";
import { authentication } from "../../middleware.js";
import {
  getUsers,
  logOut,
  signIn,
  signUp,
  updateUser,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/sign-up", signUp);
router.post("/sign-in", signIn);

router.post("/logout", authentication, logOut);
router.post("/users", authentication, getUsers);
router.post("/update-user", authentication, updateUser);

export default router;
