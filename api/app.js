// this is the main server file for the backend API
// imports
import express from "express"
import authRoute from "./routes/auth.route.js"
import userRoute from "./routes/user.route.js"
import courseRoute from "./routes/course.route.js"
import coursesRoute from "./routes/courses.route.js"
import taskRoute from "./routes/task.route.js"
import levelsRoute from "./routes/levels.route.js"

import cookieParser from "cookie-parser";
import cors from "cors";
// import userRoute from "./routes/user.route.js";

// app setup
const app=express();

// cross origin resource sharing setup for frontend-backend communication (localHost and vercel frontend deployment)
app.use(cors({
    origin: [
        process.env.CLIENT_URL, 
        "http://localhost:5173",
        "http://localhost:3000",
        "https://my-real-estate-full-y7iu.vercel.app"
    ],
    credentials:true,
}));

app.use(express.json());  // middleware to parse JSON request bodies
app.use(cookieParser());  // middleware to parse cookies

// route setup
app.use("/api/auth",authRoute);         // routes for authentication operations
app.use("/api/users",userRoute);        // routes for user operations
app.use("/api/course",courseRoute);     // routes for course enrollment
app.use("/api/courses",coursesRoute);   // routes for getting all courses and course details
app.use("/api/tasks",taskRoute);        // routes for task operations
app.use("/api",levelsRoute);            // routes for levels operations

// server listening on port 8800
app.listen((8800),()=>{
    console.log("server is working on port 8800");
});