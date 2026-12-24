import { Router } from 'express';
import { asyncHandler } from '../lib/http.js';
import {
  createContactMessage,
  createCourseEnrollment,
  createEventRegistration,
  getPublicContent,
  lookupEnrollments,
  lookupEventRegistrations,
} from '../lib/content.js';

export const contentRouter = Router();

/** Full public website content plus aggregate registration counts. */
contentRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await getPublicContent());
  })
);

contentRouter.get(
  '/enrollments/lookup',
  asyncHandler(async (req, res) => {
    const query = typeof req.query.query === 'string' ? req.query.query : '';
    res.json({ enrollments: await lookupEnrollments(query) });
  })
);

contentRouter.get(
  '/event-registrations/lookup',
  asyncHandler(async (req, res) => {
    const query = typeof req.query.query === 'string' ? req.query.query : '';
    res.json({ registrations: await lookupEventRegistrations(query) });
  })
);

contentRouter.post(
  '/enrollments',
  asyncHandler(async (req, res) => {
    const enrollment = await createCourseEnrollment(req.body);
    res.status(201).json({ enrollment });
  })
);

contentRouter.post(
  '/event-registrations',
  asyncHandler(async (req, res) => {
    const registration = await createEventRegistration(req.body);
    res.status(201).json({ registration });
  })
);

contentRouter.post(
  '/contact',
  asyncHandler(async (req, res) => {
    const message = await createContactMessage(req.body);
    res.status(201).json({ message });
  })
);
