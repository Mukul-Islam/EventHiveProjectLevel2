import type { Request, Response } from "express";
import { authService } from "./auth.service";

const userSignup = async(req:Request,res:Response)=>{
    try {

    const result = await authService.createSignupFromDB(req.body)
        res.status(201).json({
            success:true,
            message:"User registered successfully",
            data: result?.rows
        })
    } catch (error:any) {

    const statusCode = error?.message === "Email already exists" ? 409 : 400
         res.status(statusCode).json({
            success:false,
            message:error?.message,
            error:error
            
        })
    }
}

const userLogin = async(req:Request,res:Response)=>{
    try {

    const result = await authService.userLoginFromDB(req.body)

    const {id,name,email,role} = result.rows[0]
        res.status(200).json({
            success:true,
            message:"Login Successfully",
            data: {id,name,email,role}
        })
    } catch (error:any) {

    
         res.status(400).json({
            success:false,
            message:error?.message,
            error:error
            
        })
    }
}


export const signupController = {
    userSignup,userLogin
}