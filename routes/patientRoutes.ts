import express from "express";
import { registerPatient, fetchPatientById, fetchAllPatients } from "../controllers/patientController";

const router = express.Router();

router.post("/register", registerPatient);
router.get("/:id", fetchPatientById);
router.get("/", fetchAllPatients);

export default router;
