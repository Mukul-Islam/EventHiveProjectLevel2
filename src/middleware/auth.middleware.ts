import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import env from "../config/env";
import { pool } from "../config/db";

type Role = "attendee" | "organizer";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;
      console.log(token);

      if (!token) {
        res.status(401).json({
          success: false,
          message: "Unauthorized access",
        });
        return;
      }

      const decoded = jwt.verify(token, env.jwt_secret) as JwtPayload & {
        id: number;
        role: Role;
      };

      const user = await pool.query(
        `SELECT id, role FROM users WHERE id = $1`,
        [decoded.id]
      );

      if (user.rowCount === 0) {
        res.status(401).json({
          success: false,
          message: "User not found",
        });
        return;
      }

      if (roles.length > 0 && !roles.includes(decoded.role)) {
        res.status(403).json({
          success: false,
          message: "Forbidden: insufficient permissions",
        });
        return;
      }

      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      next();
    } catch {
      res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
  };
};

export default auth;