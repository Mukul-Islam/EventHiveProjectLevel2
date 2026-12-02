import app from "./app";
import { initDB } from "./config/db";
import env from "./config/env";



const main = async()=>{
    await initDB()
    app.listen(env.port,()=>{
    console.log(`the server is running in port ${env.port}`);
})
}

main()