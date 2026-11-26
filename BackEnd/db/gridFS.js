import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

let gfsBucket;

const initializeGridFS = () => {
    return new Promise((resolve, reject) => {
        console.log("Initializing GridFS...");

        // Wait for the MongoDB connection to open
        mongoose.connection.once("open", () => {
            try {
                gfsBucket = new GridFSBucket(mongoose.connection.db, {
                    bucketName: "voiceNotes", // Name of the GridFS bucket
                });
                console.log("GridFSBucket initialized");
                resolve(gfsBucket);
            } catch (error) {
                console.error("Error initializing GridFSBucket:", error.message);
                reject(error);
            }
        });

        // If the connection is already open
        if (mongoose.connection.readyState === 1) {
            try {
                gfsBucket = new GridFSBucket(mongoose.connection.db, {
                    bucketName: "voiceNotes", // Name of the GridFS bucket
                });
                console.log("GridFSBucket initialized");
                resolve(gfsBucket);
            } catch (error) {
                console.error("Error initializing GridFSBucket:", error.message);
                reject(error);
            }
        }
    });
};

export { initializeGridFS, gfsBucket };