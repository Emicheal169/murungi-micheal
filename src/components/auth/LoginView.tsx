import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { UserRole } from '../../types';
import {
  GraduationCap,
  ShieldCheck,
  BookOpen,
  Users,
  UserCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { users, loginAs, loginWithCredentials, settings } = useSchool();

  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('admin@smartschool.com');
  const [password, setPassword] = useState('••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const roleProfiles = [
    {
      role: 'admin' as UserRole,
      title: 'Super Admin / Principal',
      desc: 'Complete campus governance, SIS people roster, fee structures & admissions pipeline.',
      user: users.find(u => u.role === 'admin') || users[0],
      icon: <ShieldCheck className="w-5 h-5 text-rose-600" />,
      accent: 'border-rose-200 bg-rose-50/50 hover:border-rose-400',
      activeRing: 'ring-2 ring-rose-500 bg-rose-50/80 border-rose-400',
    },
    {
      role: 'teacher' as UserRole,
      title: 'Educator & Class Teacher',
      desc: 'Attendance register, marks entry, timetable & AI report card comment assistant.',
      user: users.find(u => u.role === 'teacher') || users[1],
      icon: <BookOpen className="w-5 h-5 text-indigo-600" />,
      accent: 'border-indigo-200 bg-indigo-50/50 hover:border-indigo-400',
      activeRing: 'ring-2 ring-indigo-500 bg-indigo-50/80 border-indigo-400',
    },
    {
      role: 'parent' as UserRole,
      title: 'Parent & Guardian',
      desc: 'Multi-child tracking, fee balance, online M-Pesa / Card payment & official report cards.',
      user: users.find(u => u.role === 'parent') || users[2],
      icon: <Users className="w-5 h-5 text-emerald-600" />,
      accent: 'border-emerald-200 bg-emerald-50/50 hover:border-emerald-400',
      activeRing: 'ring-2 ring-emerald-500 bg-emerald-50/80 border-emerald-400',
    },
    {
      role: 'student' as UserRole,
      title: 'Student Portal',
      desc: 'Interactive schedule, term GPA, syllabus study materials & school circulars.',
      user: users.find(u => u.role === 'student') || users[3],
      icon: <GraduationCap className="w-5 h-5 text-sky-600" />,
      accent: 'border-sky-200 bg-sky-50/50 hover:border-sky-400',
      activeRing: 'ring-2 ring-sky-500 bg-sky-50/80 border-sky-400',
    },
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    const matchedUser = users.find(u => u.role === role);
    if (matchedUser) {
      setEmail(matchedUser.email);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithCredentials(email, selectedRole);
  };

  const handleQuickLogin = (role: UserRole) => {
    const matchedUser = users.find(u => u.role === role);
    if (matchedUser) {
      loginAs(matchedUser);
    }
  };

  return (
    <div id="login-view-container" className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Decorative Rings */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* Left Column: Branding & Value Pillars */}
        <div className="lg:col-span-5 text-white space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
                SmartSchools<span className="text-indigo-400">Hub</span>
              </h1>
              <p className="text-xs text-indigo-200 font-medium">All-in-One Cloud School Management ERP</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
              Empowering Teachers, Parents, Students & Admins.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Connect your entire school community in real time with integrated academics, instant fee settlement, automated attendance registers, and AI-powered report cards.
            </p>
          </div>

          {/* Highlights Badges */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl backdrop-blur-xs">
              <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>AI Report Remarks</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Smart feedback generation tailored to performance.</p>
            </div>
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl backdrop-blur-xs">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Fee & Payments</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Direct M-Pesa, Card & bank transfer invoicing.</p>
            </div>
          </div>

          <div className="p-4 bg-indigo-950/60 border border-indigo-800/60 rounded-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200">
              <UserCheck className="w-4 h-4 text-indigo-400" />
              <span>Campus Instance:</span>
            </div>
            <p className="text-sm font-bold text-white mt-0.5">{settings.schoolName}</p>
            <p className="text-xs text-indigo-300 mt-0.5">{settings.currentTerm} • {settings.curriculumType}</p>
          </div>
        </div>

        {/* Right Column: Interactive Login Box */}
        <div className="lg:col-span-7 bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-100">
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Sign in to your Portal</h3>
              <p className="text-xs text-slate-500 mt-0.5">Select your role or enter credentials to proceed</p>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
              256-Bit SSL Secure
            </span>
          </div>

          {/* Step 1: Role Selection Cards */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              1. Choose Portal Role / Demo Account
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roleProfiles.map((item) => {
                const isSelected = selectedRole === item.role;
                return (
                  <div
                    key={item.role}
                    onClick={() => handleRoleSelect(item.role)}
                    className={`relative p-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected ? item.activeRing : item.accent
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-white rounded-xl shadow-2xs">
                          {item.icon}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                          <p className="text-[11px] text-slate-500">{item.user.name}</p>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {item.desc}
                    </p>
                    
                    {/* Instant Login Button for Demo */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickLogin(item.role);
                      }}
                      className="mt-2.5 w-full py-1 text-[11px] font-bold text-indigo-700 bg-white hover:bg-indigo-600 hover:text-white rounded-lg border border-indigo-200 transition-colors flex items-center justify-center gap-1 shadow-2xs"
                    >
                      <span>1-Click Launch</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Credentials Form */}
          <form onSubmit={handleFormSubmit} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Portal Email / Admission / Staff ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-sm text-slate-900 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  placeholder="name@smartschool.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-sm text-slate-900 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded-md border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Remember this workstation</span>
              </label>
              <span className="text-slate-400 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" /> Demo credentials prefilled
              </span>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <span>Access {selectedRole.toUpperCase()} Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900">Password Reset Recovery</h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered student, staff, or parent email address to receive an instant authentication link.
            </p>
            {resetEmailSent ? (
              <div className="my-5 p-4 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200 text-xs">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Reset Instructions Dispatched!
                </p>
                <p className="mt-1 text-emerald-700">Please check your inbox at {email} for the 6-digit verification code.</p>
              </div>
            ) : (
              <div className="my-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetEmailSent(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              {!resetEmailSent && (
                <button
                  type="button"
                  onClick={() => setResetEmailSent(true)}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Send Reset Link
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-8 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} SmartSchoolsHub. Enterprise School ERP Platform. All rights reserved.
      </footer>
    </div>
  );
};
