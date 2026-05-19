import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import type { Doctor, DoctorInput } from "../app/types/doctor";
import { avatarColorFromId } from "../app/utils/avatarColor";
import { db } from "./firebase";

const COLLECTION = "doctors";

function docToDoctor(id: string, data: DocumentData): Doctor {
  return {
    id,
    name: String(data.name ?? ""),
    speciality: String(data.speciality ?? ""),
    days: Array.isArray(data.days) ? data.days.map(String) : [],
    time: String(data.time ?? ""),
    avatarColor: String(
      data.avatarColor ?? avatarColorFromId(id)
    ),
  };
}

export function subscribeDoctors(
  onData: (doctors: Doctor[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTION), orderBy("name"));

  return onSnapshot(
    q,
    (snapshot) => {
      const doctors = snapshot.docs.map((d) => docToDoctor(d.id, d.data()));
      onData(doctors);
    },
    (error) => onError(error)
  );
}

export async function addDoctor(input: DoctorInput): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), input);
  return ref.id;
}

export async function updateDoctor(
  id: string,
  input: Partial<DoctorInput>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), input);
}

export async function deleteDoctor(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
