
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../config/db.js";
import jwt from "jsonwebtoken";

export const registerSeller = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const sellerExist = await prisma.user.findUnique({
      where: { email }
    });

    if (sellerExist) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const seller = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "SELLER"
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });

    const accessToken = jwt.sign(
      {
        id: seller.id,
        role: seller.role
      },
      process.env.JWT_ACCESS_SECRET!,
      {
        expiresIn: "15m"
      }
    );

    const refreshToken = jwt.sign(
      {
        id: seller.id
      },
      process.env.JWT_REFRESH_SECRET!,
      {
        expiresIn: "7d"
      }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(201).json({
      message: "Seller registered successfully",
      seller,
      accessToken
    });

  } catch (err) {
    console.log("Seller Register Error:", err);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


export const loginSeller = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const seller = await prisma.user.findUnique({
      where: { email }
    });

    if (!seller || seller.role !== "SELLER") {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      seller.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const accessToken = jwt.sign(
      {
        id: seller.id,
        role: seller.role
      },
      process.env.JWT_ACCESS_SECRET!,
      {
        expiresIn: "15m"
      }
    );

    const refreshToken = jwt.sign(
      {
        id: seller.id
      },
      process.env.JWT_REFRESH_SECRET!,
      {
        expiresIn: "7d"
      }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      message: "Seller login successful",
      seller: {
        id: seller.id,
        name: seller.name,
        email: seller.email,
        role: seller.role
      },
      accessToken
    });

  } catch (err) {
    console.log("Seller Login Error:", err);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
