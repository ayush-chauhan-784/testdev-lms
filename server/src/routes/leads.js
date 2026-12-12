import { Router } from 'express';
import mongoose from 'mongoose';
import Lead from '../models/Lead.js';
import { clean, validateFollowUp, validateInteraction, validateLead } from '../utils/leadValidation.js';

const router = Router();
const run = (handler) => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
const findLead = async (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid lead ID.' });
    return null;
  }
  const lead = await Lead.findById(id);
  if (!lead) res.status(404).json({ message: 'Lead not found.' });
  return lead;
};

router.get('/', run(async (_req, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).lean();
  res.json({ leads });
}));

router.post('/', run(async (req, res) => {
  const { value, error } = validateLead(req.body);
  if (error) return res.status(400).json({ message: error });
  if (await Lead.exists({ mobileNormalized: value.mobileNormalized })) {
    return res.status(409).json({ message: 'A lead with this mobile number already exists.' });
  }
  const lead = await Lead.create({
    ...value,
    history: [{ type: 'created', message: `Lead added${value.remarks ? ` · ${value.remarks}` : ''}` }],
  });
  res.status(201).json({ lead });
}));

router.put('/:id', run(async (req, res) => {
  const lead = await findLead(req.params.id, res);
  if (!lead) return;
  const { value, error } = validateLead(req.body);
  if (error) return res.status(400).json({ message: error });
  if (value.mobileNormalized !== lead.mobileNormalized && await Lead.exists({ mobileNormalized: value.mobileNormalized })) {
    return res.status(409).json({ message: 'A lead with this mobile number already exists.' });
  }
  const fields = ['name', 'mobile', 'email', 'course', 'source', 'status', 'remarks'];
  const changed = fields.filter((field) => value[field] !== lead[field]);
  if (!changed.length) return res.json({ lead });
  if (value.status !== lead.status) {
    lead.history.unshift({ type: 'status', message: `Status changed: ${lead.status} → ${value.status}` });
  }
  const details = changed.filter((field) => field !== 'status');
  if (details.length) {
    lead.history.unshift({ type: 'updated', message: `Updated ${details.join(', ')}${value.remarks !== lead.remarks && value.remarks ? ` · ${value.remarks}` : ''}` });
  }
  Object.assign(lead, value);
  await lead.save();
  res.json({ lead });
}));

router.delete('/:id', run(async (req, res) => {
  const lead = await findLead(req.params.id, res);
  if (!lead) return;
  await lead.deleteOne();
  res.json({ message: 'Lead deleted.' });
}));

router.post('/:id/interactions', run(async (req, res) => {
  const lead = await findLead(req.params.id, res);
  if (!lead) return;
  const { value, error } = validateInteraction(req.body);
  if (error) return res.status(400).json({ message: error });
  lead.history.unshift({ type: 'interaction', method: value.method, message: value.message });
  if (value.status && value.status !== lead.status) {
    lead.history.unshift({ type: 'status', message: `Status changed: ${lead.status} → ${value.status}` });
    lead.status = value.status;
  }
  await lead.save();
  res.json({ lead });
}));

router.post('/:id/followups', run(async (req, res) => {
  const lead = await findLead(req.params.id, res);
  if (!lead) return;
  const { value, error } = validateFollowUp(req.body);
  if (error) return res.status(400).json({ message: error });
  const existing = lead.followUps.find((item) => item.status === 'pending');
  if (existing) {
    existing.status = 'rescheduled';
    existing.closedAt = new Date();
    lead.history.unshift({ type: 'followup', message: `Previous follow-up rescheduled from ${existing.date.toISOString()}` });
  }
  lead.followUps.unshift({ date: value.date, note: value.note });
  lead.history.unshift({ type: 'followup', message: `Follow-up scheduled for ${value.date.toISOString()}${value.note ? ` · ${value.note}` : ''}` });
  await lead.save();
  res.status(201).json({ lead });
}));

router.patch('/:id/followups/:followupId', run(async (req, res) => {
  const lead = await findLead(req.params.id, res);
  if (!lead) return;
  const followUp = mongoose.isValidObjectId(req.params.followupId) && lead.followUps.id(req.params.followupId);
  if (!followUp) return res.status(404).json({ message: 'Follow-up not found.' });
  const status = clean(req.body?.status).toLowerCase();
  const note = clean(req.body?.note);
  if (!['completed', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid follow-up action.' });
  if (followUp.status !== 'pending') return res.status(409).json({ message: 'This follow-up is already closed.' });
  if (note.length > 500) return res.status(400).json({ message: 'Note must be under 500 characters.' });
  followUp.status = status;
  followUp.closedAt = new Date();
  lead.history.unshift({ type: 'followup', message: `Follow-up ${status}${note ? ` · ${note}` : ''}` });
  await lead.save();
  res.json({ lead });
}));

export default router;
