import doctorProfileImg from "../../imports/doctorprofile.png";
import type { Doctor } from "../types/doctor";
import { avatarColorFromId } from "../utils/avatarColor";

interface DoctorAvatarProps {
  doctor: Doctor;
  className?: string;
  iconClassName?: string;
}

export function DoctorAvatar({
  doctor,
  className = "",
  iconClassName = "w-[58%] h-[58%] object-contain",
}: DoctorAvatarProps) {
  const backgroundColor =
    doctor.avatarColor || avatarColorFromId(doctor.id);

  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor }}
      aria-hidden
    >
      <img
        src={doctorProfileImg}
        alt={doctor.name}
        className={iconClassName}
      />
    </div>
  );
}
