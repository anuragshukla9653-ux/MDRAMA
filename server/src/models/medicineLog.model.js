import mongoose from 'mongoose';

const medicineLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine',
      required: true
    },
    scheduledTime: {
      type: Date,
      required: true
    },
    slotTime: {
      type: String,
      default: ''
    },
    takenAt: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ['pending', 'taken', 'missed', 'skipped'],
      default: 'pending'
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

export const MedicineLog = mongoose.model('MedicineLog', medicineLogSchema);
