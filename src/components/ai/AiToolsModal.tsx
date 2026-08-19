import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  Sparkles,
  X,
  Copy,
  Check,
  FileText,
  BookOpen,
  Megaphone,
  GraduationCap,
  Send,
  RefreshCw
} from 'lucide-react';

interface AiToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiToolsModal: React.FC<AiToolsModalProps> = ({ isOpen, onClose }) => {
  const {
    students,
    classes,
    subjects,
    generateAiReportComment,
    generateAiAnnouncement,
    generateAiLessonPlan
  } = useSchool();

  const [activeTool, setActiveTool] = useState<'comments' | 'circulars' | 'lessons'>('comments');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Tool 1: Report Comments State
  const [commentForm, setCommentForm] = useState({
    studentName: students[0] ? `${students[0].firstName} ${students[0].lastName}` : 'Brian Kimani',
    gradeLevel: 'Grade 10-A',
    marks: 88.5,
    attendance: 98,
    strengths: 'Analytical problem solving in Mathematics and dedication during Science lab experiments',
    weaknesses: 'Pacing in essay examinations and handwriting clarity',
    tone: 'Encouraging & Constructive',
  });
  const [generatedComment, setGeneratedComment] = useState<string>('');

  // Tool 2: Circulars State
  const [circularForm, setCircularForm] = useState({
    topic: 'Mid-Term Parent-Teacher Conference & CBC Learning Showcase',
    targetAudience: 'Parents',
    tone: 'Professional & Welcoming',
    keyDetails: 'Friday Oct 14th from 9:00 AM to 3:30 PM in Main Auditorium. Parking on East Gate. Refreshments provided.',
  });
  const [generatedCircular, setGeneratedCircular] = useState<{ title: string; content: string } | null>(null);

  // Tool 3: Lesson Plan State
  const [lessonForm, setLessonForm] = useState({
    subject: 'Biology & Natural Sciences',
    gradeLevel: 'Grade 10',
    topic: 'Cellular Respiration and Energy Transformation',
    duration: '45 Minutes',
    objectives: 'Understand ATP cycle, differentiate aerobic vs anaerobic pathways, analyze yeast fermentation lab.',
  });
  const [generatedLessonPlan, setGeneratedLessonPlan] = useState<string>('');

  if (!isOpen) return null;

  const handleGenerateComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await generateAiReportComment(commentForm);
      setGeneratedComment(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateCircular = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await generateAiAnnouncement(circularForm);
      setGeneratedCircular(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await generateAiLessonPlan(lessonForm);
      setGeneratedLessonPlan(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="ai-tools-modal-overlay" className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-indigo-100 flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 my-auto">
        
        {/* Modal Top Header */}
        <div className="p-5 bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-indigo-300 border border-white/10 shadow-inner">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-base text-white">SmartSchoolsHub AI Co-Pilot Suite</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-500/30 text-indigo-200 rounded-full border border-indigo-400/30 uppercase tracking-wider">
                  Gemini Flash 2.5
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-0.5">Automate educator remarks, administrative circulars, and structured lesson plans.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tools Navigation */}
        <div className="flex bg-slate-100 p-1.5 border-b border-slate-200 shrink-0">
          <button
            onClick={() => setActiveTool('comments')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTool === 'comments' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Report Card Remarks</span>
          </button>
          <button
            onClick={() => setActiveTool('circulars')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTool === 'circulars' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>School Circulars & SMS</span>
          </button>
          <button
            onClick={() => setActiveTool('lessons')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTool === 'lessons' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Curriculum Lesson Plan</span>
          </button>
        </div>

        {/* Content Body Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* =================================================== */}
          {/* 1. REPORT CARD COMMENT TOOL */}
          {/* =================================================== */}
          {activeTool === 'comments' && (
            <div className="space-y-4">
              <form onSubmit={handleGenerateComment} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Select Student</label>
                    <select
                      value={commentForm.studentName}
                      onChange={(e) => {
                        const s = students.find(std => `${std.firstName} ${std.lastName}` === e.target.value);
                        setCommentForm({
                          ...commentForm,
                          studentName: e.target.value,
                          gradeLevel: s?.className || 'Grade 10-A',
                          attendance: s?.attendanceRate || 95,
                        });
                      }}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      {students.map(s => (
                        <option key={s.id} value={`${s.firstName} ${s.lastName}`}>
                          {s.firstName} {s.lastName} ({s.className})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tone & Framework</label>
                    <select
                      value={commentForm.tone}
                      onChange={(e) => setCommentForm({ ...commentForm, tone: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="Encouraging & Constructive">Encouraging & Constructive</option>
                      <option value="CBC Competency & Rubric Focused">CBC Competency & Rubric Focused</option>
                      <option value="Rigorous & Academic Distinction">Rigorous & Academic Distinction</option>
                      <option value="Nurturing & Remedial Guidance">Nurturing & Remedial Guidance</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Term Mean Score (%)</label>
                    <input
                      type="number"
                      value={commentForm.marks}
                      onChange={(e) => setCommentForm({ ...commentForm, marks: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold text-indigo-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Attendance Rate (%)</label>
                    <input
                      type="number"
                      value={commentForm.attendance}
                      onChange={(e) => setCommentForm({ ...commentForm, attendance: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Identified Academic Strengths</label>
                  <input
                    type="text"
                    value={commentForm.strengths}
                    onChange={(e) => setCommentForm({ ...commentForm, strengths: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Growth Areas & Focus Points</label>
                  <input
                    type="text"
                    value={commentForm.weaknesses}
                    onChange={(e) => setCommentForm({ ...commentForm, weaknesses: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>{isLoading ? 'Synthesizing with Gemini AI...' : 'Generate Academic Remark'}</span>
                </button>
              </form>

              {/* Generated Result Output */}
              {generatedComment && (
                <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> AI Generated Feedback:
                    </span>
                    <button
                      onClick={() => handleCopyText(generatedComment)}
                      className="px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-white hover:bg-indigo-100 rounded-lg border border-indigo-200 flex items-center gap-1 shadow-2xs"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy Remark'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed italic bg-white p-3 rounded-xl border border-indigo-100 shadow-inner">
                    "{generatedComment}"
                  </p>
                </div>
              )}
            </div>
          )}

          {/* =================================================== */}
          {/* 2. CIRCULARS & NOTICES TOOL */}
          {/* =================================================== */}
          {activeTool === 'circulars' && (
            <div className="space-y-4">
              <form onSubmit={handleGenerateCircular} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement Theme / Subject</label>
                  <input
                    type="text"
                    required
                    value={circularForm.topic}
                    onChange={(e) => setCircularForm({ ...circularForm, topic: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                    <select
                      value={circularForm.targetAudience}
                      onChange={(e) => setCircularForm({ ...circularForm, targetAudience: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="Parents">Parents & Guardians</option>
                      <option value="Teachers">Faculty & Staff</option>
                      <option value="Students">All Students</option>
                      <option value="All">Entire School Community</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tone of Circular</label>
                    <select
                      value={circularForm.tone}
                      onChange={(e) => setCircularForm({ ...circularForm, tone: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="Professional & Welcoming">Professional & Welcoming</option>
                      <option value="Urgent & Action Required">Urgent & Action Required</option>
                      <option value="Celebratory & Commendatory">Celebratory & Commendatory</option>
                      <option value="Official Directive">Official Directive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Key Specifics (Dates, Logistics, Requirements)</label>
                  <textarea
                    rows={3}
                    value={circularForm.keyDetails}
                    onChange={(e) => setCircularForm({ ...circularForm, keyDetails: e.target.value })}
                    className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>{isLoading ? 'Drafting Broadcast Circular...' : 'Generate Full Circular Notice'}</span>
                </button>
              </form>

              {/* Result */}
              {generatedCircular && (
                <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-900">Generated Circular:</span>
                    <button
                      onClick={() => handleCopyText(`${generatedCircular.title}\n\n${generatedCircular.content}`)}
                      className="px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-white hover:bg-indigo-100 rounded-lg border border-indigo-200 flex items-center gap-1 shadow-2xs"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy All'}</span>
                    </button>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-indigo-100 space-y-2">
                    <h4 className="font-bold text-sm text-slate-900">{generatedCircular.title}</h4>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">{generatedCircular.content}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =================================================== */}
          {/* 3. LESSON PLAN TOOL */}
          {/* =================================================== */}
          {activeTool === 'lessons' && (
            <div className="space-y-4">
              <form onSubmit={handleGenerateLesson} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                    <select
                      value={lessonForm.subject}
                      onChange={(e) => setLessonForm({ ...lessonForm, subject: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {subjects.map(s => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Grade Level</label>
                    <select
                      value={lessonForm.gradeLevel}
                      onChange={(e) => setLessonForm({ ...lessonForm, gradeLevel: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {classes.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Topic / Unit</label>
                    <input
                      type="text"
                      required
                      value={lessonForm.topic}
                      onChange={(e) => setLessonForm({ ...lessonForm, topic: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Period Duration</label>
                    <input
                      type="text"
                      value={lessonForm.duration}
                      onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Outcomes & Competencies</label>
                  <textarea
                    rows={2}
                    value={lessonForm.objectives}
                    onChange={(e) => setLessonForm({ ...lessonForm, objectives: e.target.value })}
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>{isLoading ? 'Architecting Lesson Plan...' : 'Structure 45-Min Lesson Plan'}</span>
                </button>
              </form>

              {/* Lesson Plan Output */}
              {generatedLessonPlan && (
                <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-900">Curriculum Lesson Plan:</span>
                    <button
                      onClick={() => handleCopyText(generatedLessonPlan)}
                      className="px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-white hover:bg-indigo-100 rounded-lg border border-indigo-200 flex items-center gap-1 shadow-2xs"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy Plan'}</span>
                    </button>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-indigo-100 text-xs text-slate-800 leading-relaxed font-mono whitespace-pre-line max-h-80 overflow-y-auto">
                    {generatedLessonPlan}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
