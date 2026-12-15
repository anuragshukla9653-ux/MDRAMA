import mongoose from 'mongoose';

const caregiverSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    caregiverEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    caregiverName: {
      type: String,
      required: true
    },
    relationship: {
      type: String,
      default: 'Family Member'
    },
    permissions: {
      canViewMedicines: { type: Boolean, default: true },
      canViewHealthRecords: { type: Boolean, default: true },
      receiveMissedDoseAlerts: { type: Boolean, default: true }
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'accepted'
    }
  },
  {
    timestamps: true
  }
);

export const Caregiver = mongoose.model('Caregiver', caregiverSchema);
