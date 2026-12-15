import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true
    },
    dosage: {
      type: String,
      required: [true, 'Dosage is required']
    },
    dosageUnit: {
      type: String,
      default: 'mg' // mg, ml, pill, tablet, capsule, drops
    },
    frequency: {
      type: String,
      enum: ['once_daily', 'twice_daily', 'thrice_daily', 'four_times_daily', 'as_needed', 'custom'],
      default: 'once_daily'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      default: null
    },
    times: [
      {
        type: String, // format "HH:MM" e.g., "08:00", "14:00", "20:00"
        required: true
      }
    ],
    instructions: {
      type: String,
      default: '' // Before food, After food, With milk, etc.
    },
    stockCount: {
      type: Number,
      default: 30
    },
    lowStockThreshold: {
      type: Number,
      default: 5
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

export const Medicine = mongoose.model('Medicine', medicineSchema);
