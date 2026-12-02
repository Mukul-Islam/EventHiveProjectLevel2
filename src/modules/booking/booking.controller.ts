import type { Request, Response } from "express";
import { bookingService } from "./booking.service";


const parseBookingId = (rawId: string): number | null => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
};

const createBooking = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id as number;
    const result = await bookingService.createBookingIntoDB(userId, req.body);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to create booking",
    });
  }
};

const getMyBookings = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id as number;
    const result = await bookingService.getMyBookingsFromDB(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve bookings",
    });
  }
};


const getSingleBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = parseBookingId(req.params.id as string);
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking id",
      });
    }

    const userId = req.user?.id as number;
    const result = await bookingService.getSingleBookingFromDB(bookingId, userId);

    res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to retrieve booking",
    });
  }
};


const cancelBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = parseBookingId(req.params.id as string);
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking id",
      });
    }

    const userId = req.user?.id as number;
    const result = await bookingService.cancelBookingInDB(bookingId, userId);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to cancel booking",
    });
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  getSingleBooking,
  cancelBooking,
};