import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import env from "../../config/env";
import AppError from "../../utils/AppError";
import type { LUser, SUser } from "./auth.interface";

const createSignupFromDB = async (payLoad: SUser) => {
  const { name, email, password, role } = payLoad;

  if (!name || !email || !password) {
    throw new AppError(400, "Name, email, and password are required");
  }

  const userRole = role ?? "attendee";
  if (userRole !== "attendee" && userRole !== "organizer") {
    throw new AppError(400, "Role must be either attendee or organizer");
  }

  const existingUser = await pool.query(
    `
    select id
    from users
    where email = $1
    `,
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already exists");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    insert into users (name, email, password, role)
    values ($1, $2, $3, $4)
    returning id, name, email, role, created_at, updated_at
    `,
    [name, email, hashPassword, userRole]
  );

  return result.rows[0];
};

const userLoginFromDB = async (payLoad: LUser) => {
  const { email, password } = payLoad;

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const userResult = await pool.query(
    `
    select id, name, email, password, role
    from users
    where email = $1
    `,
    [email]
  );

  if (userResult.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = userResult.rows[0];
  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayLoad = {
    id: user.id,
    role: user.role,
  };

  const accessToken = jwt.sign(jwtPayLoad, env.jwt_secret as string, {
    expiresIn: env.jwt_expires_in as any,
  });

  const loggedInUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return { token: accessToken, user: loggedInUser };
};

export const authService = {
  createSignupFromDB,
  userLoginFromDB,
};