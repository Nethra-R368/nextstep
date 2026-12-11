import mongoose from 'mongoose';
import { isRealDate, todayString } from '../utils/dates.js';

export const STATUSES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected'];

const dateField = {
  type: String,
  default: '',
  validate: {
    validator: (value) => value === '' || isRealDate(value),
    message: 'Use a real date in the form YYYY-MM-DD',
  },
};

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [80, 'Company must be 80 characters or fewer'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role must be 100 characters or fewer'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: '"{VALUE}" is not a valid status' },
      default: 'saved',
    },
    stipend: {
      type: Number,
      min: [0, 'Pay cannot be negative'],
      default: null,
    },
    link: {
      type: String,
      trim: true,
      default: '',
      validate: {
        // Only http(s), so a saved link can never run a "javascript:" URL when clicked.
        validator: (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
        message: 'Link must start with http:// or https://',
      },
    },
    deadline: dateField,
    lastActivity: { ...dateField, default: () => todayString() },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes must be 1000 characters or fewer'],
    },
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, deadline: 1 });

export const Application = mongoose.model('Application', applicationSchema);
