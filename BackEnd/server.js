import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectMongoDB from "./db/connectMongoDB.js";
import { initializeGridFS } from "./db/gridFS.js";

import autRoutes from "./routes/auth.route.js";
import songRoutes from "./routes/song.route.js";
import commentRoutes from "./routes/comment.route.js";
import likedRoutes from "./routes/like.route.js";
import voiceRoutes from "./routes/voice.route.js";
import profileImgRoutes from "./routes/user.route.js";

dotenv.config();

const app = express();
const PORT =process.env.PORT || 5000;



app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());
// Enable CORS for the frontend URL
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
}));

connectMongoDB()
    .then(() => {
        console.log("MongoDB connected");
        return initializeGridFS();
    })
    .then(() => {
        console.log("MongoDB and GridFS initialized");

        // Use routes after initialization
        app.use("/api/auth", autRoutes);
        app.use("/api/songs", songRoutes);
        app.use("/api/comments", commentRoutes);
        app.use("/api/likes", likedRoutes);
        app.use("/api/voice", voiceRoutes);
        app.use("/api/users", profileImgRoutes)

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Error initializing MongoDB or GridFS:", error.message);
        process.exit(1);
    });
    