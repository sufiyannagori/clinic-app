import { useState, useEffect, type FormEvent, type KeyboardEvent } from "react";
import { Pencil, Sun, Moon, MapPin, Clock, Trash2, Edit2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DoctorAvatar } from "./components/DoctorAvatar";
import { useDoctors } from "./hooks/useDoctors";
import { useNow } from "./hooks/useNow";
import type { Doctor } from "./types/doctor";
import { getDoctorAvailability } from "./utils/availability";
import { formatScheduleRange, parseScheduleRange } from "./utils/time";
import logoImg from "../imports/logo.png";

type ViewState = "patient" | "admin-pin" | "admin-dashboard";
type Lang = "EN" | "HI";

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN ?? "";

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [lang, setLang] = useState<Lang>("EN");
  const [view, setView] = useState<ViewState>("patient");
  const {
    doctors,
    loading,
    error,
    saving,
    addDoctor,
    updateDoctor,
    deleteDoctor,
  } = useDoctors();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-['Plus_Jakarta_Sans',sans-serif] transition-colors duration-200">
      <Navbar
        isDark={isDark}
        setIsDark={setIsDark}
        lang={lang}
        setLang={setLang}
        setView={setView}
      />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl pb-32 min-h-[calc(100vh-140px)]">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            role="alert"
          >
            {error}
          </motion.div>
        )}
        <AnimatePresence mode="wait">
          {view === "patient" && (
            <PatientDashboard
              key="patient"
              doctors={doctors}
              loading={loading}
              lang={lang}
            />
          )}
          {view === "admin-pin" && (
            <AdminPin key="admin-pin" setView={setView} lang={lang} />
          )}
          {view === "admin-dashboard" && (
            <AdminDashboard
              key="admin-dashboard"
              setView={setView}
              doctors={doctors}
              loading={loading}
              saving={saving}
              lang={lang}
              onAddDoctor={addDoctor}
              onUpdateDoctor={updateDoctor}
              onDeleteDoctor={deleteDoctor}
            />
          )}
        </AnimatePresence>
      </main>

      <Footer lang={lang} />

      {view === "patient" && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setView("admin-pin")}
          className="fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all z-50"
          aria-label="Admin Access"
        >
          <Pencil size={24} />
        </motion.button>
      )}
    </div>
  );
}

interface NavbarProps {
  isDark: boolean;
  setIsDark: (value: boolean) => void;
  lang: Lang;
  setLang: (value: Lang) => void;
  setView: (view: ViewState) => void;
}

// ---------------- Navbar ----------------
function Navbar({ isDark, setIsDark, lang, setLang, setView }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => setView("patient")}
        >
          <img src={logoImg} alt="Logo" className="w-8 h-8 object-contain" />
          <span className="text-2xl font-bold text-teal-700 dark:text-teal-500">
            {lang === "EN" ? "Janta Clinic" : "जनता क्लिनिक"}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Toggle */}
          <div className="flex bg-gray-200 dark:bg-gray-800 rounded-full p-1">
            <button
              onClick={() => setLang("EN")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                lang === "EN" ? "bg-white dark:bg-gray-700 shadow text-indigo-600 dark:text-indigo-400" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("HI")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                lang === "HI" ? "bg-white dark:bg-gray-700 shadow text-indigo-600 dark:text-indigo-400" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              HI
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

// ---------------- Footer ----------------
function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="w-full py-4 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 mt-auto transition-colors">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
            <img src={logoImg} alt="Logo" className="w-6 h-6 object-contain" />
            <h3 className="text-2xl font-bold text-teal-700 dark:text-teal-500">
              {lang === "EN" ? "Janta Clinic" : "जनता क्लिनिक"}
            </h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1 mt-1 ">
            <MapPin size={14} className="hidden md:block" /> 
            {lang === "EN" ? "Opposite to Bank Of Baroda, Basni Belima, Nagaur, Rajasthan" : "बैंक ऑफ बड़ौदा के सामने, बासनी बेलीमा, नागौर, राजस्थान"}
          </p>
        </div>
        <div className="text-sm text-gray-400 dark:text-gray-500">
          Created by Sufiyan Nagori
        </div>
      </div>
    </footer>
  );
}

function LoadingState({ lang }: { lang: Lang }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-24 text-gray-500 dark:text-gray-400"
    >
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-indigo-600" />
      <p>{lang === "EN" ? "Loading doctors…" : "डॉक्टर लोड हो रहे हैं…"}</p>
    </motion.div>
  );
}

// ---------------- Patient Dashboard ----------------
function PatientDashboard({
  doctors,
  loading,
  lang,
}: {
  doctors: Doctor[];
  loading: boolean;
  lang: Lang;
}) {
  const now = useNow();

  if (loading) {
    return <LoadingState lang={lang} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      <div className="text-center md:text-left pt-4 pb-2">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
          {lang === "EN" ? "Find Your Doctor's Schedule" : "अपने डॉक्टर का समय जांचें"}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          {lang === "EN" ? "Real-time availability of our medical specialists." : "हमारे चिकित्सा विशेषज्ञों की वास्तविक समय उपलब्धता।"}
        </p>
      </div>

      {doctors.length === 0 ? (
        <motion.div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center dark:border-gray-800">
          <p className="text-gray-500 dark:text-gray-400">
            {lang === "EN"
              ? "No doctors scheduled yet. Check back soon."
              : "अभी कोई डॉक्टर निर्धारित नहीं है।"}
          </p>
        </motion.div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doc, idx) => {
          const status = getDoctorAvailability(doc, now);
          return (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4 mb-4">
              <DoctorAvatar
                doctor={doc}
                className="w-16 h-16 rounded-full shrink-0"
              />
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                  {doc.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {doc.speciality}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-700">
              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-2">
                  {lang === "EN" ? "Availability Days" : "उपलब्धता के दिन"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {doc.days.map((day) => (
                    <span key={day} className="px-2.5 py-1 text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-md">
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold mb-2">
                  {lang === "EN" ? "Timing" : "समय"}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Clock size={16} className="text-indigo-500" />
                  {doc.time}
                </div>
              </div>

              <div className="pt-2">
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${status === "available" ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <span className={`text-xs font-medium ${status === "available" ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                    {status === "available" 
                      ? (lang === "EN" ? "Available Today" : "आज उपलब्ध") 
                      : (lang === "EN" ? "Unavailable" : "अनुपलब्ध")}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
          );
        })}
      </div>
      )}
    </motion.div>
  );
}

// ---------------- Admin PIN Modal ----------------
function AdminPin({ setView, lang }: { setView: (v: ViewState) => void; lang: Lang }) {
  const [pin, setPin] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);

  const handleInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError(false);

    if (value && index < 3) {
      document.getElementById(`pin-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      document.getElementById(`pin-${index - 1}`)?.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.join("") === ADMIN_PIN) {
      setView("admin-dashboard");
    } else {
      setError(true);
      setPin(["", "", "", ""]);
      document.getElementById("pin-0")?.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl p-8 shadow-2xl border border-gray-100 dark:border-gray-800"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Pencil className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {lang === "EN" ? "Admin Access Only" : "केवल व्यवस्थापक"}
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            {lang === "EN" ? "Enter the 4-digit PIN to manage doctors." : "डॉक्टरों को प्रबंधित करने के लिए 4 अंकों का पिन दर्ज करें।"}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex justify-center gap-3 mb-8">
            {pin.map((digit, i) => (
              <input
                key={i}
                id={`pin-${i}`}
                type="text"
                maxLength={1}
                inputMode="numeric"
                value={digit}
                onChange={(e) => handleInput(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`w-14 h-16 text-center text-2xl font-bold rounded-xl border-2 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white outline-none transition-all ${
                  error ? "border-red-500" : "border-gray-200 dark:border-gray-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20"
                }`}
              />
            ))}
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center -mt-4 mb-4 font-medium">
              {lang === "EN" ? "Incorrect PIN. Try again." : "गलत पिन। पुनः प्रयास करें।"}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setView("patient")}
              className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl transition-colors"
            >
              {lang === "EN" ? "Cancel" : "रद्द करें"}
            </button>
            <button
              type="submit"
              disabled={pin.join("").length !== 4}
              className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white font-semibold rounded-xl transition-all"
            >
              {lang === "EN" ? "Verify" : "सत्यापित करें"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ---------------- Admin Dashboard Form ----------------
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface AdminDashboardProps {
  setView: (view: ViewState) => void;
  doctors: Doctor[];
  loading: boolean;
  saving: boolean;
  lang: Lang;
  onAddDoctor: (input: {
    name: string;
    speciality: string;
    days: string[];
    time: string;
  }) => Promise<void>;
  onUpdateDoctor: (
    id: string,
    input: Partial<{
      name: string;
      speciality: string;
      days: string[];
      time: string;
    }>
  ) => Promise<void>;
  onDeleteDoctor: (id: string) => Promise<void>;
}

function AdminDashboard({
  setView,
  doctors,
  loading,
  saving,
  lang,
  onAddDoctor,
  onUpdateDoctor,
  onDeleteDoctor,
}: AdminDashboardProps) {
  const [name, setName] = useState("");
  const [speciality, setSpeciality] = useState("");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [timeFrom, setTimeFrom] = useState("09:00");
  const [timeTo, setTimeTo] = useState("17:00");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const toggleDay = (day: string) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleEdit = (doc: Doctor) => {
    setEditingId(doc.id);
    setName(doc.name);
    setSpeciality(doc.speciality);
    setSelectedDays(doc.days);
    
    const range = parseScheduleRange(doc.time);
    if (range) {
      setTimeFrom(range.from);
      setTimeTo(range.to);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteDoctor(id);
      if (editingId === id) resetForm();
    } catch {
      setFormError(
        lang === "EN" ? "Could not delete doctor." : "डॉक्टर हटाया नहीं जा सका।"
      );
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSpeciality("");
    setSelectedDays([]);
    setTimeFrom("09:00");
    setTimeTo("17:00");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !speciality || selectedDays.length === 0) return;

    const scheduleTime = formatScheduleRange(timeFrom, timeTo);
    setFormError(null);

    try {
      if (editingId) {
        await onUpdateDoctor(editingId, {
          name,
          speciality,
          days: selectedDays,
          time: scheduleTime,
        });
      } else {
        await onAddDoctor({
          name,
          speciality,
          days: selectedDays,
          time: scheduleTime,
        });
      }
      resetForm();
    } catch {
      setFormError(
        lang === "EN"
          ? "Could not save doctor. Please try again."
          : "डॉक्टर सहेजा नहीं जा सका।"
      );
    }
  };

  if (loading) {
    return <LoadingState lang={lang} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button onClick={() => setView("patient")} className="hover:text-indigo-600 transition-colors">
          {lang === "EN" ? "Home" : "होम"}
        </button>
        <span>/</span>
        <span className="text-gray-900 dark:text-white font-medium">
          {lang === "EN" ? "Admin Workspace" : "व्यवस्थापक कार्यक्षेत्र"}
        </span>
      </div>

      <div className="flex items-center justify-between pb-6 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {lang === "EN" ? "Admin Workspace" : "व्यवस्थापक कार्यक्षेत्र"}
          </h1>
          <p className="text-sm text-gray-500">
            {lang === "EN" ? "Manage doctor schedules and records." : "डॉक्टरों के कार्यक्रम और रिकॉर्ड प्रबंधित करें।"}
          </p>
        </div>
        <button
          onClick={() => setView("patient")}
          className="text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
        >
          {lang === "EN" ? "Exit Admin" : "व्यवस्थापक से बाहर निकलें"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Form Section */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800 shadow-sm sticky top-24">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {editingId 
                ? (lang === "EN" ? "Edit Doctor" : "डॉक्टर संपादित करें")
                : (lang === "EN" ? "Add New Doctor" : "नया डॉक्टर जोड़ें")}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-sm text-indigo-600 hover:underline">
                {lang === "EN" ? "Cancel Edit" : "संपादन रद्द करें"}
              </button>
            )}
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <p className="text-sm font-medium text-red-600 dark:text-red-400" role="alert">
                {formError}
              </p>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {lang === "EN" ? "Doctor's Name" : "डॉक्टर का नाम"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === "EN" ? "e.g. Dr. John Doe" : "उदा. डॉ. रमेश सिंह"}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {lang === "EN" ? "Speciality" : "विशेषता"}
              </label>
              <input
                type="text"
                value={speciality}
                onChange={(e) => setSpeciality(e.target.value)}
                placeholder={lang === "EN" ? "e.g. Cardiologist" : "उदा. हृदय रोग विशेषज्ञ"}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {lang === "EN" ? "Availability Time" : "उपलब्धता का समय"}
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="time"
                  value={timeFrom}
                  onChange={(e) => setTimeFrom(e.target.value)}
                  className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                  required
                />
                <span className="text-gray-400">to</span>
                <input
                  type="time"
                  value={timeTo}
                  onChange={(e) => setTimeTo(e.target.value)}
                  className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {lang === "EN" ? "Availability Days" : "उपलब्धता के दिन"}
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => {
                  const isSelected = selectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        isSelected
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: saving ? 1 : 1.01 }}
              whileTap={{ scale: saving ? 1 : 0.99 }}
              type="submit"
              disabled={!name || !speciality || selectedDays.length === 0 || saving}
              className="w-full py-4 mt-4 bg-gray-900 hover:bg-gray-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="h-5 w-5 animate-spin" />}
              {saving
                ? lang === "EN"
                  ? "Saving…"
                  : "सहेजा जा रहा है…"
                : editingId
                  ? lang === "EN"
                    ? "Update Doctor"
                    : "डॉक्टर अपडेट करें"
                  : lang === "EN"
                    ? "Add Doctor"
                    : "डॉक्टर जोड़ें"}
            </motion.button>
          </form>
        </div>

        {/* Current Doctors List */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">
            {lang === "EN" ? "Current Doctors" : "वर्तमान डॉक्टर"}
          </h2>
          {doctors.map((doc: Doctor) => (
            <div key={doc.id} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div className="flex items-center gap-4">
                <DoctorAvatar
                  doctor={doc}
                  className="w-12 h-12 rounded-full shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    {doc.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">
                    {doc.speciality}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {doc.days.join(", ")} • {doc.time}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 w-full sm:w-auto justify-end mt-2 sm:mt-0">
                <button
                  type="button"
                  onClick={() => handleEdit(doc)}
                  className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                  aria-label="Edit"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(doc.id)}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
          {doctors.length === 0 && (
            <div className="text-center py-12 bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
              <p className="text-gray-500 dark:text-gray-400">
                {lang === "EN" ? "No doctors added yet." : "अभी तक कोई डॉक्टर नहीं जोड़ा गया है।"}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
