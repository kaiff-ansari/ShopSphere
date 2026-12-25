import type { Request, Response, NextFunction } from "express";
import { promises as fs } from "node:fs";

export const validate = (schema: any) => {

    return async (req: Request, res: Response, next: NextFunction) => {

        const result = schema.safeParse(req.body ?? {});

        if (!result.success) {
            if (req.file?.path) {
                await fs.unlink(req.file.path).catch(() => {});
            }

            return res.status(400).json({
                message: "Validation failed",
                errors: result.error.issues
            });
        }

        req.body = result.data

        next()


    }
}