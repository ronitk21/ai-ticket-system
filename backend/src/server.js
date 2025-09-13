import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { PrismaClient } from "../prisma/generated/prisma/index.js";
import { serve } from "inngest/express";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 7001;

export const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: "true",
    message: "Server Healthy!",
  });
});

app.use("/api/inngest", serve({ client: inngest, functions }));

app.listen(PORT, () => console.log(`Server is running on PORT:${PORT}`));
