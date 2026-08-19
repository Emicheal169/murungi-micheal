import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  Student,
  Teacher,
  Parent,
  SchoolClass,
  Subject,
  ReportCard,
  FeeInvoice,
  PaymentRecord,
  DailyAttendance,
  TimetableSlot,
  AdmissionApplication,
  Announcement,
  StudyMaterial,
  SchoolSettings,
  AttendanceStatus,
  AttendanceRecord,
  AttendanceEntry
} from '../types';
import {
  INITIAL_SCHOOL_SETTINGS,
  INITIAL_USERS,
  INITIAL_CLASSES,
  INITIAL_SUBJECTS,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_PARENTS,
  INITIAL_REPORT_CARDS,
  INITIAL_INVOICES,
  INITIAL_ATTENDANCE,
  INITIAL_TIMETABLE,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ADMISSIONS,
  INITIAL_STUDY_MATERIALS
} from '../data/mockData';
import confetti from 'canvas-confetti';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface SchoolContextType {
  // Auth & Session
  currentUser: User | null;
  currentRole: UserRole;
  isAuthenticated: boolean;
  loginAs: (user: User) => void;
  loginWithCredentials: (email: string, role?: UserRole) => boolean;
  switchRole: (role: UserRole) => void;
  logout: () => void;
  users: User[];

  // Active Child (for Parent Portal)
  activeChildId: string;
  setActiveChildId: (id: string) => void;
  getActiveChild: () => Student | undefined;

  // School Data
  settings: SchoolSettings;
  updateSettings: (newSettings: Partial<SchoolSettings>) => void;

  // Entities
  students: Student[];
  teachers: Teacher[];
  parents: Parent[];
  classes: SchoolClass[];
  subjects: Subject[];
  reportCards: ReportCard[];
  invoices: FeeInvoice[];
  attendance: DailyAttendance[];
  timetable: TimetableSlot[];
  announcements: Announcement[];
  admissions: AdmissionApplication[];
  studyMaterials: StudyMaterial[];

  // Actions
  addStudent: (student: Omit<Student, 'id' | 'admissionNo' | 'feeBalance' | 'attendanceRate'>) => Student;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  addTeacher: (teacher: Omit<Teacher, 'id' | 'staffId'>) => Teacher;
  updateTeacher: (id: string, data: Partial<Teacher>) => void;

  // Academics & Grading
  saveReportCard: (reportCard: ReportCard) => void;
  getStudentReportCard: (studentId: string, term?: string) => ReportCard | undefined;
  
  // Attendance
  recordAttendance: (classId: string, date: string, records: { studentId: string; status: AttendanceStatus; note?: string }[]) => void;
  saveAttendanceRecord: (record: AttendanceRecord) => void;
  getAttendanceForDate: (classId: string, date: string) => DailyAttendance | undefined;

  // Finance & Payments
  recordPayment: (invoiceId: string, amount: number, method: PaymentRecord['method'], referenceNo: string, notes?: string) => void;
  createInvoice: (invoice: Omit<FeeInvoice, 'id' | 'invoiceNo' | 'paidAmount' | 'balance' | 'payments' | 'status'>) => FeeInvoice;

  // Admissions
  addAdmission: (admission: Omit<AdmissionApplication, 'id' | 'applicationNo' | 'submissionDate'>) => void;
  updateAdmissionStatus: (id: string, status: AdmissionApplication['status']) => void;
  enrollApplicant: (id: string, classId: string) => void;

  // Communications
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'date'>) => void;
  deleteAnnouncement: (id: string) => void;

  // Study Materials
  addStudyMaterial: (material: Omit<StudyMaterial, 'id' | 'uploadedDate'>) => void;

  // Timetable
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  deleteTimetableSlot: (id: string) => void;

  // AI Helpers
  generateAiReportComment: (params: {
    studentName: string;
    gradeLevel: string;
    subject?: string;
    marks?: number;
    attendance?: number;
    strengths?: string;
    weaknesses?: string;
    tone?: string;
  }) => Promise<string>;

  generateAiAnnouncement: (params: {
    title: string;
    topic: string;
    targetAudience: string;
    urgency: string;
    eventDate?: string;
    keyDetails?: string;
  }) => Promise<string>;

  generateAiLessonPlan: (params: {
    subject: string;
    gradeLevel: string;
    topic: string;
    duration?: string;
    learningObjectives?: string;
  }) => Promise<string>;

  // Toasts
  toasts: Toast[];
  showToast: (type: Toast['type'], title: string, message: string) => void;
  dismissToast: (id: string) => void;
  removeToast: (id: string) => void;

  // Reset to default data
  resetAllData: () => void;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from local storage or mock data with safe parsing
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ssh_currentUser');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_USERS[0]; // Default to Admin
  });

  const [settings, setSettings] = useState<SchoolSettings>(() => {
    const saved = localStorage.getItem('ssh_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_SCHOOL_SETTINGS;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('ssh_students');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_STUDENTS;
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('ssh_teachers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_TEACHERS;
  });

  const [parents, setParents] = useState<Parent[]>(() => {
    const saved = localStorage.getItem('ssh_parents');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_PARENTS;
  });

  const [classes, setClasses] = useState<SchoolClass[]>(() => {
    const saved = localStorage.getItem('ssh_classes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_CLASSES;
  });

  const [subjects] = useState<Subject[]>(INITIAL_SUBJECTS);

  const [reportCards, setReportCards] = useState<ReportCard[]>(() => {
    const saved = localStorage.getItem('ssh_reportCards');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_REPORT_CARDS;
  });

  const [invoices, setInvoices] = useState<FeeInvoice[]>(() => {
    const saved = localStorage.getItem('ssh_invoices');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_INVOICES;
  });

  const [attendance, setAttendance] = useState<DailyAttendance[]>(() => {
    const saved = localStorage.getItem('ssh_attendance');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_ATTENDANCE;
  });

  const [timetable, setTimetable] = useState<TimetableSlot[]>(() => {
    const saved = localStorage.getItem('ssh_timetable');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_TIMETABLE;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem('ssh_announcements');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_ANNOUNCEMENTS;
  });

  const [admissions, setAdmissions] = useState<AdmissionApplication[]>(() => {
    const saved = localStorage.getItem('ssh_admissions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_ADMISSIONS;
  });

  const [studyMaterials, setStudyMaterials] = useState<StudyMaterial[]>(() => {
    const saved = localStorage.getItem('ssh_studyMaterials');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return INITIAL_STUDY_MATERIALS;
  });

  const [activeChildId, setActiveChildId] = useState<string>("std-101");
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sync to LocalStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ssh_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('ssh_currentUser');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('ssh_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('ssh_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('ssh_reportCards', JSON.stringify(reportCards));
  }, [reportCards]);

  useEffect(() => {
    localStorage.setItem('ssh_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('ssh_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('ssh_admissions', JSON.stringify(admissions));
  }, [admissions]);

  // Toast Helpers
  const showToast = (type: Toast['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Auth Operations
  const currentRole: UserRole = currentUser?.role || 'admin';
  const isAuthenticated = currentUser !== null;

  const loginAs = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'parent' && user.studentIds && user.studentIds.length > 0) {
      setActiveChildId(user.studentIds[0]);
    }
    showToast('success', `Welcome, ${user.name}`, `Signed in to ${user.role.toUpperCase()} Portal.`);
  };

  const loginWithCredentials = (email: string, role?: UserRole): boolean => {
    const found = INITIAL_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      loginAs(found);
      return true;
    }
    // Fallback: match by role
    if (role) {
      const byRole = INITIAL_USERS.find(u => u.role === role);
      if (byRole) {
        loginAs(byRole);
        return true;
      }
    }
    // Create transient user
    const newUser: User = {
      id: `usr-custom-${Date.now()}`,
      name: email.split('@')[0].replace('.', ' '),
      email,
      role: role || 'admin',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      title: `${role ? role.toUpperCase() : 'USER'} Member`,
    };
    loginAs(newUser);
    return true;
  };

  const switchRole = (role: UserRole) => {
    const targetUser = INITIAL_USERS.find(u => u.role === role);
    if (targetUser) {
      loginAs(targetUser);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('info', 'Logged Out', 'You have securely signed out.');
  };

  const getActiveChild = (): Student | undefined => {
    return students.find(s => s.id === activeChildId) || students[0];
  };

  const updateSettings = (newSettings: Partial<SchoolSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('ssh_settings', JSON.stringify(updated));
      return updated;
    });
    showToast('success', 'Settings Updated', 'School configurations updated successfully.');
  };

  // Student Operations
  const addStudent = (studentData: Omit<Student, 'id' | 'admissionNo' | 'feeBalance' | 'attendanceRate'>): Student => {
    const seq = students.length + 100;
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now()}`,
      admissionNo: `GIA-2026-${seq.toString().padStart(4, '0')}`,
      feeBalance: studentData.totalFees || 1800,
      attendanceRate: 100,
      status: 'Active',
    };
    setStudents(prev => [newStudent, ...prev]);
    
    // Auto generate initial invoice for the new student
    const newInvoice: FeeInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNo: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      studentId: newStudent.id,
      studentName: `${newStudent.firstName} ${newStudent.lastName}`,
      admissionNo: newStudent.admissionNo,
      className: newStudent.className,
      title: `${settings.currentTerm} Enrollment & Tuition Fee`,
      term: settings.currentTerm,
      academicYear: settings.academicYear,
      amount: newStudent.totalFees,
      paidAmount: 0,
      balance: newStudent.totalFees,
      dueDate: "2026-09-30",
      issueDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
      items: [
        { id: `item-1-${Date.now()}`, name: "Core Academic Tuition", amount: newStudent.totalFees * 0.7 },
        { id: `item-2-${Date.now()}`, name: "Digital Labs & Library", amount: newStudent.totalFees * 0.2 },
        { id: `item-3-${Date.now()}`, name: "Student Health & Activity", amount: newStudent.totalFees * 0.1 },
      ],
      payments: [],
    };
    setInvoices(prev => [newInvoice, ...prev]);

    showToast('success', 'Student Enrolled', `${newStudent.firstName} ${newStudent.lastName} registered successfully.`);
    return newStudent;
  };

  const updateStudent = (id: string, data: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
    showToast('success', 'Student Updated', 'Student profile details updated.');
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    showToast('info', 'Record Removed', 'Student record removed from active roster.');
  };

  // Teacher Operations
  const addTeacher = (teacherData: Omit<Teacher, 'id' | 'staffId'>): Teacher => {
    const seq = teachers.length + 10;
    const newTeacher: Teacher = {
      ...teacherData,
      id: `tch-${Date.now()}`,
      staffId: `STF-2026-${seq}`,
    };
    setTeachers(prev => [newTeacher, ...prev]);
    showToast('success', 'Teacher Added', `${newTeacher.name} appointed to faculty.`);
    return newTeacher;
  };

  const updateTeacher = (id: string, data: Partial<Teacher>) => {
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
    showToast('success', 'Staff Updated', 'Teacher details saved.');
  };

  // Academics Operations
  const saveReportCard = (reportCard: ReportCard) => {
    setReportCards(prev => {
      const idx = prev.findIndex(r => r.id === reportCard.id || (r.studentId === reportCard.studentId && r.term === reportCard.term));
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = reportCard;
        return copy;
      }
      return [reportCard, ...prev];
    });
    showToast('success', 'Report Card Saved', `Official marks and remarks saved for ${reportCard.studentName}.`);
  };

  const getStudentReportCard = (studentId: string, term = settings.currentTerm): ReportCard | undefined => {
    return reportCards.find(r => r.studentId === studentId && (r.term === term || !term)) || reportCards.find(r => r.studentId === studentId);
  };

  // Attendance
  const recordAttendance = (classId: string, date: string, records: { studentId: string; status: AttendanceStatus; note?: string }[]) => {
    const currentClass = classes.find(c => c.id === classId);
    const presentCount = records.filter(r => (r.status || '').toLowerCase() === 'present').length;
    const absentCount = records.filter(r => (r.status || '').toLowerCase() === 'absent').length;
    const lateCount = records.filter(r => (r.status || '').toLowerCase() === 'late').length;
    const excusedCount = records.filter(r => (r.status || '').toLowerCase() === 'excused').length;

    const classStudents = students.filter(s => s.classId === classId);
    const entries: AttendanceEntry[] = records.map(r => {
      const s = classStudents.find(std => std.id === r.studentId);
      const st = (r.status || '').toLowerCase();
      const normStatus: AttendanceEntry['status'] =
        st === 'absent' ? 'Absent' :
        st === 'late' ? 'Late' :
        st === 'excused' ? 'Excused' : 'Present';
      return {
        studentId: r.studentId,
        studentName: s ? `${s.firstName} ${s.lastName}` : r.studentId,
        admissionNo: s?.admissionNo || '',
        status: normStatus,
        remarks: r.note || '',
      };
    });

    const newAttendance: DailyAttendance = {
      id: `att-${classId}-${date}`,
      date,
      classId,
      className: currentClass?.name || 'Class',
      takenBy: currentUser?.name || 'Class Teacher',
      records,
      entries,
      totalStudents: records.length,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
    };

    setAttendance(prev => {
      const filtered = (prev || []).filter(a => !(a.classId === classId && a.date === date));
      return [newAttendance, ...filtered];
    });

    // Recalculate attendance rates for students
    setStudents(prev => prev.map(s => {
      const studentRecords = (attendance || []).flatMap(a => (a.records || []).filter(r => r && r.studentId === s.id));
      const match = records.find(r => r.studentId === s.id);
      if (match) {
        studentRecords.push(match);
      }
      if (studentRecords.length === 0) return s;
      const presentTotal = studentRecords.filter(r => {
        const st = (r.status || '').toLowerCase();
        return st === 'present' || st === 'late' || st === 'excused';
      }).length;
      const rate = Math.round((presentTotal / studentRecords.length) * 1000) / 10;
      return { ...s, attendanceRate: rate };
    }));

    showToast('success', 'Attendance Recorded', `Class attendance marked for ${records.length} students on ${date}.`);
  };

  const saveAttendanceRecord = (record: AttendanceRecord) => {
    if (record.classId && record.date) {
      const formattedRecords = (record.entries || []).map(e => ({
        studentId: e.studentId,
        status: (e.status.toLowerCase() as AttendanceStatus),
        note: e.remarks || e.note,
      }));
      recordAttendance(record.classId, record.date, formattedRecords);
    }
  };

  const getAttendanceForDate = (classId: string, date: string): DailyAttendance | undefined => {
    return (attendance || []).find(a => a.classId === classId && a.date === date);
  };

  // Payments & Fees
  const recordPayment = (invoiceId: string, amount: number, method: PaymentRecord['method'], referenceNo: string, notes?: string) => {
    const paymentNo = `RCT-${Math.floor(10000 + Math.random() * 90000)}`;
    const newPayment: PaymentRecord = {
      id: `pmt-${Date.now()}`,
      paymentNo,
      date: new Date().toISOString().split('T')[0],
      amount,
      method,
      referenceNo: referenceNo || `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      recordedBy: currentUser?.name || 'Online Portal',
      notes,
    };

    let targetStudentId = '';
    let updatedBalance = 0;

    setInvoices(prev => prev.map(inv => {
      if (inv.id === invoiceId) {
        targetStudentId = inv.studentId;
        const newPaid = inv.paidAmount + amount;
        const newBal = Math.max(0, inv.amount - newPaid);
        updatedBalance = newBal;
        const newStatus: FeeInvoice['status'] = newBal === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';

        return {
          ...inv,
          paidAmount: newPaid,
          balance: newBal,
          status: newStatus,
          payments: [newPayment, ...inv.payments],
        };
      }
      return inv;
    }));

    // Update Student fee balance
    if (targetStudentId) {
      setStudents(prev => prev.map(s => {
        if (s.id === targetStudentId) {
          return { ...s, feeBalance: updatedBalance };
        }
        return s;
      }));
    }

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      /* ignore if canvas not loaded */
    }

    showToast('success', 'Payment Successful', `Receipt ${paymentNo} issued for ${settings.currencySymbol}${amount}. Balance: ${settings.currencySymbol}${updatedBalance}`);
  };

  const createInvoice = (invData: Omit<FeeInvoice, 'id' | 'invoiceNo' | 'paidAmount' | 'balance' | 'payments' | 'status'>): FeeInvoice => {
    const newInv: FeeInvoice = {
      ...invData,
      id: `inv-${Date.now()}`,
      invoiceNo: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      paidAmount: 0,
      balance: invData.amount,
      status: 'Pending',
      payments: [],
    };
    setInvoices(prev => [newInv, ...prev]);
    showToast('success', 'Invoice Generated', `Invoice ${newInv.invoiceNo} dispatched to ${newInv.studentName}.`);
    return newInv;
  };

  // Admissions
  const addAdmission = (admData: Omit<AdmissionApplication, 'id' | 'applicationNo' | 'submissionDate'>) => {
    const studentName = admData.studentName || admData.applicantName || 'Applicant';
    const newAdm: AdmissionApplication = {
      ...admData,
      id: `adm-${Date.now()}`,
      applicationNo: `APP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      studentName,
      applicantName: studentName,
      submissionDate: new Date().toISOString().split('T')[0],
      status: admData.status || 'New',
    };
    setAdmissions(prev => [newAdm, ...(prev || [])]);
    showToast('success', 'Application Submitted', `Application ${newAdm.applicationNo} received.`);
  };

  const updateAdmissionStatus = (id: string, status: AdmissionApplication['status']) => {
    setAdmissions(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    showToast('info', 'Application Updated', `Status changed to ${status}.`);
  };

  const enrollApplicant = (id: string, classId: string) => {
    const app = admissions.find(a => a.id === id);
    const targetClass = classes.find(c => c.id === classId) || classes[0];
    if (!app) return;

    const names = app.studentName.split(' ');
    const firstName = names[0];
    const lastName = names.slice(1).join(' ') || 'Student';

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
      address: 'Enrolled via Online Admissions',
      bloodGroup: 'O+',
      photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      totalFees: 1800,
      status: 'Active',
      enrolledDate: new Date().toISOString().split('T')[0],
      emergencyContact: `${app.parentName} (${app.parentPhone})`,
    });

    updateAdmissionStatus(id, 'Enrolled');
  };

  // Communications
  const addAnnouncement = (annData: Omit<Announcement, 'id' | 'date'>) => {
    const newAnn: Announcement = {
      ...annData,
      id: `ann-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setAnnouncements(prev => [newAnn, ...prev]);
    showToast('success', 'Announcement Published', `Circular "${newAnn.title}" dispatched to ${newAnn.targetAudience}.`);
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    showToast('info', 'Announcement Deleted', 'Circular removed from board.');
  };

  // Study Materials
  const addStudyMaterial = (matData: Omit<StudyMaterial, 'id' | 'uploadedDate'>) => {
    const newMat: StudyMaterial = {
      ...matData,
      id: `sm-${Date.now()}`,
      uploadedDate: new Date().toISOString().split('T')[0],
    };
    setStudyMaterials(prev => [newMat, ...prev]);
    showToast('success', 'Study Material Uploaded', `"${newMat.title}" is now available to students.`);
  };

  // Timetable
  const addTimetableSlot = (slotData: Omit<TimetableSlot, 'id'>) => {
    const newSlot: TimetableSlot = {
      ...slotData,
      id: `tt-${Date.now()}`,
    };
    setTimetable(prev => [...prev, newSlot]);
    showToast('success', 'Timetable Updated', `Added ${newSlot.subject} on ${newSlot.day}.`);
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable(prev => prev.filter(s => s.id !== id));
    showToast('info', 'Slot Removed', 'Timetable slot removed.');
  };

  // AI Helpers
  const generateAiReportComment = async (params: {
    studentName: string;
    gradeLevel: string;
    subject?: string;
    marks?: number;
    attendance?: number;
    strengths?: string;
    weaknesses?: string;
    tone?: string;
  }): Promise<string> => {
    try {
      const res = await fetch('/api/ai/report-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data.remark || `${params.studentName} has demonstrated steady effort and positive enthusiasm this term.`;
    } catch (e) {
      console.error(e);
      return `${params.studentName} has shown consistent academic dedication and strong character throughout this academic term.`;
    }
  };

  const generateAiAnnouncement = async (params: {
    title: string;
    topic: string;
    targetAudience: string;
    urgency: string;
    eventDate?: string;
    keyDetails?: string;
  }): Promise<string> => {
    try {
      const res = await fetch('/api/ai/announcement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data.announcement || `Official announcement regarding ${params.topic} for ${params.targetAudience}.`;
    } catch (e) {
      console.error(e);
      return `Dear ${params.targetAudience},\n\nWe would like to bring to your attention details regarding ${params.topic}.\n\nWarm regards,\nSchool Administration`;
    }
  };

  const generateAiLessonPlan = async (params: {
    subject: string;
    gradeLevel: string;
    topic: string;
    duration?: string;
    learningObjectives?: string;
  }): Promise<string> => {
    try {
      const res = await fetch('/api/ai/lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data.markdownPlan || `### Lesson Plan: ${params.topic}\n- **Grade**: ${params.gradeLevel}\n- **Objectives**: Review core concepts and solve sample problems.`;
    } catch (e) {
      console.error(e);
      return `Lesson plan generated for ${params.topic} (${params.subject}).`;
    }
  };

  const resetAllData = () => {
    localStorage.clear();
    setSettings(INITIAL_SCHOOL_SETTINGS);
    setStudents(INITIAL_STUDENTS);
    setTeachers(INITIAL_TEACHERS);
    setParents(INITIAL_PARENTS);
    setClasses(INITIAL_CLASSES);
    setReportCards(INITIAL_REPORT_CARDS);
    setInvoices(INITIAL_INVOICES);
    setAttendance(INITIAL_ATTENDANCE);
    setTimetable(INITIAL_TIMETABLE);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setAdmissions(INITIAL_ADMISSIONS);
    setStudyMaterials(INITIAL_STUDY_MATERIALS);
    setCurrentUser(INITIAL_USERS[0]);
    showToast('info', 'System Reset', 'All school databases restored to initial state.');
  };

  return (
    <SchoolContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated,
        loginAs,
        loginWithCredentials,
        switchRole,
        logout,
        users: INITIAL_USERS,
        activeChildId,
        setActiveChildId,
        getActiveChild,
        settings,
        updateSettings,
        students,
        teachers,
        parents,
        classes,
        subjects,
        reportCards,
        invoices,
        attendance,
        timetable,
        announcements,
        admissions,
        studyMaterials,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        saveReportCard,
        getStudentReportCard,
        recordAttendance,
        saveAttendanceRecord,
        getAttendanceForDate,
        recordPayment,
        createInvoice,
        addAdmission,
        updateAdmissionStatus,
        enrollApplicant,
        addAnnouncement,
        deleteAnnouncement,
        addStudyMaterial,
        addTimetableSlot,
        deleteTimetableSlot,
        generateAiReportComment,
        generateAiAnnouncement,
        generateAiLessonPlan,
        toasts,
        showToast,
        dismissToast,
        removeToast: dismissToast,
        resetAllData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
