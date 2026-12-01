import mongoose, { Document, Model, Schema } from 'mongoose';

export type DoctorStatus =
  | 'Available Now'
  | 'In Consultation'
  | 'On Rounds'
  | 'Off Duty';

export interface IDoctor extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  hospitalAddress?: string;
  phone: string;
  email: string;
  consultationHours?: string;
  licenseNumber?: string;
  verified: boolean;
  status: DoctorStatus;
  bio?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const doctorSchema = new Schema<IDoctor>(
  {
    name: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
      minlength: [2, 'Doctor name must be at least 2 characters'],
      maxlength: [120, 'Doctor name must be at most 120 characters'],
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      minlength: [2, 'Specialization must be at least 2 characters'],
      maxlength: [120, 'Specialization must be at most 120 characters'],
    },
    hospital: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      minlength: [2, 'Hospital name must be at least 2 characters'],
      maxlength: [150, 'Hospital name must be at most 150 characters'],
    },
    hospitalAddress: {
      type: String,
      trim: true,
      maxlength: [250, 'Hospital address must be at most 250 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      minlength: [6, 'Phone number must be at least 6 characters'],
      maxlength: [30, 'Phone number must be at most 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    consultationHours: {
      type: String,
      trim: true,
      default: 'Mon – Fri · 09:00 AM – 05:00 PM',
    },
    licenseNumber: {
      type: String,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Available Now', 'In Consultation', 'On Rounds', 'Off Duty'],
      default: 'Available Now',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio must be at most 1000 characters'],
    },
    tags: {
      type: [String],
      default: [],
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

doctorSchema.index({ name: 1 });
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ hospital: 1 });
doctorSchema.index({ createdAt: -1 });
doctorSchema.index({ name: 1, specialization: 1, hospital: 1 });

export const Doctor: Model<IDoctor> =
  mongoose.models.Doctor || mongoose.model<IDoctor>('Doctor', doctorSchema);
