import mongoose from 'mongoose';
import { STATUSES, SOURCES } from '../utils/constants.js';

const historySchema = new mongoose.Schema({
  type: { type: String, required: true },
  message: { type: String, required: true },
  method: { type: String, default: '' },
  at: { type: Date, default: Date.now },
});

const followUpSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  note: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'completed', 'cancelled', 'rescheduled'], default: 'pending' },
  closedAt: Date,
});

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  mobileNormalized: { type: String, required: true, unique: true },
  email: { type: String, default: '' },
  course: { type: String, required: true, trim: true },
  source: { type: String, enum: SOURCES, default: 'website' },
  status: { type: String, enum: STATUSES, default: 'new' },
  remarks: { type: String, default: '' },
  followUps: [followUpSchema],
  history: [historySchema],
}, { timestamps: true });

export default mongoose.model('Lead', leadSchema);
