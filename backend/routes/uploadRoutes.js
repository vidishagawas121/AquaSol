import express from 'express';
import {
  upload,
  handleFileUpload,
  getMediaById,
  listMediaAdmin,
  deleteMediaAdmin,
} from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, upload.single('file'), handleFileUpload);
router.get('/media', protect, listMediaAdmin);
router.get('/media/:id', getMediaById);
router.delete('/media/:id', protect, deleteMediaAdmin);

export default router;
