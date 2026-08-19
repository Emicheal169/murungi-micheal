import React from 'react';
import { useSchool } from '../../context/SchoolContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CreditCard,
  CalendarCheck,
  CalendarDays,
  UserPlus,
  Megaphone,
  BookOpen,
  Settings,
  Sparkles,
  Award,
  DollarSign
} from 'lucide-react';

export type NavTab = 
  | 'dashboard'
  | 'people'
  | 'academics'
  | 'finance'
  | 'attendance'
  | 'timetable'
  | 'admissions'
  | 'communications'
  | 'materials'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onOpenAiTools: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onOpenAiTools }) => {
  const { currentRole, admissions, invoices } = useSchool();

  // Compute pending items for badges
  const pendingAdmissions = admissions.filter(a => a.status === 'New' || a.status === 'Under Review').length;
  const overdueInvoices = invoices.filter(i => i.status === 'Overdue' || i.status === 'Partial').length;

  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'teacher', 'parent', 'student'],
    },
    {
      id: 'people' as NavTab,
      label: 'People & SIS',
      icon: <Users className="w-4 h-4 shrink-0" />,
      roles: ['admin'],
    },
    {
      id: 'academics' as NavTab,
      label: currentRole === 'student' || currentRole === 'parent' ? 'Grades & Reports' : 'Academics & Reports',
      icon: currentRole === 'student' || currentRole === 'parent' ? <Award className="w-4 h-4 shrink-0" /> : <GraduationCap className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'teacher', 'parent', 'student'],
    },
    {
      id: 'attendance' as NavTab,
      label: currentRole === 'parent' || currentRole === 'student' ? 'Attendance Log' : 'Attendance Register',
      icon: <CalendarCheck className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'teacher', 'parent', 'student'],
    },
    {
      id: 'finance' as NavTab,
      label: currentRole === 'parent' || currentRole === 'student' ? 'Fee Balances & Pay' : 'Finance & Fees',
      icon: currentRole === 'parent' ? <DollarSign className="w-4 h-4 shrink-0" /> : <CreditCard className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'parent', 'student'],
      badge: currentRole === 'admin' && overdueInvoices > 0 ? `${overdueInvoices}` : undefined,
      badgeColor: 'bg-amber-100 text-amber-700',
    },
    {
      id: 'timetable' as NavTab,
      label: currentRole === 'student' ? 'My Schedule' : 'Timetable & Rooms',
      icon: <CalendarDays className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'teacher', 'parent', 'student'],
    },
    {
      id: 'materials' as NavTab,
      label: 'Study Materials',
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'teacher', 'student', 'parent'],
    },
    {
      id: 'admissions' as NavTab,
      label: 'Admissions Pipeline',
      icon: <UserPlus className="w-4 h-4 shrink-0" />,
      roles: ['admin'],
      badge: pendingAdmissions > 0 ? `${pendingAdmissions}` : undefined,
      badgeColor: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'communications' as NavTab,
      label: 'Circulars & Notices',
      icon: <Megaphone className="w-4 h-4 shrink-0" />,
      roles: ['admin', 'teacher', 'parent', 'student'],
    },
    {
      id: 'settings' as NavTab,
      label: 'School Settings',
      icon: <Settings className="w-4 h-4 shrink-0" />,
      roles: ['admin'],
    },
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(currentRole));

  return (
    <aside id="main-sidebar" className="w-64 shrink-0 hidden md:flex flex-col justify-between bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-6">
        
        {/* Navigation Category Label */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            {currentRole.toUpperCase()} Navigation
          </p>
          <nav className="space-y-1 mt-2">
            {visibleItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* AI Assistant Banner Widget */}
        <div className="p-3.5 bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 rounded-2xl border border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>AI School Co-Pilot</span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
            Generate report comments, draft circulars & lesson plans in seconds.
          </p>
          <button
            onClick={onOpenAiTools}
            className="w-full mt-2.5 py-1.5 px-2.5 bg-white hover:bg-indigo-50 text-indigo-600 text-[11px] font-bold rounded-xl border border-indigo-200 shadow-2xs transition-colors flex items-center justify-center gap-1.5"
          >
            Launch AI Suite →
          </button>
        </div>

      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>SmartSchoolsHub v3.4</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Online
          </span>
        </div>
      </div>
    </aside>
  );
};
