import Song from "../models/song.model.js";
import { uploadToGridFS } from "../utils/gridFSUtils.js";
import path from "path";
import fs from "fs";
import { getAudioDurationInSeconds } from 'get-audio-duration';
import { gfsBucket } from "../db/gridFS.js";
import mongoose from "mongoose";
import Comment from "../models/comment.model.js";
import Like from "../models/like.model.js";

export const getSongs = async (req, res) => {
    try {
        const songs = await Song.find({ isPublic: true, isDeleted: false })
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json(songs);
    } catch (error) {
        console.error("Error getting songs:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const streamSong = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.fileId)) {
            return res.status(400).json({ error: "Invalid file id" });
        }

        const fileId = new mongoose.Types.ObjectId(req.params.fileId);
        const files = await gfsBucket.find({ _id: fileId }).toArray();

        if (!files.length) {
            return res.status(404).json({ error: "Audio file not found" });
        }

        res.set("Content-Type", files[0].contentType || "audio/mpeg");
        res.set("Accept-Ranges", "bytes");
        gfsBucket.openDownloadStream(fileId).pipe(res);
    } catch (error) {
        console.error("Error streaming song:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const CreateSong = async (req, res) => {
    try {
        console.log("CreateSong route hit");
        console.log("Request body:", req.body);
        console.log("Request file:", req.file);
        console.log("Uploader:", req.user);

        // Check for required file
        if (!req.file) {
            return res.status(400).json({ error: "Song file is required" });
        }

        // Check for required title
        if (!req.body.title) {
            return res.status(400).json({ error: "Song title is required" });
        }

        // Get audio duration
        const filePath = path.join(req.uploadPath, req.file.filename);
        const duration = await getAudioDurationInSeconds(filePath);

        // Upload file to GridFS
        const fileId = await uploadToGridFS(filePath, req.file.filename, req.file.mimetype);

        // Create song document
        const song = new Song({
            title: req.body.title,
            artist: req.body.artist || "Unknown Artist",
            genre: req.body.genre || "Unknown Genre",
            album: req.body.album || "Single", // Default album name if not provided
            duration: Math.round(duration), // Round to nearest second
            file: fileId,
            fileName: req.file.originalname,
            upLoader: req.user._id,
        });

        await song.save();

        // Clean up temporary file
        await fs.promises.unlink(filePath);

        res.status(201).json(song);
    } catch (error) {
        console.log("Error in create song controller", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const deleteSong = async (req, res) => {
    const { songId } = req.params;
    
    try {
        // Start a session for transaction
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            // Find the song first
            const song = await Song.findById(songId);
            if (!song) {
                return res.status(404).json({ error: "Song not found" });
            }

            // Find all comments before deletion for count
            const comments = await Comment.find({ song: songId });
            console.log(`Found ${comments.length} comments to delete`);

            // Delete voice notes from comments
            for (const comment of comments) {
                if (comment.voiceNote) {
                    try {
                        await gfsBucket.delete(new mongoose.Types.ObjectId(comment.voiceNote));
                        console.log(`Deleted voice note for comment: ${comment._id}`);
                    } catch (error) {
                        console.error(`Error deleting voice note for comment ${comment._id}:`, error.message);
                    }
                }
            }

            // Delete the song file from GridFS
            if (song.file) {
                try {
                    await gfsBucket.delete(new mongoose.Types.ObjectId(song.file));
                    console.log('Deleted song file from GridFS');
                } catch (error) {
                    console.error('Error deleting file from GridFS:', error.message);
                }
            }

            // Delete all comments for this song
            const deleteCommentsResult = await Comment.deleteMany({ song: songId }, { session });
            console.log(`Deleted ${deleteCommentsResult.deletedCount} comments`);

            // Delete all likes for this song
            const deleteLikesResult = await Like.deleteMany({ song: songId }, { session });
            console.log(`Deleted ${deleteLikesResult.deletedCount} likes`);

            // Finally delete the song
            await song.deleteOne({ session });

            // Commit the transaction
            await session.commitTransaction();
            console.log('Transaction committed successfully');

            res.status(200).json({ 
                message: "Song deleted successfully",
                deletedData: {
                    songId: song._id,
                    title: song.title,
                    commentsDeleted: deleteCommentsResult.deletedCount,
                    likesDeleted: deleteLikesResult.deletedCount
                }
            });

        } catch (error) {
            // If anything fails, abort the transaction
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }

    } catch (error) {
        console.error("Error in deleteSong controller:", {
            error: error.message,
            stack: error.stack,
            songId: songId
        });
        res.status(500).json({ 
            error: "Internal Server Error",
            details: error.message
        });
    }
};