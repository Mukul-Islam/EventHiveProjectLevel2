import type { JwtPayload } from "jsonwebtoken";

export interface AuthUserPayload extends JwtPayload {
  id: number;
  role: "attendee" | "organizer";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}