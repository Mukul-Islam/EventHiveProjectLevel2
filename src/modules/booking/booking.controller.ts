import type { Request, Response } from "express";
import { bookingServer } from "./booking.server";

const getAllBooking = async(req:Request,res:Response)=>{

    const user =bookingServer.createBook(req.body);
    console.log(user)
}
export const bookingController = {
    getAllBooking
}