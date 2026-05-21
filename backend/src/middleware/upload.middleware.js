/*
  Multer middleware for storing PDF resumes in the local uploads folder.
*/
const path = require('path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '../../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const uploadResume = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }
}).single('resumeFile');

const handleResumeUpload = (req, res, next) => {
  uploadResume(req, res, (error) => {
    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Resume PDF is required' });
    }
    next();
  });
};

module.exports = { handleResumeUpload };
