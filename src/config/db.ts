import { Pool } from "pg";
import env from "./env";

export const pool = new Pool({
    connectionString:env.database_url
});

export const initDB = async()=>{
    try {
      await pool.query(`
           create table if not exists users(
           id serial primary key,
           name varchar(255) not null,
           email varchar(255) unique not null,
           password varchar(255) not null,
           role varchar(20) default 'attendee' check (role in ('attendee','organizer')),
           created_at timestamp default now(),
           updated_at timestamp default now() 
           );
            `);

        await pool.query(`
          create table if not exists events (
          id serial primary key,
          title varchar(255) not null,
          description text not null,
          category varchar(255) not null,
          date timestamp not null,
          location text not null,
          total_seats int not null check (total_seats > 0),
          available_seats int not null check (available_seats >=0 and available_seats <= total_seats),
          price numeric(10,2) not null check (price>=0),
          organizer_id int not null references users(id),
          created_at timestamp default now(),
          updated_at timestamp default now()
          )  
            `);
        await pool.query(`
            
           create table if not exists bookings(
            id serial primary key,
            event_id int not null references events(id) on delete cascade,
            attendee_id int not null references users(id),
            tickets_booked int not null check (tickets_booked > 0),
            total_price numeric(10,2) not null,
            status varchar(255) default 'confirmed' check (status in ('confirmed', 'cancelled')),
            created_at timestamp default now(),
            updated_at timestamp default now()
            )
            `);
    } catch (error) {
        console.log(error)
    }
}
