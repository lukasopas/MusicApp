import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    song: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Song",
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    content: {
        type: String,
        required: false,
    },
    voiceNote: {
        type: mongoose.Schema.Types.ObjectId, // GridFS file ID
        ref: "voiceNotes",
        default: null,
    },
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Users who liked the comment
        },
    ],
    likeCount: {
        type: Number,
        default: 0,
    },
    replies: [
        {
            user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            text: { type: String, required: true },
            likes: { type: Number, default: 0 },
            voiceNote: {
                type: String, // URL or path to the uploaded voice note file
                default: null,
            },
        },
    ],
}, { timestamps: true });

const Comment = mongoose.model("Comment", commentSchema);
export default Comment;