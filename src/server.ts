import express from "express"
const app = express()

app.listen(500,()=>{
    console.log(`the server is running in port ${500}`);
})