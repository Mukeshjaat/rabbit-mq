import { Patient, IPatient } from "./patientModel";
import { redisClient } from "../redisClient"; // ✅ use redisClient
import { publishUpdate } from "../webSocket/wsServer";
//rabbit mq
import { getChannel } from "../rabbitmqClient";

// Redis key helper
const REDIS_PATIENT_PREFIX = "patient:";

// helper --> publish to rabbitMQ queue
async function publishToQueue(event: string, payload: any) {
  const channel = getChannel();
  if (!channel) {
    console.log("Rabbit mq channel not ready now. skipping publish");
    return;
  }

  await channel.assertQueue("Patient_events");
  channel.sendToQueue("Patient_events", Buffer.from(JSON.stringify({ event, payload })));
}
// end rabbitMQ

export async function createPatient(data: Partial<IPatient>): Promise<IPatient> {
  // mongo db main store
  const patient = new Patient(data);
  const saved = await patient.save();

  // redis main store --> Cache in Redis
  await redisClient.set(`${REDIS_PATIENT_PREFIX}${saved._id}`, JSON.stringify(saved));

  // notify via WebSocket/Redis
  await publishUpdate({ event: "patient_created", patient: saved });

  // rabbit MQ
  await publishUpdate({ event: "Patient_created", patient: saved });
  await publishToQueue("patient_crated", saved);

  return saved;
}

export async function getPatientById(id: string): Promise<IPatient | null> {
  const cached = await redisClient.get(`${REDIS_PATIENT_PREFIX}${id}`);
  if (cached) {
    console.log("Served from Redis");
    return JSON.parse(cached);
  }

  const patient = await Patient.findById(id);
  if (patient) {
    await redisClient.set(`${REDIS_PATIENT_PREFIX}${id}`, JSON.stringify(patient));
  }

  return patient;
}

export async function getAllPatients(): Promise<IPatient[]> {
  const REDIS_ALL_KEY = `${REDIS_PATIENT_PREFIX}all`;

  const cached = await redisClient.get(REDIS_ALL_KEY);
  if (cached) {
    console.log("Served all patients from Redis");
    return JSON.parse(cached);
  }

  const patients = await Patient.find();
  if (patients.length > 0) {
    await redisClient.set(REDIS_ALL_KEY, JSON.stringify(patients));
  }

  return patients;
}

export async function updatePatient(id: string, data: Partial<IPatient>): Promise<IPatient | null> {
  // Update patient in MongoDB
  const updatedPatient = await Patient.findByIdAndUpdate(id, data, { new: true });
  if (!updatedPatient) {
    return null;
  }

  // Update cache in Redis
  await redisClient.set(`${REDIS_PATIENT_PREFIX}${id}`, JSON.stringify(updatedPatient));

  // Optionally update the all patients cache
  const patients = await Patient.find();
  await redisClient.set(`${REDIS_PATIENT_PREFIX}all`, JSON.stringify(patients));

  // Notify via WebSocket/Redis
  await publishUpdate({ event: "patient_updated", patient: updatedPatient });

  //rabbitMQ
  await publishUpdate({ event: "patient_upload", patient: updatePatient });
  await publishToQueue("patient_updated", updatePatient);

  return updatedPatient;
}

export async function deletePatient(id: string): Promise<IPatient | null> {
  // Delete patient from MongoDB
  const deletedPatient = await Patient.findByIdAndDelete(id);
  if (!deletedPatient) {
    return null;
  }

  // Remove patient from Redis cache
  await redisClient.del(`${REDIS_PATIENT_PREFIX}${id}`);

  // Optionally update the all patients cache
  const patients = await Patient.find();
  await redisClient.set(`${REDIS_PATIENT_PREFIX}all`, JSON.stringify(patients));

  // Notify via WebSocket/Redis
  await publishUpdate({ event: "patient_deleted", patient: deletedPatient });

  // RabbitMQ
  await publishUpdate({ event: "patient_deleted", patients: deletedPatient });
  await publishToQueue("patient_deleted", deletedPatient);

  return deletedPatient;
}
