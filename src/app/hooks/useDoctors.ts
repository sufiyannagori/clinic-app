import { useCallback, useEffect, useState } from "react";
import type { Doctor, DoctorInput } from "../types/doctor";
import {
  addDoctor as addDoctorToDb,
  deleteDoctor as deleteDoctorFromDb,
  subscribeDoctors,
  updateDoctor as updateDoctorInDb,
} from "../../lib/doctorsService";
import { randomAvatarColor } from "../utils/avatarColor";

export function useDoctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeDoctors(
      (next) => {
        setDoctors(next);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const addDoctor = useCallback(async (input: Omit<DoctorInput, "avatarColor">) => {
    setSaving(true);
    setError(null);
    try {
      await addDoctorToDb({
        ...input,
        avatarColor: randomAvatarColor(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add doctor";
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const updateDoctor = useCallback(
    async (id: string, input: Partial<DoctorInput>) => {
      setSaving(true);
      setError(null);
      try {
        await updateDoctorInDb(id, input);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to update doctor";
        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const deleteDoctor = useCallback(async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      await deleteDoctorFromDb(id);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete doctor";
      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    doctors,
    loading,
    error,
    saving,
    addDoctor,
    updateDoctor,
    deleteDoctor,
  };
}
