import path from 'node:path';

/**
 * Legacy local directory for member profile photos uploaded before photos
 * moved into PostgreSQL. New uploads are stored in the `member_photos` table
 * (see `server/routes/photos.ts`) so they survive serverless deployments.
 */
export const uploadsDir = path.resolve(process.cwd(), 'server/uploads');
