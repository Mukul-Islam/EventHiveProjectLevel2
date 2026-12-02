import express from "express"
import {  BookingRoute } from "./modules/booking/booking.route";
const app = express()

app.use(express.json())

app.get("/",(req,res)=>{
    res.status(500).json({
        success:true,
        message:"this is right"
    })
})

app.use("/api/v1/bookings",BookingRoute)


export default app;