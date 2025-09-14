import { inngest } from "../inngest/client.js";
import { prisma } from "../utils/prisma.js";
import { signInSchema, signUpSchema } from "../utils/schema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const signUp = async (req, res) => {
  const { success, error, data } = signUpSchema.safeParse(req.body);

  if (!success) {
    return res.status(401).json({
      error: "Input validation failed.",
    });
  }

  const { email, password, skills = [] } = data;

  const existingUser = await prisma.user.findFirst({
    where: {
      email,
    },
  });

  if (existingUser) {
    return res.status(401).json({
      error: "User already exists.",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        skills,
      },
    });

    if (!newUser) {
      return res.status(400).json({
        error: "Failed creating new user.",
      });
    }

    // TODO: Inngest Background Workers for Sending Welcome Mail

    await inngest.send({
      name: "user/signup",
      data: {
        email,
      },
    });

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role },
      process.env.JWT_SECRET
    );

    return res.status(200).json({
      newUser,
      token,
    });
  } catch (error) {
    res.status(500).json({
      error: "Signup failed",
      details: error.message,
    });
  }
};

export const signIn = async (req, res) => {
  const { success, error, data } = signInSchema.safeParse(req.body);

  if (!success) {
    return res.status(401).json({
      error: "Input validation failed.",
    });
  }

  try {
    const userExists = await prisma.user.findFirst({
      where: {
        email: data.email,
      },
      select: {
        id: true,
        role: true,
        password: true,
      },
    });

    if (!userExists) {
      return res.status(401).json({
        error: "User doesn't exists, please signup",
      });
    }

    const comparePassword = await bcrypt.compare(
      data.password,
      userExists.password
    );

    if (!comparePassword) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: userExists.id, role: userExists.role },
      process.env.JWT_SECRET
    );

    return res.status(200).json({
      user: {
        id: userExists.id,
        role: userExists.role,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({
      error: "Signin failed",
      details: error.message,
    });
  }
};

export const logOut = (req, res) => {
  return res.status(200).json({
    message:
      "Logout successfull, please clear token from frontend local storage.",
  });
};