// The users collection.
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Always a bcrypt hash. `select: false` leaves it out of queries unless asked for.
    password: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, json) {
        json.id = json._id.toString();
        delete json._id;
        delete json.__v;
        delete json.password;
      },
    },
  },
);

/** Mongoose model for a registered user. */
export const User = mongoose.model('User', userSchema);
