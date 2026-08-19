import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { AttendanceRecord, AttendanceEntry } from '../../types';
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  Users,
  Search,
  Filter,
  Check
} from 'lucide-react';

export const AttendanceView: React.FC = () => {
  const {
    students,
    classes,
    attendance,
    saveAttendanceRecord,
    currentRole,
    currentUser,
    getActiveChild
  } = useSchool();

  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || 'cls-10a');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Find students in the selected class
  const classStudents = (students || []).filter(s => s.classId === selectedClassId);

  // Check if an attendance record exists for this date and class
  const existingRecord = (attendance || []).find(a => a.classId === selectedClassId && a.date === selectedDate);

  // Helper to extract or generate entries safely
  const getEntriesForClassAndDate = (clsId: string, dt: string): AttendanceEntry[] => {
    const rec = (attendance || []).find(a => a.classId === clsId && a.date === dt);
    const stList = (students || []).filter(s => s.classId === clsId);

    if (rec && rec.entries && rec.entries.length > 0) {
      return rec.entries;
    }

    if (rec && rec.records && rec.records.length > 0) {
      return stList.map(s => {
        const match = rec.records.find(r => r.studentId === s.id);
        const st = (match?.status || 'present').toLowerCase();
        const normStatus: AttendanceEntry['status'] =
          st === 'absent' ? 'Absent' :
          st === 'late' ? 'Late' :
          st === 'excused' ? 'Excused' : 'Present';
        return {
          studentId: s.id,
          studentName: `${s.firstName} ${s.lastName}`,
          admissionNo: s.admissionNo,
          status: normStatus,
          remarks: match?.note || match?.remarks || '',
        };
      });
    }

    return stList.map(s => ({
      studentId: s.id,
      studentName: `${s.firstName} ${s.lastName}`,
      admissionNo: s.admissionNo,
      status: 'Present',
      remarks: '',
    }));
  };

  // Attendance Sheet state
  const [entries, setEntries] = useState<AttendanceEntry[]>(() => getEntriesForClassAndDate(selectedClassId, selectedDate));

  // Whenever class or date changes, synchronize entries
  const handleClassOrDateChange = (newClassId: string, newDate: string) => {
    setSelectedClassId(newClassId);
    setSelectedDate(newDate);
    setEntries(getEntriesForClassAndDate(newClassId, newDate));
  };

  const handleStatusChange = (studentId: string, status: AttendanceEntry['status']) => {
    setEntries(prev => (prev || []).map(e => e.studentId === studentId ? { ...e, status } : e));
  };

  const handleMarkAll = (status: AttendanceEntry['status']) => {
    setEntries(prev => (prev || []).map(e => ({ ...e, status })));
  };

  const safeEntries = entries || [];

  const handleSaveAttendance = () => {
    const presentCount = safeEntries.filter(e => e.status === 'Present').length;
    const absentCount = safeEntries.filter(e => e.status === 'Absent').length;
    const lateCount = safeEntries.filter(e => e.status === 'Late').length;
    const excusedCount = safeEntries.filter(e => e.status === 'Excused').length;
    const targetClass = (classes || []).find(c => c.id === selectedClassId) || classes[0] || { name: 'Class' };

    const record: AttendanceRecord = {
      id: existingRecord?.id || `att-${selectedClassId}-${selectedDate}`,
      classId: selectedClassId,
      className: targetClass.name,
      date: selectedDate,
      takenBy: currentUser?.name || 'Class Teacher',
      entries: safeEntries,
      totalStudents: safeEntries.length,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
    };

    saveAttendanceRecord(record);
  };

  // Metrics
  const presentTotal = safeEntries.filter(e => e.status === 'Present').length;
  const absentTotal = safeEntries.filter(e => e.status === 'Absent').length;
  const lateTotal = safeEntries.filter(e => e.status === 'Late').length;
  const percentPresent = safeEntries.length > 0 ? Math.round((presentTotal / safeEntries.length) * 100) : 0;

  // Active child for parent role
  const activeChild = getActiveChild() || students[0];
  const myChildStudent = currentRole === 'student'
    ? students.find(s => s.id === currentUser?.studentId) || students[0]
    : activeChild;

  return (
    <div id="attendance-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-indigo-600" />
            <span>Daily Attendance Register & Tracker</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log class roll calls, track student punctuality, and view historical presence records.
          </p>
        </div>

        {(currentRole === 'admin' || currentRole === 'teacher') && (
          <button
            onClick={handleSaveAttendance}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Submit Roll Call</span>
          </button>
        )}
      </div>

      {/* Class & Date Controls */}
      {(currentRole === 'admin' || currentRole === 'teacher') ? (
        <div className="p-4 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Class Stream</label>
                <select
                  value={selectedClassId}
                  onChange={(e) => handleClassOrDateChange(e.target.value, selectedDate)}
                  className="px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500"
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleClassOrDateChange(selectedClassId, e.target.value)}
                  className="px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Quick batch selectors */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleMarkAll('Present')}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 transition-colors"
              >
                Mark All Present
              </button>
              <button
                onClick={() => handleMarkAll('Late')}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold rounded-xl border border-amber-200 transition-colors"
              >
                Mark All Late
              </button>
            </div>

          </div>

          {/* Today's Register Stats Bar */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="p-2 bg-slate-50 rounded-xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Total Enrolled</span>
              <p className="text-base font-black text-slate-800 mt-0.5">{safeEntries.length}</p>
            </div>
            <div className="p-2 bg-emerald-50 rounded-xl">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">Present</span>
              <p className="text-base font-black text-emerald-700 mt-0.5">{presentTotal}</p>
            </div>
            <div className="p-2 bg-rose-50 rounded-xl">
              <span className="text-[10px] font-bold text-rose-700 uppercase">Absent</span>
              <p className="text-base font-black text-rose-700 mt-0.5">{absentTotal}</p>
            </div>
            <div className="p-2 bg-amber-50 rounded-xl">
              <span className="text-[10px] font-bold text-amber-700 uppercase">Late</span>
              <p className="text-base font-black text-amber-700 mt-0.5">{lateTotal}</p>
            </div>
          </div>
        </div>
      ) : (
        /* Parent / Student Summary Card */
        <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={myChildStudent?.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"}
              alt={myChildStudent?.firstName || "Student"}
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-100"
            />
            <div>
              <h3 className="font-bold text-sm text-slate-900">{myChildStudent?.firstName} {myChildStudent?.lastName}</h3>
              <p className="text-xs text-slate-500">{myChildStudent?.className} • Adm: {myChildStudent?.admissionNo}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Term Standing</span>
            <span className="text-2xl font-black text-emerald-600">{myChildStudent?.attendanceRate || 100}% Present</span>
          </div>
        </div>
      )}

      {/* Attendance Entries Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Admission #</th>
                <th className="py-3 px-4">Attendance Status</th>
                <th className="py-3 px-4">Note / Remark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {safeEntries.map((entry) => (
                <tr key={entry.studentId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {entry.studentName}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">
                    {entry.admissionNo}
                  </td>
                  <td className="py-3.5 px-4">
                    {(currentRole === 'admin' || currentRole === 'teacher') ? (
                      <div className="flex items-center gap-1.5">
                        {(['Present', 'Absent', 'Late', 'Excused'] as AttendanceEntry['status'][]).map(st => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleStatusChange(entry.studentId, st)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                              entry.status === st
                                ? st === 'Present'
                                  ? 'bg-emerald-600 text-white shadow-2xs'
                                  : st === 'Absent'
                                  ? 'bg-rose-600 text-white shadow-2xs'
                                  : st === 'Late'
                                  ? 'bg-amber-600 text-white shadow-2xs'
                                  : 'bg-indigo-600 text-white shadow-2xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        entry.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {entry.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {(currentRole === 'admin' || currentRole === 'teacher') ? (
                      <input
                        type="text"
                        placeholder="e.g. Medical clinic note"
                        value={entry.remarks || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEntries(prev => prev.map(ent => ent.studentId === entry.studentId ? { ...ent, remarks: val } : ent));
                        }}
                        className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    ) : (
                      <span className="text-slate-500 italic">{entry.remarks || 'Regular attendance'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
