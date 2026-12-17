import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";


export const authUser = (req: Request, res: Response, next:NextFunction) =>{


    try {

        const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer")){

        return res.status(401).json({
            message: "access token require"
        })
    }

    const token = authHeader.split(" ")[1];

    if(!token){
        return res.status(401).json({message: "Invalid access token"})
    }

    const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET!
        ) as {
            id: number;
            role: "USER" | "SELLER" | "ADMIN";
        };

      req.user = decoded;
      next();


    } catch(err){
        console.log("error" + err);
        res.status(401).json({message: "invalid or expire token "})
    }

    

    
}