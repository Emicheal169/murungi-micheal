import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { ReportCard, GradeItem } from '../../types';
import {
  GraduationCap,
  Award,
  Sparkles,
  Printer,
  Download,
  Save,
  CheckCircle2,
  Calendar,
  UserCheck,
  BookOpen,
  Edit3,
  Search
} from 'lucide-react';

export const AcademicsView: React.FC = () => {
  const {
    students,
    classes,
    subjects,
    reportCards,
    saveReportCard,
    settings,
    currentRole,
    currentUser,
    generateAiReportComment,
    getActiveChild,
  } = useSchool();

  const activeChild = getActiveChild() || students[0];
  const defaultStudentId = currentRole === 'student'
    ? (currentUser?.studentId || students[0].id)
    : currentRole === 'parent'
    ? activeChild.id
    : students[0].id;

  const [selectedStudentId, setSelectedStudentId] = useState<string>(defaultStudentId);
  const [activeTab, setActiveTab] = useState<'reportCard' | 'gradebook'>('reportCard');
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiTone, setAiTone] = useState<string>('Encouraging & Constructive');

  // Selected Student
  const currentStudent = students.find(s => s.id === selectedStudentId) || students[0];
  const existingReport = reportCards.find(r => r.studentId === currentStudent.id);

  // Editable Report Card State
  const [draftGrades, setDraftGrades] = useState<GradeItem[]>(() => {
    if (existingReport) return existingReport.grades;
    return subjects.map(s => ({
      subjectId: s.id,
      subjectName: s.name,
      code: s.code,
      marks: 85,
      maxMarks: 100,
      gradeLetter: 'A',
      points: 4.0,
      remarks: 'Good understanding and engagement.',
      teacherName: s.leadTeacher,
      competencyLevel: 'Meeting Expectations',
    }));
  });

  const [teacherRemark, setTeacherRemark] = useState<string>(
    existingReport?.classTeacherRemark || `${currentStudent.firstName} has maintained strong diligence and character this term.`
  );
  const [principalRemark, setPrincipalRemark] = useState<string>(
    existingReport?.principalRemark || 'Commendable performance. Keep aiming for highest academic distinction.'
  );

  // When selected student changes, reload report data
  const handleStudentSelect = (stdId: string) => {
    setSelectedStudentId(stdId);
    const rep = reportCards.find(r => r.studentId === stdId);
    if (rep) {
      setDraftGrades(rep.grades);
      setTeacherRemark(rep.classTeacherRemark);
      setPrincipalRemark(rep.principalRemark);
    } else {
      setDraftGrades(subjects.map(s => ({
        subjectId: s.id,
        subjectName: s.name,
        code: s.code,
        marks: 85,
        maxMarks: 100,
        gradeLetter: 'A',
        points: 4.0,
        remarks: 'Active class contribution and regular lab work.',
        teacherName: s.leadTeacher,
        competencyLevel: 'Meeting Expectations',
      })));
      const std = students.find(s => s.id === stdId);
      setTeacherRemark(`${std?.firstName || 'Student'} shows great promise and disciplined application.`);
    }
  };

  // Update a grade item score
  const handleGradeChange = (index: number, newMarks: number) => {
    const updated = [...draftGrades];
    const m = Math.min(100, Math.max(0, newMarks));
    let letter = 'F';
    let pts = 0;
    let comp: GradeItem['competencyLevel'] = 'Below Expectations';

    if (m >= 90) { letter = 'A+'; pts = 4.0; comp = 'Exceeding Expectations'; }
    else if (m >= 80) { letter = 'A'; pts = 3.7; comp = 'Exceeding Expectations'; }
    else if (m >= 70) { letter = 'B'; pts = 3.0; comp = 'Meeting Expectations'; }
    else if (m >= 60) { letter = 'C'; pts = 2.0; comp = 'Approaching Expectations'; }
    else if (m >= 50) { letter = 'D'; pts = 1.0; comp = 'Below Expectations'; }

    updated[index] = {
      ...updated[index],
      marks: m,
      gradeLetter: letter,
      points: pts,
      competencyLevel: comp,
    };
    setDraftGrades(updated);
  };

  // Calculations
  const totalScore = draftGrades.reduce((sum, g) => sum + g.marks, 0);
  const maxPossible = draftGrades.length * 100;
  const percentage = maxPossible > 0 ? Math.round((totalScore / maxPossible) * 1000) / 10 : 0;
  const avgGpa = draftGrades.length > 0
    ? Math.round((draftGrades.reduce((sum, g) => sum + g.points, 0) / draftGrades.length) * 100) / 100
    : 3.5;

  const handleSaveReport = () => {
    const newReport: ReportCard = {
      id: existingReport?.id || `rep-${currentStudent.id}`,
      studentId: currentStudent.id,
      studentName: `${currentStudent.firstName} ${currentStudent.lastName}`,
      admissionNo: currentStudent.admissionNo,
      className: currentStudent.className,
      term: settings.currentTerm,
      academicYear: settings.academicYear,
      grades: draftGrades,
      totalMarks: totalScore,
      maxPossibleMarks: maxPossible,
      percentage,
      gpa: avgGpa,
      position: existingReport?.position || 2,
      totalStudents: 28,
      attendancePercentage: currentStudent.attendanceRate,
      classTeacherRemark: teacherRemark,
      principalRemark: principalRemark,
      dateGenerated: new Date().toISOString().split('T')[0],
      status: 'Published',
    };
    saveReportCard(newReport);
  };

  const handleGenerateAiRemark = async () => {
    setIsGeneratingAi(true);
    try {
      const strengths = draftGrades.filter(g => g.marks >= 85).map(g => g.subjectName).join(', ');
      const weaknesses = draftGrades.filter(g => g.marks < 75).map(g => g.subjectName).join(', ');
      
      const remark = await generateAiReportComment({
        studentName: `${currentStudent.firstName} ${currentStudent.lastName}`,
        gradeLevel: currentStudent.className,
        marks: percentage,
        attendance: currentStudent.attendanceRate,
        strengths: strengths || 'General STEM and analytical comprehension',
        weaknesses: weaknesses || 'Time discipline in long-form essays',
        tone: aiTone,
      });

      setTeacherRemark(remark);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="academics-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-600" />
            <span>Academic Performance & Official Report Card Studio</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Record subject exam results, generate AI-assisted teacher remarks, and print official report cards.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2">
          {(currentRole === 'admin' || currentRole === 'teacher') && (
            <button
              onClick={handleSaveReport}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save & Publish Report</span>
            </button>
          )}
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Student Selection Bar (If admin or teacher) */}
      {(currentRole === 'admin' || currentRole === 'teacher') && (
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Select Student:</span>
            <select
              value={selectedStudentId}
              onChange={(e) => handleStudentSelect(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} ({s.className} - {s.admissionNo})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Curriculum:</span>
            <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              {settings.curriculumType}
            </span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* OFFICIAL REPORT CARD SHEET (High Print Quality) */}
      {/* ======================================================== */}
      <div id="printable-report-card" className="bg-white rounded-3xl border-2 border-slate-200 shadow-lg p-6 sm:p-10 space-y-6 max-w-4xl mx-auto">
        
        {/* School Letterhead Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b-2 border-slate-800 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-900 to-slate-900 text-white flex items-center justify-center font-bold text-xl shadow-md">
              <GraduationCap className="w-9 h-9 text-indigo-300" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight uppercase">
                {settings.schoolName}
              </h1>
              <p className="text-xs font-semibold text-indigo-700 italic mt-0.5">"{settings.schoolMotto}"</p>
              <p className="text-[11px] text-slate-500 mt-1">{settings.address} • Phone: {settings.phone}</p>
            </div>
          </div>

          <div className="text-center sm:text-right bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">OFFICIAL TRANSCRIPT</p>
            <p className="text-sm font-black text-indigo-900 mt-0.5">{settings.currentTerm}</p>
            <p className="text-xs text-slate-600 font-semibold">{settings.academicYear}</p>
          </div>
        </div>

        {/* Student Profile Block */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">Learner Name</span>
            <span className="font-bold text-slate-900 text-sm">{currentStudent.firstName} {currentStudent.lastName}</span>
          </div>
          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">Admission Number</span>
            <span className="font-mono font-bold text-slate-800">{currentStudent.admissionNo}</span>
          </div>
          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">Class & Stream</span>
            <span className="font-bold text-slate-800">{currentStudent.className}</span>
          </div>
          <div>
            <span className="text-slate-400 font-medium block text-[10px] uppercase">Term Attendance</span>
            <span className="font-bold text-emerald-600">{currentStudent.attendanceRate}%</span>
          </div>
        </div>

        {/* Subjects & Marks Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border border-slate-200">
            <thead>
              <tr className="bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3 border border-slate-700">Code</th>
                <th className="py-2.5 px-3 border border-slate-700">Subject Discipline</th>
                <th className="py-2.5 px-3 border border-slate-700 text-center">Score / 100</th>
                <th className="py-2.5 px-3 border border-slate-700 text-center">Grade</th>
                <th className="py-2.5 px-3 border border-slate-700 text-center">GPA Pts</th>
                <th className="py-2.5 px-3 border border-slate-700">Educator Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs text-slate-800">
              {draftGrades.map((grade, idx) => (
                <tr key={grade.subjectId} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-600 border border-slate-200">
                    {grade.code}
                  </td>
                  <td className="py-2.5 px-3 font-bold border border-slate-200">
                    {grade.subjectName}
                  </td>
                  <td className="py-2.5 px-3 text-center border border-slate-200">
                    {(currentRole === 'admin' || currentRole === 'teacher') ? (
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={grade.marks}
                        onChange={(e) => handleGradeChange(idx, Number(e.target.value))}
                        className="w-16 px-1.5 py-0.5 text-center font-bold text-indigo-700 bg-slate-50 border border-slate-300 rounded-md"
                      />
                    ) : (
                      <span className="font-bold text-slate-900">{grade.marks}%</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center font-black text-slate-900 border border-slate-200">
                    <span className={`px-2 py-0.5 rounded-md ${
                      grade.gradeLetter.startsWith('A') ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {grade.gradeLetter}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold text-indigo-700 border border-slate-200">
                    {grade.points.toFixed(1)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 border border-slate-200 italic">
                    {grade.remarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-indigo-900 text-white rounded-2xl shadow-inner">
          <div className="text-center sm:text-left">
            <span className="text-[10px] text-indigo-300 font-semibold uppercase">Total Aggregate</span>
            <p className="text-xl font-extrabold">{totalScore} / {maxPossible}</p>
          </div>
          <div className="text-center sm:text-left">
            <span className="text-[10px] text-indigo-300 font-semibold uppercase">Mean Percentage</span>
            <p className="text-xl font-extrabold">{percentage}%</p>
          </div>
          <div className="text-center sm:text-left">
            <span className="text-[10px] text-indigo-300 font-semibold uppercase">Cumulative GPA</span>
            <p className="text-xl font-extrabold text-amber-400">{avgGpa.toFixed(2)} / 4.00</p>
          </div>
          <div className="text-center sm:text-left">
            <span className="text-[10px] text-indigo-300 font-semibold uppercase">Class Stream Standing</span>
            <p className="text-xl font-extrabold text-emerald-400">Position #{existingReport?.position || 2} of 28</p>
          </div>
        </div>

        {/* Narrative Remarks Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          
          {/* Class Teacher Remark with AI Assistant Button */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-indigo-600" /> Class Teacher's Appraisal
              </h4>
              
              {(currentRole === 'admin' || currentRole === 'teacher') && (
                <button
                  onClick={handleGenerateAiRemark}
                  disabled={isGeneratingAi}
                  className="px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-100 hover:bg-indigo-200 rounded-lg transition-colors flex items-center gap-1"
                  title="Generate with Gemini AI"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAi ? 'animate-spin' : ''}`} />
                  <span>{isGeneratingAi ? 'AI Drafting...' : 'AI Suggest'}</span>
                </button>
              )}
            </div>

            {(currentRole === 'admin' || currentRole === 'teacher') ? (
              <textarea
                value={teacherRemark}
                onChange={(e) => setTeacherRemark(e.target.value)}
                rows={3}
                className="w-full p-2.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 leading-relaxed font-sans"
              />
            ) : (
              <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-100">
                "{teacherRemark}"
              </p>
            )}
            <p className="text-[10px] text-slate-400 text-right">Lead: Mr. James Ochieng (Signature on file)</p>
          </div>

          {/* Principal Remark & Official Seal */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Principal's Endorsement</h4>
              {(currentRole === 'admin') ? (
                <textarea
                  value={principalRemark}
                  onChange={(e) => setPrincipalRemark(e.target.value)}
                  rows={3}
                  className="w-full p-2.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 leading-relaxed mt-2"
                />
              ) : (
                <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-100 mt-2">
                  "{principalRemark}"
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[10px] text-slate-500">
              <span>Verified: Dr. Arthur Vance, Ph.D.</span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                ✓ Validated Official Seal
              </span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
