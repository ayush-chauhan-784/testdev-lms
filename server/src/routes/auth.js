import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Operator from '../models/Operator.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();
const limitLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again in 15 minutes.' },
});

router.post('/login', limitLogin, async (req, res, next) => {
  try {
    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');
    if (!username || !password) return res.status(400).json({ message: 'Enter username and password.' });

    const operator = await Operator.findOne({ username });
    const valid = operator && await bcrypt.compare(password, operator.passwordHash);
    if (!valid) return res.status(401).json({ message: 'Incorrect username or password.' });

    const token = jwt.sign({ sub: String(operator._id) }, process.env.JWT_SECRET, { expiresIn: '7d', algorithm: 'HS256' });
    res.cookie('lms_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    res.json({ operator: { username: operator.username } });
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, (req, res) => res.json({ operator: { username: req.operator.username } }));
router.post('/logout', (_req, res) => {
  res.clearCookie('lms_session', { path: '/', sameSite: 'strict', secure: process.env.NODE_ENV === 'production' });
  res.json({ message: 'Signed out.' });
});

export default router;
