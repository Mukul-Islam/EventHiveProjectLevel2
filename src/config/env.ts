import dotenv from "dotenv"
import path from "path";

dotenv.config({
    path:path.join(process.cwd(),".env")
});

const env = {
    port:process.env.PORT,
    database_url:process.env.DATABASE_URL as string
}

export default env;