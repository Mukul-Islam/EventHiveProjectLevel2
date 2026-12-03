import { pool } from "../../config/db";

const createHttpError = (statusCode: number, message: string) => {
  const error: any = new Error(message);
  error.statusCode = statusCode;
  return error;
};

interface CreateBookingPayload {
  event_id?: number;
  tickets_booked?: number;
}

const createBookingIntoDB = async (userId: number, payload: CreateBookingPayload) => {
  const { event_id, tickets_booked } = payload;

  if (
    event_id === undefined ||
    tickets_booked === undefined ||
    typeof event_id !== "number" ||
    !Number.isInteger(event_id) ||
    event_id <= 0
  ) {
    throw createHttpError(400, "Valid numeric event_id is required");
  }

  if (
    typeof tickets_booked !== "number" ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    throw createHttpError(400, "tickets_booked must be a positive integer greater than 0");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `
      SELECT id, organizer_id, date, price, available_seats
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [event_id]
    );

    if (eventResult.rowCount === 0) {
      throw createHttpError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (Number(event.organizer_id) === Number(userId)) {
      throw createHttpError(403, "Organizers cannot book tickets for their own event");
    }

    const eventDate = new Date(event.date);
    if (Number.isNaN(eventDate.getTime()) || eventDate.getTime() <= Date.now()) {
      throw createHttpError(400, "Cannot book tickets for a past or expired event");
    }

    const availableSeats: number = Number(event.available_seats);
    const eventPrice: number = Number(event.price);

    if (availableSeats < tickets_booked) {
      throw createHttpError(
        400,
        `Not enough seats available. Only ${availableSeats} seat(s) left`
      );
    }

    const totalPrice = Number((eventPrice * tickets_booked).toFixed(2));

    const bookingResult = await client.query(
      `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *
      `,
      [event_id, userId, tickets_booked, totalPrice]
    );

    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats - $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [tickets_booked, event_id]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getMyBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `
    SELECT
      b.*,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [userId]
  );

  return result.rows;
};

const getSingleBookingFromDB = async (bookingId: number, userId: number) => {
  const result = await pool.query(
    `
    SELECT *
    FROM bookings
    WHERE id = $1
    `,
    [bookingId]
  );

  if (result.rowCount === 0) {
    throw createHttpError(404, "Booking not found");
  }

  const booking = result.rows[0];

  if (Number(booking.attendee_id) !== Number(userId)) {
    throw createHttpError(403, "You are not authorized to view this booking");
  }

  return booking;
};

const cancelBookingInDB = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `
      SELECT *
      FROM bookings
      WHERE id = $1
      FOR UPDATE
      `,
      [bookingId]
    );

    if (bookingResult.rowCount === 0) {
      throw createHttpError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    if (Number(booking.attendee_id) !== Number(userId)) {
      throw createHttpError(403, "You are not authorized to cancel this booking");
    }

    if (booking.status === "cancelled") {
      throw createHttpError(409, "Booking is already cancelled");
    }

    const eventResult = await client.query(
      `
      SELECT id, date
      FROM events
      WHERE id = $1
      `,
      [booking.event_id]
    );

    if ((eventResult.rowCount ?? 0) > 0) {
      const eventDate = new Date(eventResult.rows[0].date);
      if (!Number.isNaN(eventDate.getTime()) && eventDate.getTime() <= Date.now()) {
        throw createHttpError(400, "Cannot cancel a booking after the event date has passed");
      }
    }

    const updatedBookingResult = await client.query(
      `
      UPDATE bookings
      SET status = 'cancelled',
          updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [bookingId]
    );

    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  getSingleBookingFromDB,
  cancelBookingInDB,
};