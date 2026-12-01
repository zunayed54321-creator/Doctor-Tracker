import mongoose, { Document, Model, Schema } from 'mongoose';

export type PatientConditionStatus =
  | 'Stable'
  | 'Under Observation'
  | 'Recovering'
  | 'Critical'
  | 'Discharged';

export interface IPatient extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  name: string;
  doctorId: mongoose.Types.ObjectId | null;
  condition: string;
  contact: string;
  status: PatientConditionStatus;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  email?: string;
  visitDate?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<IPatient>(
  {
    name: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      minlength: [2, 'Patient name must be at least 2 characters'],
      maxlength: [120, 'Patient name must be at most 120 characters'],
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'Doctor',
      required: false,
      default: null,
    },
    condition: {
      type: String,
      required: [true, 'Medical condition is required'],
      trim: true,
      minlength: [2, 'Condition must be at least 2 characters'],
      maxlength: [150, 'Condition must be at most 150 characters'],
    },
    contact: {
      type: String,
      required: [true, 'Patient contact is required'],
      trim: true,
      minlength: [4, 'Contact must be at least 4 characters'],
      maxlength: [120, 'Contact must be at most 120 characters'],
    },
    status: {
      type: String,
      enum: ['Stable', 'Under Observation', 'Recovering', 'Critical', 'Discharged'],
      default: 'Under Observation',
    },
    age: {
      type: Number,
      min: [0, 'Age cannot be negative'],
      max: [130, 'Age must be realistic'],
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    visitDate: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes must be at most 1000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

patientSchema.index({ doctorId: 1 });
patientSchema.index({ condition: 1 });
patientSchema.index({ status: 1 });
patientSchema.index({ createdAt: -1 });
patientSchema.index({ doctorId: 1, createdAt: -1 });

export const Patient: Model<IPatient> =
  mongoose.models.Patient || mongoose.model<IPatient>('Patient', patientSchema);
