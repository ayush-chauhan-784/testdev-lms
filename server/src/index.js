import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import authRoutes from './routes/auth.js';
import leadRoutes from './routes/leads.js';
import requireAuth from './middleware/requireAuth.js';

const root = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(root, '../.env') });

const app = express();
app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());
app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use('/api/auth', authRoutes);
app.use('/api/leads', requireAuth, leadRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));

const dist = path.resolve(root, '../../client/dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((error, _req, res, _next) => {
  if (error.code === 11000) return res.status(409).json({ message: 'A lead with this mobile number already exists.' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid record ID.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ message: 'Invalid JSON data.' });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace_this')) {
  console.error('Set a unique JWT_SECRET (at least 32 characters) in server/.env.');
  process.exit(1);
}
if (!process.env.MONGO_URI) {
  console.error('Set MONGO_URI in server/.env.');
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 6000 });
  app.listen(process.env.PORT || 4000, () => console.log(`LMS running on http://localhost:${process.env.PORT || 4000}`));
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
