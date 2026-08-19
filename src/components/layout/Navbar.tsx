import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { UserRole } from '../../types';
import {
  GraduationCap,
  Sparkles,
  Bell,
  Search,
  LogOut,
  ChevronDown,
  UserCheck,
  Building2,
  Calendar,
  Users,
  X
} from 'lucide-react';

interface NavbarProps {
  onOpenAiTools: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAiTools, searchTerm, setSearchTerm }) => {
  const {
    currentUser,
    currentRole,
    switchRole,
    logout,
    settings,
    activeChildId,
    setActiveChildId,
    parents,
    students,
    announcements,
  } = useSchool();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // For parent, get their associated children
  const currentParent = parents.find(p => p.email === currentUser?.email) || parents[0];
  const parentChildren = students.filter(s => currentParent?.childrenIds?.includes(s.id));

  const roleColors: Record<UserRole, { bg: string; text: string; border: string }> = {
    admin: { bg: 'bg-rose-50 text-rose-700', text: 'text-rose-600', border: 'border-rose-200' },
    teacher: { bg: 'bg-indigo-50 text-indigo-700', text: 'text-indigo-600', border: 'border-indigo-200' },
    parent: { bg: 'bg-emerald-50 text-emerald-700', text: 'text-emerald-600', border: 'border-emerald-200' },
    student: { bg: 'bg-sky-50 text-sky-700', text: 'text-sky-600', border: 'border-sky-200' },
  };

  return (
    <header id="main-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand & School Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base tracking-tight leading-none">SmartSchools<span className="text-indigo-600">Hub</span></span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-600 rounded-md border border-indigo-100 uppercase tracking-wider">ERP</span>
              </div>
              <p className="text-xs text-slate-500 truncate max-w-[200px] sm:max-w-xs mt-0.5">{settings.schoolName}</p>
            </div>
          </div>

          {/* Quick Search */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="global-search-input"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search students, teachers, invoices, or classes..."
                className="w-full pl-9 pr-8 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-sm text-slate-800 placeholder-slate-400 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Child Selector (Only visible for Parent role) */}
            {currentRole === 'parent' && parentChildren.length > 1 && (
              <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                <span className="text-xs font-medium text-slate-500 px-2 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Child:
                </span>
                <div className="flex gap-1">
                  {parentChildren.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => setActiveChildId(child.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                        activeChildId === child.id
                          ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {child.firstName} ({child.className})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* AI Assistant Button */}
            <button
              id="ai-assistant-btn"
              onClick={onOpenAiTools}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 rounded-xl transition-all shadow-xs group"
              title="Open SmartSchoolsHub AI Suite"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span className="hidden sm:inline">AI Smart Tools</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                id="notifications-toggle-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowRoleMenu(false);
                  setShowUserMenu(false);
                }}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                title="School Notices"
              >
                <Bell className="w-5 h-5" />
                {announcements.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                    <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-600" /> Announcements & Circulars
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-medium">
                      {announcements.length} Total
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 px-2 py-1">
                    {announcements.map((ann) => (
                      <div key={ann.id} className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            ann.priority === 'High' || ann.priority === 'Emergency'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                          }`}>
                            {ann.priority} Priority
                          </span>
                          <span className="text-[11px] text-slate-400">{ann.date}</span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-900 mt-1.5 leading-snug">{ann.title}</h4>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">{ann.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Role Switcher Dropdown */}
            <div className="relative">
              <button
                id="role-switcher-btn"
                onClick={() => {
                  setShowRoleMenu(!showRoleMenu);
                  setShowNotifications(false);
                  setShowUserMenu(false);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold capitalize transition-all ${roleColors[currentRole].bg} ${roleColors[currentRole].border}`}
                title="Switch Portal Role"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">{currentRole} Portal</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                    Switch Active Portal
                  </div>
                  {(['admin', 'teacher', 'parent', 'student'] as UserRole[]).map((role) => (
                    <button
                      key={role}
                      onClick={() => {
                        switchRole(role);
                        setShowRoleMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl font-medium transition-colors ${
                        currentRole === role
                          ? 'bg-slate-100 text-slate-900 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="capitalize">{role} Portal</span>
                      {currentRole === role && <span className="w-2 h-2 rounded-full bg-indigo-600"></span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Profile / Logout */}
            <div className="relative">
              <button
                id="user-profile-menu-btn"
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowRoleMenu(false);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 p-1 pl-1.5 pr-2 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
              >
                <img
                  src={currentUser?.avatar}
                  alt={currentUser?.name}
                  className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-200"
                />
                <span className="text-xs font-semibold text-slate-800 hidden lg:inline max-w-[100px] truncate">
                  {currentUser?.name}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400 hidden lg:inline" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="p-3 border-b border-slate-100 flex items-center gap-3">
                    <img
                      src={currentUser?.avatar}
                      alt={currentUser?.name}
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                      <span className="inline-block mt-0.5 text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded-md">
                        {currentUser?.title || currentRole}
                      </span>
                    </div>
                  </div>
                  <div className="p-1 space-y-1">
                    <div className="px-3 py-1.5 text-[11px] text-slate-500 flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Term:</span>
                      <span className="font-semibold text-slate-700">{settings.currentTerm}</span>
                    </div>
                    <div className="px-3 py-1.5 text-[11px] text-slate-500 flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> System:</span>
                      <span className="font-semibold text-slate-700">{settings.curriculumType}</span>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-1 mt-1">
                    <button
                      id="logout-btn"
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out of Portal
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
