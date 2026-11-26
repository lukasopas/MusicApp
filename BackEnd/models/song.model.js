import mongoose from "mongoose";

const songSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    artist: {
        type: String,
        required: false,
    },
    album: {
        type: String,
        required: false,
    },
    genre: {
        type: String,
        required: false,
    },
    duration: {
        type: Number, // in seconds
        required: true,
    },
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    ],
    dislikes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    ],
    // likecount and dislikecount are added to avoid counting the array length every time we need the count
    likeCount: {
        type: Number,
        default: 0,
    },
    dislikeCount: {
        type: Number,
        default: 0,
    },
    playCount: {
        type: Number,
        default: 0,
    },
    coverArt: {
        type: String,
        default: "",
    },
    upLoader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    tags:{
        type: [String],
        default: [],
    },
    file:{
        type: String,
        required: true,
    },
    isPublic:{
        type: Boolean,
        default: true,
    },
    isDeleted:{
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

const Song = mongoose.model("Song", songSchema);
export default Song;