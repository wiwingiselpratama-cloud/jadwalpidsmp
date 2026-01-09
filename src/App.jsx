import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Monitor,
  CheckCircle2,
  XCircle,
  User,
  BookOpen,
  Pencil,
  Trash2,
  AlertTriangle,
  Loader2,
  Download,
  Save,
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
} from 'firebase/firestore';

// ==========================================
// BAGIAN 1: KONFIGURASI
// ==========================================

// 1. Logo Sekolah
const SCHOOL_LOGO_URL =
  'https://photos.fife.usercontent.google.com/pw/AP1GczMYIQyAaTDIs-Q4W3c3dbVNjQCeFZ2zNU90Y027IobLLpPHFe5p9Cg=w1169-h876-s-no-gm?authuser=0';

// 2. Data Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyB-qYbGHBy_dQQmjosnsidVqYv_HwHWvD4',
  authDomain: 'jadwal-pid-smp.firebaseapp.com',
  projectId: 'jadwal-pid-smp',
  storageBucket: 'jadwal-pid-smp.firebasestorage.app',
  messagingSenderId: '400295623230',
  appId: '1:400295623230:web:f87490abce5ee5e294af6f',
  measurementId: 'G-3TV4E7SQRQ',
};

// (Fitur AI Gemini sudah dihapus dari sini)

// ==========================================
// BAGIAN 2: LOGIKA APLIKASI
// ==========================================

// Inisialisasi Sistem
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'smp-anak-bangsa-v1';
const COLLECTION_NAME = 'bookings';

// Konstanta Data
const DAYS_OF_WEEK = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];
const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const TIME_SLOTS = [
  '07.30-08.10',
  '08.10-08.50',
  '08.50-09.30',
  '09.30-10.10',
  '10.30-11.10',
  '11.10-11.50',
  '11.50-12.30',
  '13.00-13.40',
  '13.40-14.20',
];

// --- Helper: Generate Empty Grid ---
const generateEmptySchedule = (year, month, daysInMonth) => {
  const schedule = {};
  for (let day = 1; day <= daysInMonth; day++) {
    const dayKey = `${year}-${month}-${day}`;
    schedule[dayKey] = [];
    for (let slot = 0; slot < TIME_SLOTS.length; slot++) {
      schedule[dayKey].push({
        status: 'available',
        time: TIME_SLOTS[slot],
        id: `${dayKey}-${slot}`,
      });
    }
  }
  return schedule;
};

// --- Components ---

const BookingModal = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  bookingDetails,
  isSaving,
}) => {
  const [subject, setSubject] = useState('');
  const [teacher, setTeacher] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteConfirm, setIsDeleteConfirm] = useState(false);

  const isBooked = bookingDetails?.currentData?.status === 'booked';

  useEffect(() => {
    if (isOpen) {
      setIsDeleteConfirm(false);
      if (isBooked) {
        setSubject(bookingDetails.currentData.subject);
        setTeacher(bookingDetails.currentData.teacher);
        setIsEditing(false);
      } else {
        setSubject('');
        setTeacher('');
        setIsEditing(true);
      }
    }
  }, [isOpen, isBooked, bookingDetails]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !teacher.trim()) return;
    onSave(subject, teacher);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100 max-h-[90vh] overflow-y-auto border border-stone-200">
        <div
          className={`${
            isBooked && !isEditing ? 'bg-red-800' : 'bg-rose-900'
          } px-6 py-4 flex justify-between items-center transition-colors duration-300`}
        >
          <h3 className="text-lg font-bold text-orange-50 flex items-center gap-2">
            <Calendar size={18} className="text-orange-200" />
            {isBooked && !isEditing
              ? 'Detail Pemakaian'
              : isBooked
              ? 'Edit Jadwal'
              : 'Isi Jadwal Pemakaian'}
          </h3>
          <button
            onClick={onClose}
            className="text-orange-200 hover:text-white transition"
          >
            <XCircle size={20} />
          </button>
        </div>

        <div className="p-6 bg-orange-50/30">
          <div
            className={`mb-6 p-3 rounded-lg border text-sm ${
              isBooked && !isEditing
                ? 'bg-red-50 border-red-100 text-red-900'
                : 'bg-stone-50 border-stone-200 text-stone-800'
            }`}
          >
            <p className="font-semibold text-stone-600">Waktu Pemakaian:</p>
            <p className="font-bold text-lg text-rose-900">
              {bookingDetails?.dateFormatted}
            </p>
            <p className="font-mono text-xs mt-1 bg-white inline-block px-2 py-0.5 rounded border border-stone-200 text-stone-600">
              {bookingDetails?.time}
            </p>
          </div>

          {isBooked && !isEditing ? (
            <div className="space-y-5 animate-in slide-in-from-bottom-2 duration-300">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-stone-500 mb-1">
                  <BookOpen size={16} />
                  Mata Pelajaran / Kegiatan
                </div>
                <div className="text-lg font-bold text-stone-800 bg-white p-3 rounded-lg border border-stone-200 shadow-sm">
                  {bookingDetails.currentData.subject}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-stone-500 mb-1">
                  <User size={16} />
                  Nama Guru / Peminjam
                </div>
                <div className="text-lg font-bold text-stone-800 bg-white p-3 rounded-lg border border-stone-200 shadow-sm">
                  {bookingDetails.currentData.teacher}
                </div>
              </div>

              {isDeleteConfirm ? (
                <div className="mt-6 pt-4 border-t border-stone-200 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-2 bg-red-50 text-red-800 p-3 rounded-lg mb-3 border border-red-200">
                    <AlertTriangle size={18} className="shrink-0" />
                    <span className="text-sm font-semibold">
                      Yakin ingin menghapus jadwal ini?
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsDeleteConfirm(false)}
                      className="flex-1 px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition"
                    >
                      Batal
                    </button>
                    <button
                      onClick={onDelete}
                      disabled={isSaving}
                      className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-sm transition flex justify-center items-center gap-2"
                    >
                      {isSaving ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}{' '}
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3 pt-4 border-t border-stone-200 mt-6">
                  <button
                    onClick={() => setIsDeleteConfirm(true)}
                    className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition flex items-center gap-2 border border-red-100"
                  >
                    <Trash2 size={16} /> Hapus
                  </button>
                  <div className="flex-1"></div>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition border border-stone-200"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-800 rounded-lg shadow-sm transition flex items-center gap-2"
                  >
                    <Pencil size={16} /> Ubah
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 animate-in slide-in-from-bottom-2 duration-300"
            >
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Mata Pelajaran / Kegiatan
                </label>
                <input
                  autoFocus
                  type="text"
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white"
                  placeholder="Contoh: Matematika X-A"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Nama Guru / Peminjam
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white"
                  placeholder="Contoh: Bpk. Budi"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-3 pt-4 border-t border-stone-200 mt-6">
                <button
                  type="button"
                  onClick={() => (isBooked ? setIsEditing(false) : onClose())}
                  className="flex-1 px-4 py-2 text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition border border-stone-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-800 rounded-lg shadow-sm transition flex justify-center items-center gap-2"
                >
                  {isSaving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}{' '}
                  Simpan
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const SlotItem = ({ data, index, onClick }) => {
  const isAvailable = data.status === 'available';
  return (
    <div
      onClick={onClick}
      className={`relative group flex items-center justify-between px-2 py-1 mb-px text-[10px] leading-tight transition-all duration-100 border-b border-dashed border-stone-200 last:border-0 cursor-pointer ${
        isAvailable
          ? 'bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100'
          : 'bg-red-50 text-red-900 hover:bg-red-100'
      }`}
    >
      <div className="flex items-center gap-2 w-full overflow-hidden">
        <span className="font-mono text-stone-400 text-[9px] min-w-[12px]">
          {index + 1}
        </span>
        <div className="truncate font-medium w-full">
          {isAvailable ? (
            <span className="text-emerald-600 font-normal italic opacity-60 group-hover:opacity-100">
              Kosong
            </span>
          ) : (
            <span className="font-semibold">{data.subject}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [scheduleData, setScheduleData] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [user, setUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const today = new Date();

  useEffect(() => {
    signInAnonymously(auth).catch(console.error);
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const emptySchedule = generateEmptySchedule(year, month, daysInMonth);
    const q = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      COLLECTION_NAME
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const dbData = {};
        snapshot.forEach((doc) => {
          dbData[doc.id] = doc.data();
        });
        const mergedSchedule = { ...emptySchedule };
        Object.keys(mergedSchedule).forEach((dayKey) => {
          mergedSchedule[dayKey] = mergedSchedule[dayKey].map((slot) => {
            const docId = slot.id;
            if (dbData[docId])
              return { ...slot, ...dbData[docId], status: 'booked' };
            return slot;
          });
        });
        setScheduleData(mergedSchedule);
      },
      console.error
    );
    return () => unsubscribe();
  }, [user, year, month]);

  const handleSlotClick = (dayKey, index, time, dateFormatted, currentData) => {
    setSelectedSlot({ dayKey, index, time, dateFormatted, currentData });
    setIsModalOpen(true);
  };

  const handleSaveBooking = async (subject, teacher) => {
    if (!selectedSlot || !user) return;
    setIsSaving(true);
    try {
      const docId = selectedSlot.currentData.id;
      const docRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        COLLECTION_NAME,
        docId
      );
      await setDoc(docRef, {
        subject,
        teacher,
        updatedAt: new Date().toISOString(),
        updatedBy: user.uid,
      });
      setIsModalOpen(false);
      setSelectedSlot(null);
    } catch (error) {
      alert('Gagal menyimpan data.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBooking = async () => {
    if (!selectedSlot || !user) return;
    setIsSaving(true);
    try {
      const docId = selectedSlot.currentData.id;
      const docRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        COLLECTION_NAME,
        docId
      );
      await deleteDoc(docRef);
      setIsModalOpen(false);
      setSelectedSlot(null);
    } catch (error) {
      alert('Gagal menghapus data.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCSV = () => {
    let csvContent =
      'data:text/csv;charset=utf-8,Tanggal,Slot Waktu,Mata Pelajaran,Guru/Peminjam\n';
    Object.keys(scheduleData)
      .sort()
      .forEach((dayKey) => {
        scheduleData[dayKey].forEach((slot) => {
          if (slot.status === 'booked') {
            const [y, m, d] = dayKey.split('-');
            csvContent += `${d}/${parseInt(m) + 1}/${y},${
              slot.time
            },"${slot.subject.replace(/"/g, '""')}","${slot.teacher.replace(
              /"/g,
              '""'
            )}"\n`;
          }
        });
      });
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `Laporan_Jadwal_Panel_${MONTHS_ID[month]}_${year}.csv`;
    link.click();
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay =
    new Date(year, month, 1).getDay() === 0
      ? 6
      : new Date(year, month, 1).getDay() - 1;

  const renderCalendarCells = () => {
    const cells = [];
    for (let i = 0; i < startDay; i++)
      cells.push(
        <div
          key={`empty-${i}`}
          className="bg-orange-100/30 min-h-[150px]"
        ></div>
      );
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday =
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();
      const dayKey = `${year}-${month}-${day}`;
      const dailySlots = scheduleData[dayKey] || [];
      const isFull =
        dailySlots.filter((s) => s.status === 'booked').length ===
        TIME_SLOTS.length;
      cells.push(
        <div
          key={day}
          className={`relative flex flex-col transition-all duration-200 min-h-[280px] ${
            isToday ? 'bg-white' : 'bg-white hover:bg-orange-50'
          }`}
        >
          {isToday && (
            <div className="absolute inset-0 border-2 border-rose-500 z-10 pointer-events-none"></div>
          )}
          <div
            className={`flex justify-between items-center px-2 py-1.5 border-b border-stone-100 ${
              isToday ? 'bg-rose-50' : ''
            }`}
          >
            <div
              className={`text-sm font-bold flex items-center justify-center rounded-full w-6 h-6 ${
                isToday ? 'bg-rose-800 text-white' : 'text-stone-700'
              }`}
            >
              {day}
            </div>
            {isFull && (
              <span className="text-[9px] font-bold text-red-600 uppercase tracking-wider">
                Penuh
              </span>
            )}
          </div>
          <div className="flex-1 flex flex-col py-1">
            {dailySlots.map((slotData, idx) => (
              <SlotItem
                key={idx}
                index={idx}
                data={slotData}
                onClick={() =>
                  handleSlotClick(
                    dayKey,
                    idx,
                    slotData.time,
                    `${day} ${MONTHS_ID[month]} ${year}`,
                    slotData
                  )
                }
              />
            ))}
          </div>
        </div>
      );
    }
    return cells;
  };

  return (
    <div className="min-h-screen bg-orange-50 text-stone-800 font-sans pb-12">
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveBooking}
        onDelete={handleDeleteBooking}
        bookingDetails={selectedSlot}
        isSaving={isSaving}
      />

      <header className="bg-rose-950 border-b border-rose-900 shadow-md sticky top-0 z-30 text-white">
        <div className="max-w-[1920px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {SCHOOL_LOGO_URL ? (
              <div className="bg-white/10 p-1.5 rounded-lg">
                <img
                  src={SCHOOL_LOGO_URL}
                  alt="Logo"
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div className="bg-rose-800 p-2 rounded text-white">
                <Monitor size={20} />
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold leading-tight text-orange-50">
                SMP Kristen Anak Bangsa
              </h1>
              <p className="text-xs text-rose-200 flex items-center gap-1">
                Jadwal Penggunaan Panel Interaktif{' '}
                <span className="bg-emerald-800 text-emerald-100 border border-emerald-600 px-1.5 rounded-full text-[10px] font-bold">
                  Online
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-emerald-900/50 hover:bg-emerald-900 text-emerald-100 px-3 py-2 md:px-4 md:py-2 rounded-full text-xs font-semibold border border-emerald-700 transition-colors shadow-sm"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Export Excel</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-[1920px] mx-auto p-6">
        <div className="flex justify-between items-center mb-4 bg-white p-3 rounded-lg border border-stone-200 shadow-sm">
          <h2 className="text-2xl font-bold text-rose-900 flex items-center gap-2 uppercase tracking-tight">
            {MONTHS_ID[month]}{' '}
            <span className="text-stone-400 font-light">{year}</span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-rose-800 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 transition-colors mr-2"
            >
              Hari Ini
            </button>
            <div className="flex items-center bg-stone-50 rounded border border-stone-200">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-stone-200 hover:text-rose-900 rounded-l transition-colors border-r border-stone-200 text-stone-500"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-stone-200 hover:text-rose-900 rounded-r transition-colors text-stone-500"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
        <div className="bg-stone-200 border border-stone-300 shadow-sm rounded-lg overflow-hidden">
          <div className="grid grid-cols-7 gap-px bg-stone-200 border-b border-stone-300">
            {DAYS_OF_WEEK.map((day) => (
              <div
                key={day}
                className="bg-rose-50 py-3 text-center text-xs font-bold text-rose-900 uppercase tracking-wider"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-stone-300">
            {!user ? (
              <div className="col-span-7 h-96 flex flex-col items-center justify-center text-stone-400 bg-white">
                <Loader2
                  size={48}
                  className="animate-spin text-rose-800 mb-4"
                />
                <p>Menghubungkan ke Database...</p>
              </div>
            ) : (
              renderCalendarCells()
            )}
          </div>
        </div>
      </main>
    </div>
  );
}