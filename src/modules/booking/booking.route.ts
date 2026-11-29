import { Router } from "express";
import { bookingController } from "./booking.controller";


const router = Router();

router.use("/",bookingController.getAllBooking)

export const BookingRoute = router