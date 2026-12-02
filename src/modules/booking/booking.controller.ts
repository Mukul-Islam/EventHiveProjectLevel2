import type { Request, Response } from "express";
import { bookingServer } from "./booking.server";

const createBooking = async(req:Request,res:Response)=>{

    const user =bookingServer.createBook(req.body);
    res.status(200).json({
        success:true,
        message:"body will be okay",
        data:user
    })
}
export const bookingController = {
    createBooking
}