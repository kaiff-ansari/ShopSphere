import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../config/db.js";
import jwt from "jsonwebtoken";


export const registerUser = async (req: Request, res: Response) => {

   const { name, email, password } = req.body;

   try {

      if (!name || !email || !password) {
         return res.status(400).json({ message: "All fields are required" });
      }

      const userExist = await prisma.user.findUnique({
         where: {
            email
         }
      });

      if (userExist) {
         return res.status(409).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
         data: {
            name,
            email,
            password: hashedPassword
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
            id: user.id,
            role: user.role
         },
         process.env.JWT_ACCESS_SECRET!,
         {
            expiresIn: "15m"
         }
      );

      const refreshToken = jwt.sign(
         {
            id: user.id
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

      res.status(201).json({
         message: "User registered successfully",
         user,
         accessToken
      })


   } catch (err) {
      console.log("Error" + err);
      res.status(500).json({ message: "Internal server error" })
   }



}

export const loginUser = async (req: Request, res: Response) => {

   const { email, password } = req.body;

   try {

      if (!email || !password) {
         return res.status(400).json({
            message: "Email and password are required"
         });
      }

      const user = await prisma.user.findUnique({
         where: { email }
      })

      if (!user) {
         return res.status(401).json("invalid email or password ");
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
         return res.status(401).json({
            message: "Invalid email or password"
         });
      }
      const accessToken = jwt.sign(
         {
            id: user.id,
            role: user.role

         }, process.env.JWT_ACCESS_SECRET!,
         { expiresIn: "15m" })

      const refreshToken = jwt.sign({
         id: user.id
      }, process.env.JWT_REFRESH_SECRET!,
         { expiresIn: "7d" });

      res.cookie("refreshToken", refreshToken, {
         httpOnly: true,
         secure: true,
         sameSite: "strict",
         maxAge: 7 * 24 * 60 * 60 * 1000
      })

      res.status(200).json({
         message: "User login sucessfully",
         user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
         },
         accessToken
      })
   } catch (err) {
      console.log("Error " + err);
      res.status(500).json({ message: "Internal server error" });
   }
}


export const refreshToken = async (req: Request, res: Response) => {

   try {

      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
         return res.status(401).json({
            message: "Refresh token not found"
         });
      }

      const decoded = jwt.verify(
         refreshToken,
         process.env.JWT_REFRESH_SECRET!
      ) as { id: number };

      
      const user = await prisma.user.findUnique({
         where: {
            id: decoded.id
         }
      });

      if (!user) {
         return res.status(401).json({
            message: "User not found"
         });
      }

      
      const accessToken = jwt.sign(
         {
            id: user.id,
            role: user.role
         },
         process.env.JWT_ACCESS_SECRET!,
         {
            expiresIn: "15m"
         }
      );

      
      const newRefreshToken = jwt.sign(
         {
            id: user.id
         },
         process.env.JWT_REFRESH_SECRET!,
         {
            expiresIn: "7d"
         }
      );

      res.cookie("refreshToken", newRefreshToken, {
         httpOnly: true,
         secure: true,
         sameSite: "strict",
         maxAge: 7 * 24 * 60 * 60 * 1000
      });

      return res.status(200).json({
         message: "Access token refreshed successfully",
         accessToken
      });

   } catch (err) {

      return res.status(401).json({
         message: "Invalid or expired refresh token"
      });

   }
};



