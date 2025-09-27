import mongoose, { Document, Schema } from "mongoose";

export interface IPatient extends Document {
  name: string;
  email: string;
  phone: string;
  uhid: string;
  symptoms: {
    fever?: boolean;
    cough?: boolean;
    bp?: string;
  };
}

const patientSchema = new Schema<IPatient>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  uhid: { type: String, required: true, unique: true },
  symptoms: {
    fever: { type: Boolean, default: false },
    cough: { type: Boolean, default: false },
    bp: { type: String }
  }
}, { timestamps: true });

export const Patient = mongoose.model<IPatient>("Patient", patientSchema);
