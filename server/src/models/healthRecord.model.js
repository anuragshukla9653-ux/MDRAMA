import mongoose from 'mongoose';

const healthRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    bloodPressure: {
      systolic: { type: Number, default: null },
      diastolic: { type: Number, default: null }
    },
    bloodSugar: {
      value: { type: Number, default: null }, // mg/dL
      context: { type: String, enum: ['fasting', 'post_meal', 'random'], default: 'random' }
    },
    heartRate: {
      type: Number, // bpm
      default: null
    },
    temperature: {
      type: Number, // °F or °C
      default: null
    },
    weight: {
      type: Number, // kg
      default: null
    },
    oxygenLevel: {
      type: Number, // SpO2 percentage
      default: null
    },
    notes: {
      type: String,
      default: ''
    },
    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export const HealthRecord = mongoose.model('HealthRecord', healthRecordSchema);
