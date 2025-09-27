import { Request, Response } from "express";
import { createPatient, getPatientById, getAllPatients } from "../models/patientRepository";
import { IPatient } from "../models/patientModel";

export async function registerPatient(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, phone, uhid, symptoms } = req.body;

    if (!name || !email || !phone || !uhid) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const patient: IPatient = await createPatient({ name, email, phone, uhid, symptoms });
    res.status(201).json({ success: true, patient });
  } catch (err: any) {
    console.error("Error in registerPatient:", err.message);
    res.status(500).json({ error: "Failed to register patient", details: err.message });
  }
}


export async function fetchPatientById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const patient = await getPatientById(id);

    if (patient) {
      res.json(patient);
    } else {
      res.status(404).json({ error: "Patient not found" });
    }
  } catch (err) {
    res.status(500).json({ error: "Error fetching patient" });
  }
}

export async function fetchAllPatients(req: Request, res: Response): Promise<void> {
  try {
    const patients = await getAllPatients();
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: "Error fetching patients" });
  }
}
