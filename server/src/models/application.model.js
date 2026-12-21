// The applications collection: one document per job application.
import mongoose from 'mongoose';
import { STATUSES } from '../utils/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'applied' },
    location: { type: String, trim: true, maxlength: 100 },
    jobLink: { type: String, trim: true },
    appliedDate: Date,
    followUpDate: Date,
    notes: { type: String, trim: true, maxlength: 2000 },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, json) {
        json.id = json._id.toString();
        delete json._id;
        delete json.__v;
      },
    },
  },
);

// Both indexes start with `user` because every query is limited to one user. That also
// means a separate index on `user` alone is not needed.
applicationSchema.index({ user: 1, status: 1 }); // filtering and counting by status
applicationSchema.index({ user: 1, createdAt: -1 }); // listing newest or oldest first

/** Mongoose model for a job application. */
export const Application = mongoose.model('Application', applicationSchema);
