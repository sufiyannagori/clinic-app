export interface Doctor {
  id: string;
  name: string;
  speciality: string;
  days: string[];
  time: string;
  avatarColor: string;
}

export type DoctorInput = Omit<Doctor, "id">;
