import { Request, Response } from "express";
import { createPatient, getPatientById, getAllPatients, updatePatient, deletePatient } from "../models/patientRepository";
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

export async function updatePatientController(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body;

    const patient = await updatePatient(id, data);

    if (patient) {
      res.json({ success: true, patient });
    } else {
      res.status(404).json({ error: "Patient not found" });
    }
  } catch (err: any) {
    console.error("Error in updatePatient:", err.message);
    res.status(500).json({ error: "Failed to update patient", details: err.message });
  }
}

export async function deletePatientController(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const deleted = await deletePatient(id);

    if (deleted) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Patient not found" });
    }
  } catch (err: any) {
    console.error("Error in deletePatient:", err.message);
    res.status(500).json({ error: "Failed to delete patient", details: err.message });
  }
}
