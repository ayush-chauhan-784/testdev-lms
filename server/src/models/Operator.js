import mongoose from 'mongoose';

const operatorSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
});

export default mongoose.model('Operator', operatorSchema);
