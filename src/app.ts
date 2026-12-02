import express from "express"
import {  BookingRoute } from "./modules/booking/booking.route";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
const app = express()

app.use(express.json())

app.get("/",(req,res)=>{
    res.status(500).json({
        success:true,
        message:"this is right"
    })
})

app.use("/api/v1/bookings",BookingRoute)

app.use("/api/v1/auth",authRouter)

app.use("/api/v1/events",eventRouter)


export default app;