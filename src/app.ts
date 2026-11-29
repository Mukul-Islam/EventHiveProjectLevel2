import express from "express"
import {  BookingRoute } from "./modules/booking/booking.route";
const app = express()

app.get("/",(req,res)=>{
    res.status(500).json({
        success:true,
        message:"this is right"
    })
})

app.get("/api/v1/booking",BookingRoute)


export default app;