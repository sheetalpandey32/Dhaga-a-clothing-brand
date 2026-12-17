import fs from 'fs';
import crypto from 'crypto';
import multer from 'multer';

const extensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: 'upload/', // same folder server.js serves at /upload
    filename: (req, file, cb) => {
      cb(null, crypto.randomUUID() + extensions[file.mimetype]);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (extensions[file.mimetype]) return cb(null, true);
    cb(new Error('Only JPG, PNG or WEBP images are allowed'));
  },
});

const uploadImage = (req, res, next) => {
  upload.array('images', 6)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });

    // remove the saved file if the request fails later
    res.on('finish', () => {
      if (res.statusCode >= 400) req.files?.forEach((file) => fs.unlink(file.path, () => {}));
    });
    next();
  });
};

export default uploadImage;
