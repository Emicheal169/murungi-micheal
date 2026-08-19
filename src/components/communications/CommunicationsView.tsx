import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { Announcement } from '../../types';
import {
  Megaphone,
  Plus,
  Search,
  Sparkles,
  Calendar,
  UserCheck,
  AlertCircle,
  X,
  Send,
  Pin
} from 'lucide-react';

export const CommunicationsView: React.FC = () => {
  const { announcements, addAnnouncement, currentRole, currentUser, generateAiAnnouncement } = useSchool();

  const [selectedAudience, setSelectedAudience] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [isDraftingAi, setIsDraftingAi] = useState<boolean>(false);

  // New Notice Form
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    targetAudience: 'All' as Announcement['targetAudience'],
    priority: 'Normal' as Announcement['priority'],
  });

  // AI draft helpers
  const [aiTopic, setAiTopic] = useState('');
  const [aiAudience, setAiAudience] = useState('Parents');
  const [aiTone, setAiTone] = useState('Professional & Welcoming');

  const filtered = announcements.filter(ann => {
    const matchesAudience = selectedAudience === 'all' || ann.targetAudience === selectedAudience || ann.targetAudience === 'All';
    const matchesSearch = !searchTerm ||
      ann.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ann.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesAudience && matchesSearch;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addAnnouncement({
      ...newNotice,
      author: currentUser?.name || 'School Principal',
      authorRole: currentUser?.title || 'Administration',
      date: new Date().toISOString().split('T')[0],
    });
    setShowNewModal(false);
    setNewNotice({
      title: '',
      content: '',
      targetAudience: 'All',
      priority: 'Normal',
    });
  };

  const handleGenerateAiDraft = async () => {
    if (!aiTopic) return;
    setIsDraftingAi(true);
    try {
      const res = await generateAiAnnouncement({
        topic: aiTopic,
        targetAudience: aiAudience,
        tone: aiTone,
        keyDetails: 'Include date, venue, expectations and contact office info.',
      });
      setNewNotice(prev => ({
        ...prev,
        title: res.title || aiTopic,
        content: res.content,
        targetAudience: aiAudience as any,
      }));
    } finally {
      setIsDraftingAi(false);
    }
  };

  return (
    <div id="communications-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-indigo-600" />
            <span>School Noticeboard & Circulars</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Official announcements, term dates, event schedules, and administrative directives.
          </p>
        </div>

        {(currentRole === 'admin' || currentRole === 'teacher') && (
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Broadcast Circular</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto w-full sm:w-auto">
          {['all', 'Parents', 'Teachers', 'Students', 'All'].map(aud => (
            <button
              key={aud}
              onClick={() => setSelectedAudience(aud)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg capitalize transition-all ${
                selectedAudience === aud ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {aud === 'all' ? 'All Broadcasts' : `${aud} Only`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search circulars..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filtered.map((ann) => (
          <div
            key={ann.id}
            className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-indigo-300 transition-all space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${
                  ann.priority === 'High' || ann.priority === 'Emergency'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}>
                  {ann.priority} Priority
                </span>
                <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-slate-100 text-slate-700 rounded-full">
                  Target: {ann.targetAudience}
                </span>
              </div>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5" /> {ann.date}
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 leading-snug">{ann.title}</h3>
              <p className="text-xs text-slate-700 mt-2 leading-relaxed whitespace-pre-line">{ann.content}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">{ann.author}</span>
                <span>• {ann.authorRole}</span>
              </div>
              <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                ✓ Verified Broadcast
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Broadcast Modal with AI Assistant */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Broadcast Circular or Announcement</h3>
                <p className="text-xs text-slate-500">Publish instant SMS & Portal notification across campus</p>
              </div>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Generator Helper Box */}
            <div className="p-4 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl border border-indigo-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" /> AI Circular Drafter
                </span>
                <span className="text-[10px] bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
                  Powered by Gemini
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="e.g. Annual Sports Day schedule and parent parking instructions"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={handleGenerateAiDraft}
                    disabled={isDraftingAi || !aiTopic}
                    className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isDraftingAi ? 'animate-spin' : ''}`} />
                    <span>{isDraftingAi ? 'Drafting...' : 'Generate Text'}</span>
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Circular Title</label>
                <input
                  type="text"
                  required
                  value={newNotice.title}
                  onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  placeholder="e.g. End of Term 2 Closing Assembly"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={newNotice.targetAudience}
                    onChange={(e) => setNewNotice({ ...newNotice, targetAudience: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="All">All Campus</option>
                    <option value="Parents">Parents & Guardians</option>
                    <option value="Teachers">Faculty Staff</option>
                    <option value="Students">Students</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={newNotice.priority}
                    onChange={(e) => setNewNotice({ ...newNotice, priority: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High Priority</option>
                    <option value="Emergency">Emergency Alert</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Body Content</label>
                <textarea
                  rows={5}
                  required
                  value={newNotice.content}
                  onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl leading-relaxed"
                  placeholder="Write the full circular announcement..."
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
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Notice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
