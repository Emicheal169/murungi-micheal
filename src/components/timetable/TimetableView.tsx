import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { TimetableSlot } from '../../types';
import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  Plus,
  Filter,
  X,
  Sparkles
} from 'lucide-react';

export const TimetableView: React.FC = () => {
  const { timetable, classes, subjects, teachers, addTimetableSlot, currentRole, settings } = useSchool();

  const [selectedDay, setSelectedDay] = useState<TimetableSlot['day']>('Monday');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Slot Form
  const [newSlot, setNewSlot] = useState({
    day: 'Monday' as TimetableSlot['day'],
    startTime: '10:15 AM',
    endTime: '11:00 AM',
    classId: classes[0]?.id || 'cls-10a',
    className: classes[0]?.name || 'Grade 10-A',
    subject: 'Biology & Environmental Systems',
    teacherName: 'Dr. Arthur Vance',
    room: 'Lab B-201',
  });

  const days: TimetableSlot['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const filteredSlots = timetable.filter(slot => {
    const matchesDay = slot.day === selectedDay;
    const matchesClass = selectedClass === 'all' || slot.classId === selectedClass;
    return matchesDay && matchesClass;
  });

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const targetClass = classes.find(c => c.id === newSlot.classId) || classes[0];
    addTimetableSlot({
      ...newSlot,
      className: targetClass.name,
    });
    setShowAddModal(false);
  };

  return (
    <div id="timetable-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-indigo-600" />
            <span>Master Class Schedule & Room Allocations</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate weekly subject lesson periods, faculty assignments, and lab facilities.
          </p>
        </div>

        {currentRole === 'admin' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lesson Slot</span>
          </button>
        )}
      </div>

      {/* Days & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        {/* Days Pill Selector */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto w-full sm:w-auto">
          {days.map(day => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                selectedDay === day
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Class Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Filter Class:</span>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Classes ({classes.length})</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Timetable Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSlots.length > 0 ? (
          filteredSlots.map((slot) => (
            <div
              key={slot.id}
              className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
                  {slot.className}
                </span>
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  {slot.startTime} - {slot.endTime}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900 leading-snug">{slot.subject}</h3>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium text-slate-800">{slot.teacherName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono text-slate-700">{slot.room}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full p-12 bg-white rounded-3xl border border-slate-200 text-center text-slate-500">
            <CalendarDays className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-sm text-slate-800">No classes scheduled for {selectedDay}</p>
            <p className="text-xs text-slate-400 mt-0.5">Select another day or add a new lesson slot.</p>
          </div>
        )}
      </div>

      {/* Add Slot Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add New Timetable Period</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Day of Week</label>
                  <select
                    value={newSlot.day}
                    onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {days.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class Stream</label>
                  <select
                    value={newSlot.classId}
                    onChange={(e) => setNewSlot({ ...newSlot, classId: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    required
                    value={newSlot.startTime}
                    onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                    placeholder="08:30 AM"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="text"
                    required
                    value={newSlot.endTime}
                    onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                    placeholder="09:15 AM"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={newSlot.subject}
                  onChange={(e) => setNewSlot({ ...newSlot, subject: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Teacher</label>
                  <input
                    type="text"
                    required
                    value={newSlot.teacherName}
                    onChange={(e) => setNewSlot({ ...newSlot, teacherName: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Room / Lab</label>
                  <input
                    type="text"
                    required
                    value={newSlot.room}
                    onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Save Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
