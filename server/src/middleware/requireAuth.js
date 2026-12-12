import jwt from 'jsonwebtoken';
import Operator from '../models/Operator.js';

export default async function requireAuth(req, res, next) {
  try {
    const token = req.cookies.lms_session;
    if (!token) return res.status(401).json({ message: 'Please sign in.' });
    const { sub } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const operator = await Operator.findById(sub).select('username');
    if (!operator) return res.status(401).json({ message: 'Session is no longer valid.' });
    req.operator = operator;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}
