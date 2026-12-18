import multer from 'multer';
import path from 'path';
import fs from 'fs';
import os from 'os';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import Media from '../models/Media.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use /tmp for serverless/Vercel ephemeral storage, or backend/uploads directory for standard node
const uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'uploads')
  : path.join(__dirname, '..', 'uploads');
try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
} catch (err) {
  console.warn(`[Uploads] Could not initialize directory ${uploadDir}: ${err.message}`);
}

const fileFilter = (req, file, cb) => {
  const allowedExtensions = /jpeg|jpg|png|webp|gif|svg/;
  const ext = path.extname(file.originalname).toLowerCase().replace('.', '');

  if (allowedExtensions.test(ext) || file.mimetype?.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, WEBP, GIF, and SVG image files are allowed!'));
  }
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter,
});

export const handleFileUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const filename = `${req.file.fieldname}-${uniqueSuffix}${ext}`;

    // Store in MongoDB Media collection when DB is connected (persists across serverless cold starts)
    if (mongoose.connection.readyState === 1) {
      try {
        const media = await Media.create({
          filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype || 'image/jpeg',
          size: req.file.size,
          data: req.file.buffer,
        });

        return res.status(200).json({
          success: true,
          message: 'Image uploaded successfully',
          url: `/api/uploads/media/${media._id}`,
          id: media._id,
          filename: media.filename,
          originalName: media.originalName,
          size: media.size,
        });
      } catch (dbErr) {
        if (process.env.VERCEL) {
          throw dbErr;
        }
        console.warn('[Uploads] MongoDB save failed, falling back to local disk:', dbErr.message);
      }
    }

    // Fallback to local filesystem when running without DB
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, req.file.buffer);
    return res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      url: `/uploads/${filename}`,
      filename,
      originalName: req.file.originalname,
      size: req.file.size,
    });
  } catch (error) {
    next(error);
  }
};

export const getMediaById = async (req, res, next) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }
    res.setHeader('Content-Type', media.mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return res.send(media.data);
  } catch (error) {
    next(error);
  }
};

export const listMediaAdmin = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, media: [] });
    }
    const items = await Media.find({})
      .select('filename originalName mimeType size createdAt')
      .sort({ createdAt: -1 })
      .limit(40);

    const media = items.map((item) => ({
      _id: item._id,
      filename: item.filename,
      originalName: item.originalName,
      mimeType: item.mimeType,
      size: item.size,
      url: `/api/uploads/media/${item._id}`,
      createdAt: item.createdAt,
    }));

    return res.json({ success: true, media });
  } catch (error) {
    next(error);
  }
};

export const deleteMediaAdmin = async (req, res, next) => {
  try {
    const deleted = await Media.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }
    return res.json({ success: true, message: 'Image deleted' });
  } catch (error) {
    next(error);
  }
};
