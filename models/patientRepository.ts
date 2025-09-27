import { Patient, IPatient } from "./patientModel";
import { client } from "../redisClient";

// Redis key helper
const REDIS_PATIENT_PREFIX = "patient:"; 

export async function createPatient(data: Partial<IPatient>): Promise<IPatient> {

  // mongo db  main store 
  const patient = new Patient(data);
  const saved = await patient.save();

  // redis main store -->  Cache in Redis (stringify since Redis stores strings)
  await client.set(`${REDIS_PATIENT_PREFIX}${saved._id}`, JSON.stringify(saved));

  return saved;
}

export async function getPatientById(id: string): Promise<IPatient | null> {
  // 1. Try Redis
  const cached = await client.get(`${REDIS_PATIENT_PREFIX}${id}`);
  if (cached) {
    console.log("Served from Redis");
    return JSON.parse(cached);
  }

  // 2. Fallback MongoDB
  const patient = await Patient.findById(id);

  if (patient) {
    // Store in Redis for next time
    await client.set(`${REDIS_PATIENT_PREFIX}${id}`, JSON.stringify(patient));
  }

  return patient;
}

export async function getAllPatients(): Promise<IPatient[]> {
  const REDIS_ALL_KEY = `${REDIS_PATIENT_PREFIX}all`;

  // 1. Try Redis
  const cached = await client.get(REDIS_ALL_KEY);
  if (cached) {
    console.log("Served all patients from Redis");
    return JSON.parse(cached);
  }

  // 2. Fallback MongoDB
  const patients = await Patient.find();

  if (patients.length > 0) {
    await client.set(REDIS_ALL_KEY, JSON.stringify(patients));
  }

  return patients;
}
