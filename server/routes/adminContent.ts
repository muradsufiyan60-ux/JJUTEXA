import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { db } from '../db/client.js';
import { memberPhotos } from '../db/schema.js';
import { requireAdmin } from '../lib/auth.js';
import {
  assertCollection,
  createContentItem,
  deleteContactMessage,
  deleteContentItem,
  deleteEnrollment,
  deleteEventRegistration,
  getAdminContent,
  resetContentData,
  saveSettings,
  updateContactMessageStatus,
  updateContentItem,
  updateEnrollmentStatus,
  updateEventRegistrationStatus,
} from '../lib/content.js';
import { asyncHandler } from '../lib/http.js';

export const adminContentRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'video/mp4',
      'video/webm',
    ];
    if (!allowed.includes(file.mimetype)) {
      const error = new Error(
        'Please upload a JPG, PNG, WebP, GIF, MP4 or WebM file.'
      ) as Error & { statusCode?: number };
      error.statusCode = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
});

adminContentRouter.use(requireAdmin);

adminContentRouter.get(
  '/content',
  asyncHandler(async (_req, res) => {
    res.json(await getAdminContent());
  })
);

adminContentRouter.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const settings = await saveSettings(req.body);
    res.json({ settings });
  })
);

adminContentRouter.post(
  '/content/:collection',
  asyncHandler(async (req, res) => {
    const collection = assertCollection(req.params.collection);
    const item = await createContentItem(collection, req.body);
    res.status(201).json({ item });
  })
);

adminContentRouter.put(
  '/content/:collection/:id',
  asyncHandler(async (req, res) => {
    const collection = assertCollection(req.params.collection);
    const item = await updateContentItem(collection, req.params.id, req.body);
    res.json({ item });
  })
);

adminContentRouter.delete(
  '/content/:collection/:id',
  asyncHandler(async (req, res) => {
    const collection = assertCollection(req.params.collection);
    await deleteContentItem(collection, req.params.id);
    res.json({ ok: true });
  })
);

adminContentRouter.patch(
  '/enrollments/:id',
  asyncHandler(async (req, res) => {
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    const enrollment = await updateEnrollmentStatus(req.params.id, status);
    res.json({ enrollment });
  })
);

adminContentRouter.delete(
  '/enrollments/:id',
  asyncHandler(async (req, res) => {
    await deleteEnrollment(req.params.id);
    res.json({ ok: true });
  })
);

adminContentRouter.patch(
  '/event-registrations/:id',
  asyncHandler(async (req, res) => {
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    const registration = await updateEventRegistrationStatus(req.params.id, status);
    res.json({ registration });
  })
);

adminContentRouter.delete(
  '/event-registrations/:id',
  asyncHandler(async (req, res) => {
    await deleteEventRegistration(req.params.id);
    res.json({ ok: true });
  })
);

adminContentRouter.patch(
  '/contact-messages/:id',
  asyncHandler(async (req, res) => {
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    const message = await updateContactMessageStatus(req.params.id, status);
    res.json({ message });
  })
);

adminContentRouter.delete(
  '/contact-messages/:id',
  asyncHandler(async (req, res) => {
    await deleteContactMessage(req.params.id);
    res.json({ ok: true });
  })
);

adminContentRouter.post(
  '/reset-content-data',
  asyncHandler(async (_req, res) => {
    await resetContentData();
    res.json({ ok: true });
  })
);

adminContentRouter.post(
  '/media',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(422).json({ error: 'Choose a media file to upload.' });
      return;
    }
    const id = `photo_${crypto.randomUUID()}`;
    await db.insert(memberPhotos).values({
      id,
      mimeType: req.file.mimetype,
      dataBase64: req.file.buffer.toString('base64'),
    });
    res.status(201).json({ url: `/api/photos/${id}` });
  })
);
