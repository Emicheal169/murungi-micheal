import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Student, Teacher, Parent } from '../../types';
import {
  Users,
  GraduationCap,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Heart,
  CreditCard,
  CalendarCheck,
  CheckCircle2,
  X,
  Printer,
  Shield,
  Edit2,
  Trash2
} from 'lucide-react';

interface PeopleViewProps {
  searchTerm: string;
}

export const PeopleView: React.FC<PeopleViewProps> = ({ searchTerm: globalSearch }) => {
  const {
    students,
    teachers,
    parents,
    classes,
    addStudent,
    updateStudent,
    deleteStudent,
    addTeacher,
    settings
  } = useSchool();

  const [activeTab, setActiveTab] = useState<'students' | 'teachers' | 'parents'>('students');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [localSearch, setLocalSearch] = useState<string>('');
  
  // Modals
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  // Form State for New Student
  const [newStudentForm, setNewStudentForm] = useState({
    firstName: '',
    lastName: '',
    gender: 'Male' as Student['gender'],
    dob: '2011-05-15',
    classId: classes[0]?.id || 'cls-10a',
    className: classes[0]?.name || 'Grade 10-A',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    address: '14 Parkside Ridge',
    bloodGroup: 'O+',
    totalFees: 1800,
    emergencyContact: '',
    photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  });

  // Form State for New Teacher
  const [newTeacherForm, setNewTeacherForm] = useState({
    name: '',
    email: '',
    phone: '',
    subjects: 'Mathematics, Science',
    assignedClassIds: [classes[0]?.id || 'cls-10a'],
    assignedClassNames: [classes[0]?.name || 'Grade 10-A'],
    qualification: 'B.Ed in Science Education',
    joinDate: new Date().toISOString().split('T')[0],
    roleTitle: 'Subject Educator',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'Active' as Teacher['status'],
  });

  const query = (globalSearch || localSearch).toLowerCase();

  // Filtered Students
  const filteredStudents = students.filter(s => {
    const matchesClass = selectedClassFilter === 'all' || s.classId === selectedClassFilter;
    const matchesSearch = !query || 
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(query) ||
      s.admissionNo.toLowerCase().includes(query) ||
      s.parentName.toLowerCase().includes(query);
    return matchesClass && matchesSearch;
  });

  // Filtered Teachers
  const filteredTeachers = teachers.filter(t => {
    return !query ||
      t.name.toLowerCase().includes(query) ||
      t.email.toLowerCase().includes(query) ||
      t.subjects.some(s => s.toLowerCase().includes(query));
  });

  // Filtered Parents
  const filteredParents = parents.filter(p => {
    return !query ||
      p.name.toLowerCase().includes(query) ||
      p.email.toLowerCase().includes(query) ||
      p.phone.includes(query);
  });

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const targetClass = classes.find(c => c.id === newStudentForm.classId) || classes[0];
    addStudent({
      ...newStudentForm,
      className: targetClass.name,
      parentId: 'prt-custom',
      status: 'Active',
      enrolledDate: new Date().toISOString().split('T')[0],
    });
    setShowAddStudentModal(false);
  };

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const targetClass = classes.find(c => c.id === newTeacherForm.assignedClassIds[0]) || classes[0];
    addTeacher({
      ...newTeacherForm,
      subjects: newTeacherForm.subjects.split(',').map(s => s.trim()),
      assignedClassNames: [targetClass.name],
    });
    setShowAddTeacherModal(false);
  };

  return (
    <div id="people-view" className="space-y-6">
      
      {/* Top Header & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            <span>People & Student Information System (SIS)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage comprehensive student rosters, faculty assignments, and guardian contact records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'students' && (
            <button
              id="add-student-btn"
              onClick={() => setShowAddStudentModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Enroll New Student</span>
            </button>
          )}
          {activeTab === 'teachers' && (
            <button
              id="add-teacher-btn"
              onClick={() => setShowAddTeacherModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Faculty Member</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'students' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Students Roster ({students.length})
          </button>
          <button
            onClick={() => setActiveTab('teachers')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'teachers' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Faculty & Teachers ({teachers.length})
          </button>
          <button
            onClick={() => setActiveTab('parents')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'parents' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Parents & Guardians ({parents.length})
          </button>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {activeTab === 'students' && (
            <select
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Classes ({classes.length})</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          )}

          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: STUDENTS LIST TABLE & CARDS */}
      {/* ======================================================== */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Student & Admission</th>
                  <th className="py-3.5 px-4">Class Stream</th>
                  <th className="py-3.5 px-4">Parent / Guardian</th>
                  <th className="py-3.5 px-4">Attendance</th>
                  <th className="py-3.5 px-4">Fee Balance</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.photo}
                          alt={student.firstName}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{student.firstName} {student.lastName}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{student.admissionNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {student.className}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{student.parentName}</p>
                      <p className="text-[11px] text-slate-400">{student.parentPhone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{student.attendanceRate}%</span>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${student.attendanceRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold">
                      {student.feeBalance > 0 ? (
                        <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          {settings.currencySymbol}{student.feeBalance} Due
                        </span>
                      ) : (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          Cleared
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setViewingStudent(student)}
                        className="px-2.5 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200 transition-colors"
                      >
                        Profile Card
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: TEACHERS DIRECTORY */}
      {/* ======================================================== */}
      {activeTab === 'teachers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map((teacher) => (
            <div key={teacher.id} className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={teacher.photo}
                  alt={teacher.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-1 ring-indigo-100"
                />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{teacher.name}</h3>
                  <p className="text-xs text-indigo-600 font-medium">{teacher.roleTitle}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{teacher.staffId}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Subjects:</span>
                  <span className="font-semibold text-slate-800">{teacher.subjects.join(', ')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Classes:</span>
                  <span className="font-semibold text-slate-800">{teacher.assignedClassNames.join(', ')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Email:</span>
                  <span className="text-slate-700">{teacher.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Qualification:</span>
                  <span className="text-slate-700 truncate max-w-[150px]">{teacher.qualification}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: PARENTS DIRECTORY */}
      {/* ======================================================== */}
      {activeTab === 'parents' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredParents.map((parent) => (
            <div key={parent.id} className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={parent.photo}
                  alt={parent.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-1 ring-emerald-100"
                />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{parent.name}</h3>
                  <p className="text-xs text-emerald-600 font-medium">{parent.occupation}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{parent.nationalId}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <p className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {parent.phone}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {parent.email}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> {parent.address}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Enrolled Children:</span>
                <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                  {parent.childrenIds.length} Students
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ENROLL NEW STUDENT */}
      {/* ======================================================== */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Enroll New Student</h3>
                <p className="text-xs text-slate-500">Add student profile, allocate class stream and billing</p>
              </div>
              <button onClick={() => setShowAddStudentModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={newStudentForm.firstName}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Liam"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={newStudentForm.lastName}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Vance"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={newStudentForm.gender}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, gender: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={newStudentForm.dob}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, dob: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class Stream</label>
                  <select
                    value={newStudentForm.classId}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, classId: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Guardian Contact Info</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name</label>
                    <input
                      type="text"
                      required
                      value={newStudentForm.parentName}
                      onChange={(e) => setNewStudentForm({ ...newStudentForm, parentName: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      placeholder="e.g. Eleanor Vance"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={newStudentForm.parentPhone}
                      onChange={(e) => setNewStudentForm({ ...newStudentForm, parentPhone: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      placeholder="+1 (555) 0122"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Email</label>
                  <input
                    type="email"
                    required
                    value={newStudentForm.parentEmail}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, parentEmail: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    placeholder="parent@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Term Tuition ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    value={newStudentForm.totalFees}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, totalFees: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Complete Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: STUDENT PROFILE CARD / ID CARD VIEW */}
      {/* ======================================================== */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                Official Student Record
              </span>
              <button onClick={() => setViewingStudent(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Official ID Style Badge */}
            <div className="p-4 bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl text-white shadow-lg space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-xs tracking-wider uppercase text-indigo-300">{settings.schoolName}</h4>
                  <p className="text-[9px] text-slate-300">STUDENT IDENTITY CARD</p>
                </div>
                <GraduationCap className="w-5 h-5 text-indigo-400" />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <img
                  src={viewingStudent.photo}
                  alt={viewingStudent.firstName}
                  className="w-16 h-16 rounded-xl object-cover ring-2 ring-white/30 shrink-0"
                />
                <div className="min-w-0 text-xs">
                  <p className="text-sm font-bold text-white leading-tight">{viewingStudent.firstName} {viewingStudent.lastName}</p>
                  <p className="text-[11px] text-indigo-200 mt-0.5">{viewingStudent.className}</p>
                  <p className="text-[10px] text-slate-300 font-mono mt-0.5">ADM: {viewingStudent.admissionNo}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-300 pt-2 border-t border-white/10 font-mono">
                <span>Blood: {viewingStudent.bloodGroup}</span>
                <span>DOB: {viewingStudent.dob}</span>
                <span>Status: {viewingStudent.status}</span>
              </div>
            </div>

            {/* Detailed Info */}
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Parent / Guardian:</span>
                <span className="font-semibold text-slate-800">{viewingStudent.parentName}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Emergency Phone:</span>
                <span className="font-semibold text-slate-800">{viewingStudent.parentPhone}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Attendance Rate:</span>
                <span className="font-bold text-emerald-600">{viewingStudent.attendanceRate}%</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Fee Balance:</span>
                <span className={`font-bold ${viewingStudent.feeBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {settings.currencySymbol}{viewingStudent.feeBalance}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setViewingStudent(null)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
              >
                Close Record
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
