import { pool } from "../../config/db";
import type { LUser, SUser } from "./auth.interface";
import bcrypt from "bcrypt"

const createSignupFromDB = async(payLoad:SUser)=>{
    try {
    
        const {name,email,password,role} = payLoad;
        

           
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
            `,[name,email,hashPassword,role]);
        delete result.rows[0].password

       
            return result;
    } catch (error) {
        throw error;
    }
}

const userLoginFromDB = async(payLoad:LUser)=>{
    try {
    
        const {email,password} = payLoad;
       
        const user = await pool.query(`
            
            select *from users where email = $1`,[email])
        
        if(user.rowCount === 0){
            throw new Error("Invalid credential")
        }

        const matchPassword = await bcrypt.compare(password,user.rows[0].password)

        if(!matchPassword){
            throw new Error("Invalid credentials!!");
        }

        delete user.rows[0].password
        return user
    } catch (error) {
        throw error;
    }
}
export const authService = {
    createSignupFromDB,userLoginFromDB
}