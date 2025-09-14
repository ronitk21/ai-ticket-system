import * as z from "zod";

export const signUpSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required"),
  skills: z.array(z.string()),
});

export const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required"),
});
