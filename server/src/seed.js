import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Operator from './models/Operator.js';

const root = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(root, '../.env') });
const { MONGO_URI, OPERATOR_USERNAME, OPERATOR_PASSWORD } = process.env;

if (!MONGO_URI || !OPERATOR_USERNAME || OPERATOR_USERNAME.startsWith('choose_') ||
    !OPERATOR_PASSWORD || OPERATOR_PASSWORD.startsWith('choose_') || OPERATOR_PASSWORD.length < 10) {
  console.error('Set MONGO_URI, OPERATOR_USERNAME and a password of at least 10 characters in server/.env.');
  process.exit(1);
}

try {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 6000 });
  const passwordHash = await bcrypt.hash(OPERATOR_PASSWORD, 12);
  const existing = await Operator.findOne();
  if (existing) {
    existing.username = OPERATOR_USERNAME.trim();
    existing.passwordHash = passwordHash;
    await existing.save();
    await Operator.deleteMany({ _id: { $ne: existing._id } });
  } else {
    await Operator.create({ username: OPERATOR_USERNAME.trim(), passwordHash });
  }
  console.log(`One operator is ready: ${OPERATOR_USERNAME.trim()}`);
} catch (error) {
  console.error('Could not set up operator:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
