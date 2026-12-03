import express from "express"
import {  BookingRoute } from "./modules/booking/booking.route";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { globalErrorHandler } from "./middleware/error.middleware";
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

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use(globalErrorHandler);


export default app;