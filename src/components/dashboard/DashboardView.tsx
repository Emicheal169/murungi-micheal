import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import { NavTab } from '../layout/Sidebar';
import {
  Users,
  GraduationCap,
  CreditCard,
  CalendarCheck,
  Award,
  Sparkles,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Download
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
  onOpenAiTools: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onOpenAiTools }) => {
  const {
    currentUser,
    currentRole,
    settings,
    students,
    teachers,
    classes,
    invoices,
    attendance,
    timetable,
    announcements,
    admissions,
    reportCards,
    getActiveChild,
    studyMaterials
  } = useSchool();

  // Financial Stats
  const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.amount, 0);
  const totalPaid = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
  const totalOutstanding = totalInvoiced - totalPaid;
  const collectionRate = totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;

  // Attendance Stats
  const avgAttendance = students.length > 0
    ? Math.round((students.reduce((acc, s) => acc + s.attendanceRate, 0) / students.length) * 10) / 10
    : 96.5;

  // Active Child for parent
  const activeChild = getActiveChild() || students[0];
  const childReportCard = reportCards.find(r => r.studentId === activeChild?.id);
  const childInvoices = invoices.filter(i => i.studentId === activeChild?.id);
  const childBalance = childInvoices.reduce((acc, inv) => acc + inv.balance, 0);

  // Student specific data for student role
  const loggedStudent = students.find(s => s.id === currentUser?.studentId) || students[0];
  const studentReport = reportCards.find(r => r.studentId === loggedStudent?.id);

  // Today's Day for timetable
  const todayDayName = 'Monday'; // Default Monday for rich preview
  const todayClasses = timetable.filter(t => t.day === todayDayName);

  return (
    <div id="dashboard-view" className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="p-6 bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl text-white shadow-xl shadow-indigo-900/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs text-xs font-semibold text-indigo-200 border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>{settings.currentTerm}</span> • <span>{settings.academicYear}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser?.name} 👋
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200 max-w-xl">
            {currentRole === 'admin' && 'Here is your campus governance overview, real-time fee balances, and daily attendance logs.'}
            {currentRole === 'teacher' && `Managing your assigned classes, subject curriculum, and smart academic report remarks.`}
            {currentRole === 'parent' && `Tracking academic progress, attendance log, and fee invoicing for ${activeChild?.firstName}.`}
            {currentRole === 'student' && `Access your class schedule, revision handouts, and official term grade performance.`}
          </p>
        </div>

        {/* Action button */}
        <div className="relative z-10 flex flex-wrap gap-2.5">
          <button
            onClick={onOpenAiTools}
            className="px-4 py-2.5 bg-white text-indigo-900 hover:bg-indigo-50 text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
            <span>AI Co-Pilot</span>
          </button>
          {currentRole === 'parent' && childBalance > 0 && (
            <button
              onClick={() => onNavigate('finance')}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
            >
              <DollarSign className="w-4 h-4" />
              <span>Pay Fees ({settings.currencySymbol}{childBalance})</span>
            </button>
          )}
          {currentRole === 'teacher' && (
            <button
              onClick={() => onNavigate('attendance')}
              className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-1.5"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Take Attendance</span>
            </button>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. ADMIN ROLE DASHBOARD METRICS */}
      {/* ======================================================== */}
      {currentRole === 'admin' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Total Students */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enrolled</span>
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">{students.length}</p>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                <span>Across {classes.length} Streams</span>
                <button onClick={() => onNavigate('people')} className="text-indigo-600 font-semibold hover:underline">
                  View List →
                </button>
              </div>
            </div>

            {/* Total Faculty */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Faculty & Staff</span>
                <div className="p-2 bg-violet-50 text-violet-600 rounded-xl">
                  <GraduationCap className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">{teachers.length}</p>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                <span>100% Certified</span>
                <button onClick={() => onNavigate('people')} className="text-violet-600 font-semibold hover:underline">
                  Faculty Roster →
                </button>
              </div>
            </div>

            {/* Fee Collection */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Collected Revenue</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CreditCard className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">{settings.currencySymbol}{totalPaid.toLocaleString()}</p>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> {collectionRate}% Collected
                </span>
                <span className="text-slate-400">Bal: {settings.currencySymbol}{totalOutstanding.toLocaleString()}</span>
              </div>
            </div>

            {/* Average Attendance */}
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Campus Attendance</span>
                <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
                  <CalendarCheck className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">{avgAttendance}%</p>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                <span className="text-sky-600 font-medium">Daily register active</span>
                <button onClick={() => onNavigate('attendance')} className="text-sky-600 font-semibold hover:underline">
                  Log Sheet →
                </button>
              </div>
            </div>

          </div>

          {/* Quick Actions Grid */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Administrative Quick Actions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <button
                onClick={() => onNavigate('people')}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 transition-all text-left group"
              >
                <Users className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-900 mt-2">Manage Students</p>
                <p className="text-[11px] text-slate-500">Roster & profiles</p>
              </button>

              <button
                onClick={() => onNavigate('finance')}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 transition-all text-left group"
              >
                <CreditCard className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-900 mt-2">Collect Fees</p>
                <p className="text-[11px] text-slate-500">Invoices & receipts</p>
              </button>

              <button
                onClick={() => onNavigate('academics')}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-violet-50 border border-slate-200 hover:border-violet-200 transition-all text-left group"
              >
                <Award className="w-5 h-5 text-violet-600 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-900 mt-2">Report Cards</p>
                <p className="text-[11px] text-slate-500">AI remarks & print</p>
              </button>

              <button
                onClick={() => onNavigate('attendance')}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-200 transition-all text-left group"
              >
                <CalendarCheck className="w-5 h-5 text-sky-600 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-900 mt-2">Attendance</p>
                <p className="text-[11px] text-slate-500">Mark daily register</p>
              </button>

              <button
                onClick={() => onNavigate('admissions')}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-all text-left group"
              >
                <Users className="w-5 h-5 text-rose-600 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-900 mt-2">Admissions</p>
                <p className="text-[11px] text-slate-500">{admissions.filter(a => a.status === 'New').length} new applicants</p>
              </button>

              <button
                onClick={() => onNavigate('communications')}
                className="p-3.5 rounded-2xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 transition-all text-left group"
              >
                <FileText className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-900 mt-2">Post Notice</p>
                <p className="text-[11px] text-slate-500">AI Circular drafter</p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. PARENT ROLE DASHBOARD */}
      {/* ======================================================== */}
      {currentRole === 'parent' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Child Profile Card */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4">
              <img
                src={activeChild.photo}
                alt={activeChild.firstName}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-100 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-slate-900 truncate">
                    {activeChild.firstName} {activeChild.lastName}
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100">
                    {activeChild.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{activeChild.className} • Adm: {activeChild.admissionNo}</p>
                <p className="text-xs text-indigo-600 font-semibold mt-1">Class Teacher: Mr. James Ochieng</p>
              </div>
            </div>

            {/* Academic Performance Snapshot */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Term 2 GPA / Result</span>
                <Award className="w-5 h-5 text-amber-500" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-slate-900">
                  {childReportCard ? `${childReportCard.gpa.toFixed(2)} GPA (${childReportCard.percentage}%)` : '89.0% (A)'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Class Rank: <span className="font-bold text-slate-800">#{childReportCard?.position || 2}</span> out of {childReportCard?.totalStudents || 28} Students
                </p>
              </div>
              <button
                onClick={() => onNavigate('academics')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> View Official Report Card →
              </button>
            </div>

            {/* Fee Balance Snapshot */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Term Fee Balance</span>
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="my-2">
                <p className={`text-2xl font-black ${childBalance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {settings.currencySymbol}{childBalance.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {childBalance > 0 ? 'Due by Sept 15, 2026' : '100% Cleared for Term 2'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('finance')}
                className="w-full py-1.5 px-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1 border border-emerald-200"
              >
                <span>{childBalance > 0 ? 'Make Instant Payment' : 'View Payment Receipts'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. TEACHER ROLE DASHBOARD */}
      {/* ======================================================== */}
      {currentRole === 'teacher' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Classes</span>
            <p className="text-2xl font-black text-slate-900 mt-2">2 Classes</p>
            <p className="text-xs text-slate-500 mt-1">Grade 10-A (Lead) & Grade 10-B</p>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Students Taught</span>
            <p className="text-2xl font-black text-slate-900 mt-2">58 Learners</p>
            <p className="text-xs text-indigo-600 font-semibold mt-1">Mathematics & Statistics</p>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Report Comments</span>
            <p className="text-2xl font-black text-indigo-600 mt-2">28 Generated</p>
            <button onClick={onOpenAiTools} className="text-xs text-indigo-600 font-bold hover:underline mt-1">
              Launch AI Comment Assistant →
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. STUDENT ROLE DASHBOARD */}
      {/* ======================================================== */}
      {currentRole === 'student' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">My Current Class</span>
            <p className="text-2xl font-black text-slate-900 mt-2">{loggedStudent.className}</p>
            <p className="text-xs text-slate-500 mt-1">Admission No: {loggedStudent.admissionNo}</p>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attendance Standing</span>
            <p className="text-2xl font-black text-emerald-600 mt-2">{loggedStudent.attendanceRate}%</p>
            <p className="text-xs text-slate-500 mt-1">Top attendance tier</p>
          </div>
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Term 2 Academic Grade</span>
            <p className="text-2xl font-black text-indigo-600 mt-2">{studentReport?.gpa.toFixed(2) || '3.82'} GPA</p>
            <button onClick={() => onNavigate('academics')} className="text-xs text-indigo-600 font-bold hover:underline mt-1">
              View Detailed Mark Sheet →
            </button>
          </div>
        </div>
      )}

      {/* Shared Section: Today's Timetable & School Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Today's Schedule Column */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-base text-slate-900">Today's Class Schedule ({todayDayName})</h3>
            </div>
            <button onClick={() => onNavigate('timetable')} className="text-xs font-bold text-indigo-600 hover:underline">
              Full Timetable →
            </button>
          </div>

          <div className="space-y-2.5">
            {todayClasses.slice(0, 4).map((slot) => (
              <div
                key={slot.id}
                className="p-3.5 bg-slate-50 hover:bg-indigo-50/60 rounded-2xl border border-slate-200 transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="px-2.5 py-1.5 bg-white rounded-xl border border-slate-200 text-center font-bold text-xs text-slate-800 shadow-2xs">
                    <span>{slot.startTime}</span>
                    <span className="block text-[10px] text-slate-400 font-normal">{slot.endTime}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{slot.subject}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{slot.className} • {slot.room}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                    {slot.teacherName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* School Announcements & Circulars Column */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-base text-slate-900">School Noticeboard</h3>
            </div>
            <button onClick={() => onNavigate('communications')} className="text-xs font-bold text-indigo-600 hover:underline">
              View All ({announcements.length}) →
            </button>
          </div>

          <div className="space-y-3">
            {announcements.slice(0, 3).map((ann) => (
              <div key={ann.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    ann.priority === 'High' ? 'bg-rose-50 text-rose-700' : 'bg-indigo-50 text-indigo-700'
                  }`}>
                    {ann.targetAudience} Notice
                  </span>
                  <span className="text-[11px] text-slate-400">{ann.date}</span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">{ann.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
