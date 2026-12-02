import app from "./app";
import env from "./config/env";



const main = ()=>{
    app.listen(env.port,()=>{
    console.log(`the server is running in port ${env.port}`);
})
}

main()