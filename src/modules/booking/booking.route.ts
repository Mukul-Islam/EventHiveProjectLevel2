import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";


const router = Router();

router.post("/",auth(),bookingController.createBooking)

router.get("/", auth(), bookingController.getMyBookings);

router.get("/:id", auth(), bookingController.getSingleBooking);

router.patch("/:id/cancel", auth(), bookingController.cancelBooking);

export const BookingRoute = router