import type { Request, Response } from "express";
import { eventService } from "./event.service";

const parseEventId = (rawId:string):number|null=>{
    const id = Number(rawId);
    if(!Number.isInteger(id) || id<=0){
        return null;
    }
    return id;
};


const createEvent = async(req:Request,res:Response)=>{
    try {
        const id = req.user?.id as number
        
    const result = await eventService.createEventIntoDB(id,req.body);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
    } catch (error:any) {
       res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to create event",
    }); 
    }
}

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const result = await eventService.getAllEventsFromDB(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to retrieve events",
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const eventId = parseEventId(req.params.id as string);
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "Invalid event id",
      });
    }

    const result = await eventService.getSingleEventFromDB(eventId);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 404).json({
      success: false,
      message: error.message || "Event not found",
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = parseEventId(req.params.id as string);
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "Invalid event id",
      });
    }

    const userId = req.user?.id as number;
    const result = await eventService.updateEventIntoDB(eventId, userId, req.body);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to update event",
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = parseEventId(req.params.id as string);
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "Invalid event id",
      });
    }

    const userId = req.user?.id as number;
    await eventService.deleteEventFromDB(eventId, userId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to delete event",
    });
  }
};

export const eventController = {
    createEvent,getAllEvents,getSingleEvent,updateEvent,deleteEvent
}