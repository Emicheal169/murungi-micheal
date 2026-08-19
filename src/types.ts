export type UserRole = 'admin' | 'teacher' | 'parent' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  title?: string;
  studentIds?: string[]; // If parent, IDs of their children
  studentId?: string;    // If student, their own student ID
  classId?: string;      // If teacher (class teacher) or student
  className?: string;
  subjects?: string[];   // If teacher
}

export interface Student {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  classId: string;
  className: string;
  parentId: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  address: string;
  bloodGroup: string;
  photo: string;
  attendanceRate: number;
  feeBalance: number;
  totalFees: number;
  status: 'Active' | 'Suspended' | 'Alumni';
  enrolledDate: string;
  emergencyContact: string;
}

export interface Teacher {
  id: string;
  staffId: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[];
  assignedClassIds: string[];
  assignedClassNames: string[];
  qualification: string;
  joinDate: string;
  photo: string;
  status: 'Active' | 'On Leave';
  roleTitle: string;
}

export interface Parent {
  id: string;
  name: string;
  email: string;
  phone: string;
  occupation: string;
  address: string;
  childrenIds: string[];
  photo: string;
  nationalId: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: string;
  section: string;
  classTeacherId: string;
  classTeacherName: string;
  room: string;
  capacity: number;
  studentCount: number;
  subjects: string[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  department: string;
  credits: number;
  leadTeacher: string;
}

export interface GradeItem {
  subjectId: string;
  subjectName: string;
  code: string;
  marks: number;
  maxMarks: number;
  gradeLetter: string;
  points: number;
  remarks: string;
  teacherName: string;
  competencyLevel?: 'Exceeding Expectations' | 'Meeting Expectations' | 'Approaching Expectations' | 'Below Expectations';
}

export interface ReportCard {
  id: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  term: string;
  academicYear: string;
  grades: GradeItem[];
  totalMarks: number;
  maxPossibleMarks: number;
  percentage: number;
  gpa: number;
  position: number;
  totalStudents: number;
  attendancePercentage: number;
  classTeacherRemark: string;
  principalRemark: string;
  dateGenerated: string;
  status: 'Draft' | 'Published';
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused' | 'Present' | 'Absent' | 'Late' | 'Excused';

export interface AttendanceEntry {
  studentId: string;
  studentName?: string;
  admissionNo?: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  remarks?: string;
  note?: string;
}

export interface AttendanceRecord {
  id?: string;
  studentId?: string;
  studentName?: string;
  admissionNo?: string;
  classId?: string;
  className?: string;
  date?: string;
  takenBy?: string;
  entries?: AttendanceEntry[];
  records?: AttendanceRecord[];
  totalStudents?: number;
  presentCount?: number;
  absentCount?: number;
  lateCount?: number;
  excusedCount?: number;
  status?: AttendanceStatus;
  note?: string;
  remarks?: string;
}

export interface DailyAttendance {
  id: string;
  date: string;
  classId: string;
  className: string;
  takenBy: string;
  records: AttendanceRecord[];
  entries?: AttendanceEntry[];
  totalStudents?: number;
  presentCount?: number;
  absentCount?: number;
  lateCount?: number;
  excusedCount?: number;
}

export interface FeeItem {
  id: string;
  name: string;
  amount: number;
}

export interface PaymentRecord {
  id: string;
  paymentNo: string;
  date: string;
  amount: number;
  method: 'M-Pesa' | 'Credit Card' | 'Bank Transfer' | 'Cash' | 'Cheque';
  referenceNo: string;
  recordedBy: string;
  notes?: string;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  title: string;
  term: string;
  academicYear: string;
  amount: number;
  paidAmount: number;
  balance: number;
  dueDate: string;
  issueDate: string;
  status: 'Paid' | 'Partial' | 'Pending' | 'Overdue';
  items: FeeItem[];
  payments: PaymentRecord[];
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  period?: number;
  startTime: string;
  endTime: string;
  classId: string;
  className: string;
  subject: string;
  teacherId?: string;
  teacherName: string;
  room: string;
}

export interface AdmissionApplication {
  id: string;
  applicationNo: string;
  studentName: string;
  applicantName?: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  applyingForGrade: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  submissionDate: string;
  previousSchool: string;
  status: 'New' | 'Under Review' | 'Interview Scheduled' | 'Accepted' | 'Rejected' | 'Enrolled';
  notes: string;
  academicScore?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: string;
  targetAudience: 'All' | 'Teachers' | 'Parents' | 'Students' | 'Class';
  classId?: string;
  className?: string;
  priority: 'Low' | 'Normal' | 'High' | 'Emergency';
  date: string;
  pinned?: boolean;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  className: string;
  classId: string;
  teacherName: string;
  uploadedDate: string;
  fileSize: string;
  fileType: 'PDF' | 'DOCX' | 'PPT' | 'ZIP' | 'LINK';
  downloadUrl?: string;
  description: string;
}

export interface SchoolSettings {
  schoolName: string;
  schoolMotto: string;
  schoolCode: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  currentTerm: string;
  academicYear: string;
  currencySymbol: string;
  principalName: string;
  curriculumType: 'Standard GPA' | 'CBC (Competency Based)' | 'Percentage / Points';
}
