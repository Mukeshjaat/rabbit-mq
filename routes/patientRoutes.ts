import express from "express";
import { registerPatient, fetchPatientById, fetchAllPatients, updatePatientController, deletePatientController } from "../controllers/patientController";
import { deletePatient } from "../models/patientRepository";

const router = express.Router();

router.post("/register", registerPatient);
router.get("/:id", fetchPatientById);
router.get("/", fetchAllPatients);
router.put("/:id", updatePatientController); 
router.delete("/:id", deletePatientController);

export default router;
