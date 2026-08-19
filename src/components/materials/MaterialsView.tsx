import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { StudyMaterial } from '../../types';
import {
  BookOpen,
  Plus,
  Download,
  FileText,
  Search,
  Filter,
  Eye,
  X,
  Sparkles,
  Calendar
} from 'lucide-react';

export const MaterialsView: React.FC = () => {
  const { studyMaterials, addStudyMaterial, classes, subjects, currentRole, currentUser } = useSchool();

  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [previewingMaterial, setPreviewingMaterial] = useState<StudyMaterial | null>(null);

  // New Material Form
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    subject: 'Mathematics',
    className: classes[0]?.name || 'Grade 10-A',
    description: '',
    fileType: 'PDF Document',
    fileSize: '2.4 MB',
    fileUrl: '#',
  });

  const filteredMaterials = studyMaterials.filter(item => {
    const matchesClass = selectedClass === 'all' || item.className.includes(selectedClass);
    const matchesSubject = selectedSubject === 'all' || item.subject.toLowerCase() === selectedSubject.toLowerCase();
    const matchesSearch = !searchTerm ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSubject && matchesSearch;
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    addStudyMaterial({
      ...newMaterial,
      uploadedBy: currentUser?.name || 'Class Teacher',
      uploadedDate: new Date().toISOString().split('T')[0],
      downloadsCount: 0,
    });
    setShowUploadModal(false);
  };

  return (
    <div id="materials-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <span>Digital Study Materials & Syllabus Handouts</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Access revision worksheets, lab guides, exam past papers, and weekly homework assignments.
          </p>
        </div>

        {(currentRole === 'admin' || currentRole === 'teacher') && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Handout</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Classes ({classes.length})</option>
            {classes.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-700 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Subjects</option>
            {subjects.map(s => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
          />
        </div>

      </div>

      {/* Materials Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMaterials.map((mat) => (
          <div
            key={mat.id}
            className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 text-[11px] font-bold bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
                  {mat.subject}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">{mat.fileSize}</span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">{mat.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{mat.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="text-[11px] text-slate-500">
                <span className="block font-medium text-slate-700">{mat.className}</span>
                <span>By {mat.uploadedBy}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPreviewingMaterial(mat)}
                  className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                  title="Quick View"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    alert(`Downloading "${mat.title}" (${mat.fileSize})`);
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Get</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Upload Learning Resource</h3>
              <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Title</label>
                <input
                  type="text"
                  required
                  value={newMaterial.title}
                  onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. Chapter 4 Chemistry Revision Sheet"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  <select
                    value={newMaterial.subject}
                    onChange={(e) => setNewMaterial({ ...newMaterial, subject: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Class</label>
                  <select
                    value={newMaterial.className}
                    onChange={(e) => setNewMaterial({ ...newMaterial, className: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Brief Description / Instructions</label>
                <textarea
                  rows={3}
                  value={newMaterial.description}
                  onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="Includes practice questions, formulas, and homework problems."
                />
              </div>

              {/* Upload Drag & Drop Box */}
              <div className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                <FileText className="w-8 h-8 mx-auto text-indigo-500 mb-1" />
                <p className="text-xs font-bold text-slate-800">Click to choose file or drag & drop</p>
                <p className="text-[10px] text-slate-400 mt-0.5">PDF, DOCX, PPTX or ZIP (up to 50MB)</p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewingMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                Resource Document Viewer
              </span>
              <button onClick={() => setPreviewingMaterial(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <h3 className="font-bold text-base text-slate-900">{previewingMaterial.title}</h3>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>{previewingMaterial.subject}</span> • <span>{previewingMaterial.className}</span> • <span>{previewingMaterial.fileSize}</span>
              </div>
              <p className="text-xs text-slate-700 mt-2">{previewingMaterial.description}</p>
            </div>

            <div className="p-8 bg-slate-100 border border-slate-200 rounded-2xl text-center space-y-2">
              <FileText className="w-12 h-12 mx-auto text-indigo-600" />
              <p className="text-xs font-bold text-slate-800">Preview Ready ({previewingMaterial.fileType})</p>
              <p className="text-[11px] text-slate-500">Uploaded on {previewingMaterial.uploadedDate} by {previewingMaterial.uploadedBy}</p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewingMaterial(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert(`Downloading ${previewingMaterial.title}`);
                  setPreviewingMaterial(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download File
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
