import { pool } from "../../config/db";
import type { LUser, SUser } from "./auth.interface";
import bcrypt from "bcrypt";
import jwt,{type SignOptions} from "jsonwebtoken"
import env from "../../config/env";

const createSignupFromDB = async(payLoad:SUser)=>{
    try {
    
        const {name,email,password,role} = payLoad;
        
        if (!name || !email || !password) {
      throw new Error("Name, email, and password are required");
    }

    const userRole = role ?? "attendee";
    if (userRole !== "attendee" && userRole !== "organizer") {
      throw new Error("Role must be either attendee or organizer");
    }
           
       const user = await pool.query(`
        
         select *from users where email = $1
         `,[email]);

          if(user.rows.length>0){
            throw new Error("Email already exists"); 
            
        }

        const hashPassword = await bcrypt.hash(password,10);

       const result = await pool.query(`

          insert into users (name,email,password,role) values(
          $1,$2,$3,$4 
          ) returning *  
            `,[name,email,hashPassword,userRole]);
        delete result.rows[0].password

       
            return result.rows[0];
    } catch (error) {
        throw error;
    }
}

const userLoginFromDB = async(payLoad:LUser)=>{
    try {
    
        const {email,password} = payLoad;

        if (!email || !password) {
      throw new Error("Email and password are required");
    }
       
        const user = await pool.query(`
            
            select *from users where email = $1`,[email])
        
        if(user.rowCount === 0){
            throw new Error("Invalid email or password")
        }

        const matchPassword = await bcrypt.compare(password,user.rows[0].password)

        if(!matchPassword){
            throw new Error("Invalid email or password");
        }

        delete user.rows[0].password;

        const jwtPayLoad = {
            id:user.rows[0].id,
            role:user.rows[0].role

        }

        const accessToken = jwt.sign(jwtPayLoad,env.jwt_secret as string,{
            expiresIn: env.jwt_expires_in as any
        });

        const loggedInUser = {
            id:user.rows[0].id,
            name:user.rows[0].name,
            email:user.rows[0].email,
            role:user.rows[0].role,
        }
        return {token:accessToken,user:loggedInUser}
    } catch (error) {
        throw error;
    }
}
export const authService = {
    createSignupFromDB,userLoginFromDB
}