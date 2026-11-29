import type { Request, Response } from "express";

const getAllBooking = async(req:Request,res:Response)=>{

    const user = req.body;
    console.log(user)
}
export const bookingController = {
    getAllBooking
}