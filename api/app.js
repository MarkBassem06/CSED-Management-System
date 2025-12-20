// this is the main server file for the backend API
// imports
import express from "express"
import authRoute from "./routes/auth.route.js"
import userRoute from "./routes/user.route.js"
import courseRoute from "./routes/course.route.js"
import taskRoute from "./routes/task.route.js"
import levelsRoute from "./routes/levels.route.js"

import cookieParser from "cookie-parser";
import cors from "cors";
// import userRoute from "./routes/user.route.js";

// app setup
const app=express();

// cross origin resource sharing setup for frontend-backend communication (localHost and vercel frontend deployment)
app.use(cors({
    origin:[process.env.CLIENT_URL,"https://my-real-estate-full-y7iu.vercel.app"],
    credentials:true,
}));

app.use(express.json());  // middleware to parse JSON request bodies
app.use(cookieParser());  // middleware to parse cookies

// route setup
// app.use("/api/users",userRoute);    // routes for user-related operations (dashboard, progress, courses, etc.)
app.use("/api/auth",authRoute);     // routes for authentication operations
<<<<<<< Updated upstream
app.use("/api/users",userRoute);     // routes for authentication operations
app.use("/api/courses",courseRoute);     // routes for authentication operations
app.use("/api/tasks",taskRoute);
app.use("/api",levelsRoute);         // routes for levels operations

// server listening on port 8800
app.listen((8800),()=>{
    console.log("server is working on port 8800");
});