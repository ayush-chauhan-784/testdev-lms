import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Lead from './models/Lead.js';
import { validateLead } from './utils/leadValidation.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(directory, '../.env') });

const demoLeads = JSON.parse(
  readFileSync(path.join(directory, 'data/demoLeads.json'), 'utf8'),
);

const DAY = 24 * 60 * 60 * 1000;

function createDemoLead(item, now) {
  const email = `${item.name.toLowerCase().replace(/\s+/g, '.')}@example.com`;
  const { value, error } = validateLead({ ...item, email });

  if (error) throw new Error(`${item.name}: ${error}`);

  const createdAt = new Date(now.getTime() - item.daysAgo * DAY - 30 * 60 * 1000);
  const elapsed = now.getTime() - createdAt.getTime();
  const history = [{
    type: 'created',
    message: `Lead added · ${item.remarks}`,
    at: createdAt,
  }];

  if (item.contact) {
    history.push({
      type: 'interaction',
      method: item.contact.method,
      message: item.contact.note,
      at: new Date(createdAt.getTime() + elapsed * 0.45),
    });
  }

  if (item.status !== 'new') {
    history.push({
      type: 'status',
      message: `Status changed: new → ${item.status}`,
      at: new Date(createdAt.getTime() + elapsed * 0.7),
    });
  }

  const followUps = (item.followUps || []).map((followUp) => {
    const date = new Date(now);
    date.setDate(date.getDate() + followUp.daysFromNow);
    date.setHours(11, 0, 0, 0);

    history.push({
      type: 'followup',
      message: `Follow-up scheduled for ${date.toISOString()} · ${followUp.note}`,
      at: new Date(createdAt.getTime() + elapsed * 0.2),
    });

    const result = { date, note: followUp.note, status: followUp.status };

    if (followUp.status !== 'pending') {
      result.closedAt = new Date(now.getTime() - 2 * DAY);
      history.push({
        type: 'followup',
        message: `Follow-up ${followUp.status} · ${followUp.note}`,
        at: result.closedAt,
      });
    }

    return result;
  });

  history.sort((a, b) => b.at.getTime() - a.at.getTime());

  return { ...value, createdAt, followUps, history };
}

async function seedDemo() {
  if (!process.env.MONGO_URI) {
    throw new Error('Set MONGO_URI in server/.env first.');
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 6000,
  });

  let added = 0;
  let skipped = 0;
  const now = new Date();

  for (const item of demoLeads) {
    const lead = createDemoLead(item, now);

    if (await Lead.exists({ mobileNormalized: lead.mobileNormalized })) {
      skipped += 1;
      continue;
    }

    await Lead.create(lead);
    added += 1;
  }

  console.log(`Demo leads: ${added} added, ${skipped} already existed.`);
  console.log('Your operator account and existing leads were not changed.');
}

try {
  await seedDemo();
} catch (error) {
  console.error('Demo data import failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
