import fs from "fs";
import { gfsBucket } from "../db/gridFS.js";

const uploadToGridFS = (filePath, fileName, contentType) => {
    return new Promise((resolve, reject) => {
        if (!gfsBucket) {
            console.error("gfsBucket is not initialized");
            return reject(new Error("GridFSBucket is not initialized"));
        }

        console.log(`Uploading file: ${filePath}`);
        const readStream = fs.createReadStream(filePath);
        const uploadStream = gfsBucket.openUploadStream(fileName, {
            contentType,
        });

        readStream.pipe(uploadStream)
            .on("error", (err) => {
                console.error("Error uploading to GridFS:", err.message);
                reject(err);
            })
            .on("finish", () => {
                console.log(`File uploaded to GridFS with ID: ${uploadStream.id}`);
                resolve(uploadStream.id); // Resolve with the GridFS file ID
            });
    });
};

export { uploadToGridFS };