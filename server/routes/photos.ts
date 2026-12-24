import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { memberPhotos } from '../db/schema.js';
import { asyncHandler } from '../lib/http.js';

export const photosRouter = Router();

const PHOTO_ID_PATTERN = /^photo_[0-9a-f-]{36}$/;

/**
 * Serves a member profile photo stored in the database. Photos are public
 * (the same URLs were served from `/uploads/` before) and immutable, so they
 * can be cached aggressively by the browser and CDN.
 */
photosRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    if (!PHOTO_ID_PATTERN.test(id)) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    const [photo] = await db
      .select()
      .from(memberPhotos)
      .where(eq(memberPhotos.id, id))
      .limit(1);
    if (!photo) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    const buffer = Buffer.from(photo.dataBase64, 'base64');
    res.setHeader('Content-Type', photo.mimeType);
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.end(buffer);
  })
);
