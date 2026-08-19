import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { AdmissionApplication } from '../../types';
import {
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Phone,
  Mail,
  Calendar,
  Plus,
  X,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const AdmissionsView: React.FC = () => {
  const { admissions, updateAdmissionStatus, addAdmission, addStudent, classes, settings } = useSchool();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [selectedApplicant, setSelectedApplicant] = useState<AdmissionApplication | null>(null);

  // New Application Form
  const [newApp, setNewApp] = useState({
    applicantName: '',
    gender: 'Male' as AdmissionApplication['gender'],
    dob: '2011-06-12',
    applyingForGrade: classes[0]?.name || 'Grade 10-A',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    previousSchool: 'Hillside Academy',
    notes: 'Strong in science and debate.',
  });

  const filteredAdmissions = admissions.filter(app => {
    const name = app.applicantName || app.studentName || '';
    const matchesStatus = statusFilter === 'all' || app.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch = !searchTerm ||
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicationNo.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addAdmission({
      studentName: newApp.applicantName,
      applicantName: newApp.applicantName,
      dob: newApp.dob,
      gender: newApp.gender,
      applyingForGrade: newApp.applyingForGrade,
      parentName: newApp.parentName,
      parentPhone: newApp.parentPhone,
      parentEmail: newApp.parentEmail,
      previousSchool: newApp.previousSchool,
      notes: newApp.notes,
      status: 'New',
    });
    setShowNewModal(false);
  };

  const handleEnrollAccepted = (app: AdmissionApplication) => {
    const fullName = app.applicantName || app.studentName || 'Student';
    const [firstName, ...rest] = fullName.split(' ');
    const lastName = rest.join(' ') || 'Candidate';
    const targetClass = classes.find(c => c.name === app.applyingForGrade) || classes[0];

    addStudent({
      firstName,
      lastName,
      gender: app.gender,
      dob: app.dob,
      classId: targetClass.id,
      className: targetClass.name,
      parentId: 'prt-new',
      parentName: app.parentName,
      parentPhone: app.parentPhone,
      parentEmail: app.parentEmail,
      address: 'Nairobi Campus Residence',
      bloodGroup: 'O+',
      totalFees: 1800,
      emergencyContact: app.parentPhone,
      photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      status: 'Active',
      enrolledDate: new Date().toISOString().split('T')[0],
    });

    updateAdmissionStatus(app.id, 'Enrolled');
  };

  const statusColors: Record<AdmissionApplication['status'], string> = {
    'New': 'bg-sky-50 text-sky-700 border-sky-200',
    'Under Review': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Interview Scheduled': 'bg-amber-50 text-amber-700 border-amber-200',
    'Accepted': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Enrolled': 'bg-violet-50 text-violet-700 border-violet-200',
    'Rejected': 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <div id="admissions-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-indigo-600" />
            <span>Admissions & Enrolment Pipeline</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review prospect applications, schedule interviews, and convert accepted candidates into active students.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Application</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto w-full sm:w-auto">
          {['all', 'New', 'Under Review', 'Accepted', 'Enrolled'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition-all ${
                statusFilter === st ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search applicants..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

      </div>

      {/* Applications Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAdmissions.map((app) => (
          <div
            key={app.id}
            className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-600">{app.applicationNo}</span>
                <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-md border ${statusColors[app.status]}`}>
                  {app.status}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900">{app.applicantName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Applying for: <span className="font-semibold text-slate-800">{app.applyingForGrade}</span></p>
                <p className="text-xs text-slate-500">Prior: {app.previousSchool}</p>
              </div>

              <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <p className="flex items-center gap-1.5 font-medium text-slate-800">
                  <span>Parent: {app.parentName}</span>
                </p>
                <p className="flex items-center gap-1.5 text-slate-500">
                  <Phone className="w-3.5 h-3.5" /> {app.parentPhone}
                </p>
                <p className="flex items-center gap-1.5 text-slate-500">
                  <Mail className="w-3.5 h-3.5" /> {app.parentEmail}
                </p>
              </div>

              {app.notes && (
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                  "{app.notes}"
                </p>
              )}
            </div>

            {/* Status Change Action Toolbar */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <select
                value={app.status}
                onChange={(e) => updateAdmissionStatus(app.id, e.target.value as any)}
                className="px-2.5 py-1 text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="New">New</option>
                <option value="Under Review">Under Review</option>
                <option value="Interview Scheduled">Interview Scheduled</option>
                <option value="Accepted">Accepted</option>
                <option value="Enrolled">Enrolled</option>
                <option value="Rejected">Rejected</option>
              </select>

              {app.status === 'Accepted' && (
                <button
                  onClick={() => handleEnrollAccepted(app)}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1"
                >
                  <span>1-Click Enroll</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* New Application Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Record Prospect Application</h3>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Applicant Full Name</label>
                <input
                  type="text"
                  required
                  value={newApp.applicantName}
                  onChange={(e) => setNewApp({ ...newApp, applicantName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. Maya Lin"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={newApp.gender}
                    onChange={(e) => setNewApp({ ...newApp, gender: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Applying Grade</label>
                  <select
                    value={newApp.applyingForGrade}
                    onChange={(e) => setNewApp({ ...newApp, applyingForGrade: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Name</label>
                <input
                  type="text"
                  required
                  value={newApp.parentName}
                  onChange={(e) => setNewApp({ ...newApp, parentName: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Phone</label>
                  <input
                    type="tel"
                    required
                    value={newApp.parentPhone}
                    onChange={(e) => setNewApp({ ...newApp, parentPhone: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Email</label>
                  <input
                    type="email"
                    required
                    value={newApp.parentEmail}
                    onChange={(e) => setNewApp({ ...newApp, parentEmail: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Previous School / Notes</label>
                <input
                  type="text"
                  value={newApp.previousSchool}
                  onChange={(e) => setNewApp({ ...newApp, previousSchool: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Register Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
