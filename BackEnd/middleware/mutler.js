import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const fileFilter = (uploadType) => (req, file, cb) => {
    console.log('File filter:', { uploadType, mimetype: file.mimetype });
    
    const allowedTypes = ["audio/mpeg", "audio/mp3"];
    if (uploadType === 'song') {
        allowedTypes.push("audio/wav"); // Allow WAV files for songs
    }
    
    if (!allowedTypes.includes(file.mimetype)) {
        return cb(new Error(`Invalid file type. Only ${uploadType === 'song' ? 'MP3 and WAV' : 'MP3'} files are allowed.`));
    }
    cb(null, true);
};
const imageFileFilter = (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    if (!allowedTypes.includes(file.mimetype)) {
        return cb(new Error('Only JPG, PNG and GIF files are allowed'));
    }
    cb(null, true);
};

const storage = (uploadType) => multer.diskStorage({
    destination: (req, file, cb) => {
        console.log('Multer destination handler:', {
            originalname: file.originalname,
            mimetype: file.mimetype,
            fieldname: file.fieldname,
            uploadType: uploadType
        });
        
        const baseDir = path.join(process.cwd(), 'uploads');
        const uploadPath = path.join(baseDir, uploadType === 'song' ? "songs" : "voiceNotes");
        
        // Create both base and specific directories
        if (!fs.existsSync(baseDir)) {
            fs.mkdirSync(baseDir, { recursive: true });
        }
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        // Store the upload path in the request for later use
        req.uploadPath = uploadPath;
        req.uploadType = uploadType; // Store the type for later use
        console.log('Upload path:', uploadPath);
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        console.log('Multer filename handler:', {
            fieldname: file.fieldname,
            originalname: file.originalname
        });
        
        crypto.randomBytes(16, (err, buf) => {
            if (err) {
                return cb(err);
            }
            const filename = `${buf.toString("hex")}${path.extname(file.originalname)}`;
            // Store both filename and original name in the request for later use
            req.generatedFilename = filename;
            req.originalFilename = file.originalname;
            console.log('Generated filename:', filename);
            cb(null, filename);
        });
    }
});

// Create separate upload instances for voice notes and songs
const voiceNoteUpload = multer({
    storage: storage('voiceNote'),
    fileFilter: fileFilter('voiceNote'),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB for voice notes
});

const songUpload = multer({
    storage: storage('song'),
    fileFilter: fileFilter('song'),
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB for songs
});

const profileUpload = multer({
    storage: storage('profile'),
    fileFilter: imageFileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB for profile images
});
export { voiceNoteUpload, songUpload, profileUpload };