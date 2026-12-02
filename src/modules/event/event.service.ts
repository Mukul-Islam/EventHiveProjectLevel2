import { pool } from "../../config/db";
import type { CreateEventPayload, UpdateEventPayload } from "./event.interface";

const createHttpError = (statusCode: number, message: string) => {
  const error: any = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createEventIntoDB = async(organizerId:number,payLoad:CreateEventPayload)=>{

    const { title, description, category, date, location, total_seats, price } = payLoad;
    if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw createHttpError(
      400,
      "title, description, category, date, location, total_seats, and price are required"
    );
  }

  if (typeof total_seats !== "number" || !Number.isInteger(total_seats) || total_seats <= 0) {
    throw createHttpError(400, "total_seats must be a positive integer greater than 0");
  }

  if (typeof price !== "number" || Number.isNaN(price) || price < 0) {
    throw createHttpError(400, "price must be 0 or greater");
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    throw createHttpError(400, "Invalid date format");
  }

  const availableSeats = total_seats;
  const result = await pool.query(`
    
    insert into events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    returning *
    `,[title,description,category,date,location,total_seats,availableSeats,price,organizerId]
);
return result.rows[0]

}

const getAllEventsFromDB = async (search?: string) => {
  if (search && search.trim() !== "") {
    const searchPattern = `%${search.trim()}%`;
    const result = await pool.query(
      `
      select *
      from events
      where title ILIKE $1 OR description ILIKE $1
      order by created_at desc
      `,
      [searchPattern]
    );
    return result.rows;
  }

  const result = await pool.query(
    `
    select *
    from events
    order by created_at desc
    `
  );

  return result.rows;
};

const getSingleEventFromDB = async (eventId: number) => {
  const eventResult = await pool.query(
    `
    select *
    from events
    where id = $1
    `,
    [eventId]
  );

  if (eventResult.rowCount === 0) {
    throw createHttpError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  const organizerResult = await pool.query(
    `
    select id, name, email
    from users
    where id = $1
    `,
    [event.organizer_id]
  );

  return {
    ...event,
    organizer: organizerResult.rows[0] || null,
  };
};


const updateEventIntoDB = async (
  eventId: number,
  userId: number,
  payload: UpdateEventPayload
) => {
  const existingResult = await pool.query(
    `
    select *
    from events
    where id = $1
    `,
    [eventId]
  );

  if (existingResult.rowCount === 0) {
    throw createHttpError(404, "Event not found");
  }

  const existingEvent = existingResult.rows[0];

  if (existingEvent.organizer_id !== userId) {
    throw createHttpError(403, "You are not authorized to update this event");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ] as const;

  const providedKeys = allowedFields.filter((key) => payload[key] !== undefined);

  if (providedKeys.length === 0) {
    throw createHttpError(400, "At least one updatable field is required");
  }

  const setClauses: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  for (const key of providedKeys) {
    const val = payload[key];

    if (key === "total_seats") {
      if (typeof val !== "number" || !Number.isInteger(val) || val <= 0) {
        throw createHttpError(400, "total_seats must be a positive integer greater than 0");
      }

      const soldResult = await pool.query(
        `
        SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold_tickets
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
        `,
        [eventId]
      );

      const soldTickets: number = soldResult.rows[0]?.sold_tickets ?? 0;
      const newAvailableSeats = val - soldTickets;

      if (newAvailableSeats < 0) {
        throw createHttpError(
          400,
          `total_seats (${val}) cannot be less than already sold tickets (${soldTickets})`
        );
      }

      setClauses.push(`total_seats = $${paramIndex++}`);
      values.push(val);

      setClauses.push(`available_seats = $${paramIndex++}`);
      values.push(newAvailableSeats);
    } else if (key === "price") {
      if (typeof val !== "number" || Number.isNaN(val) || val < 0) {
        throw createHttpError(400, "price must be 0 or greater");
      }
      setClauses.push(`price = $${paramIndex++}`);
      values.push(val);
    } else if (key === "date") {
      const parsedDate = new Date(val as string);
      if (Number.isNaN(parsedDate.getTime())) {
        throw createHttpError(400, "Invalid date format");
      }
      setClauses.push(`date = $${paramIndex++}`);
      values.push(parsedDate.toISOString());
    } else {
      if (typeof val !== "string" || val.trim() === "") {
        throw createHttpError(400, `${key} must be a non-empty string`);
      }
      setClauses.push(`${key} = $${paramIndex++}`);
      values.push(val);
    }
  }


  setClauses.push(`updated_at = NOW()`);

  values.push(eventId);
  const query = `
    update events
    set ${setClauses.join(", ")}
    where id = $${paramIndex}
    returning *
  `;

  const updatedResult = await pool.query(query, values);
  return updatedResult.rows[0];
};


const deleteEventFromDB = async (eventId: number, userId: number) => {

    const existingResult = await pool.query(
    `
    select *
    from events
    where id = $1
    `,
    [eventId]
  );

  if (existingResult.rowCount === 0) {
    throw createHttpError(404, "Event not found");
  }

  const existingEvent = existingResult.rows[0];

  if (existingEvent.organizer_id !== userId) {
    throw createHttpError(403, "You are not authorized to delete this event");
  }

  const confirmedBookingsResult = await pool.query(
    `
    select id
    from bookings
    where event_id = $1 AND status = 'confirmed'
    LIMIT 1
    `,
    [eventId]
  );

  if ((confirmedBookingsResult.rowCount ?? 0) > 0) {
    throw createHttpError(400, "Cannot delete an event with confirmed bookings");
  }

  await pool.query(
    `
    delete from events
    where id = $1
    `,
    [eventId]
  );

  return null;
};


export const eventService = {
    createEventIntoDB,getAllEventsFromDB,getSingleEventFromDB,updateEventIntoDB,deleteEventFromDB
}