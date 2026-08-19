import React, { useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { FeeInvoice, PaymentRecord } from '../../types';
import {
  CreditCard,
  DollarSign,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Smartphone,
  Building,
  Receipt,
  X,
  TrendingUp,
  Sparkles
} from 'lucide-react';

interface FinanceViewProps {
  searchTerm: string;
}

export const FinanceView: React.FC<FinanceViewProps> = ({ searchTerm: globalSearch }) => {
  const {
    invoices,
    students,
    settings,
    currentRole,
    currentUser,
    recordPayment,
    createInvoice,
    getActiveChild
  } = useSchool();

  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<FeeInvoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['method']>('M-Pesa');
  const [referenceNo, setReferenceNo] = useState('');
  const [mpesaPhone, setMpesaPhone] = useState('+254 700 123 456');
  const [isProcessing, setIsProcessing] = useState(false);

  // Receipt Modal State
  const [viewingReceipt, setViewingReceipt] = useState<{
    invoice: FeeInvoice;
    payment: PaymentRecord;
  } | null>(null);

  // New Invoice Modal
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [newInvoiceForm, setNewInvoiceForm] = useState({
    studentId: students[0]?.id || '',
    title: `${settings.currentTerm} Tuition & Facility Package`,
    amount: 1800,
    dueDate: '2026-09-30',
  });

  const activeChild = getActiveChild() || students[0];
  const query = (globalSearch || localSearch).toLowerCase();

  // Filter invoices according to role
  const roleInvoices = currentRole === 'parent'
    ? invoices.filter(i => i.studentId === activeChild.id || currentUser?.studentIds?.includes(i.studentId))
    : currentRole === 'student'
    ? invoices.filter(i => i.studentId === currentUser?.studentId)
    : invoices;

  const filteredInvoices = roleInvoices.filter(inv => {
    const matchesStatus = statusFilter === 'all' || inv.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch = !query ||
      inv.studentName.toLowerCase().includes(query) ||
      inv.invoiceNo.toLowerCase().includes(query) ||
      inv.className.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  // KPI calculations
  const totalInvoiced = roleInvoices.reduce((sum, i) => sum + i.amount, 0);
  const totalPaid = roleInvoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const totalBalance = totalInvoiced - totalPaid;
  const collectionRate = totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0;

  const handleOpenPayment = (inv: FeeInvoice) => {
    setSelectedInvoice(inv);
    setPaymentAmount(inv.balance);
    setReferenceNo(`TXN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`);
    setShowPaymentModal(true);
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setIsProcessing(true);
    setTimeout(() => {
      recordPayment(
        selectedInvoice.id,
        paymentAmount,
        paymentMethod,
        referenceNo,
        `Online settlement via ${paymentMethod}`
      );
      setIsProcessing(false);
      setShowPaymentModal(false);
    }, 600);
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudent = students.find(s => s.id === newInvoiceForm.studentId) || students[0];
    createInvoice({
      studentId: targetStudent.id,
      studentName: `${targetStudent.firstName} ${targetStudent.lastName}`,
      admissionNo: targetStudent.admissionNo,
      className: targetStudent.className,
      title: newInvoiceForm.title,
      term: settings.currentTerm,
      academicYear: settings.academicYear,
      amount: newInvoiceForm.amount,
      dueDate: newInvoiceForm.dueDate,
      issueDate: new Date().toISOString().split('T')[0],
      items: [
        { id: `it-1-${Date.now()}`, name: 'Academic Tuition & Curriculum', amount: newInvoiceForm.amount * 0.75 },
        { id: `it-2-${Date.now()}`, name: 'Digital Labs & Resource Fee', amount: newInvoiceForm.amount * 0.25 },
      ],
    });
    setShowNewInvoiceModal(false);
  };

  return (
    <div id="finance-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-indigo-600" />
            <span>School Finance, Invoicing & Payment Portal</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track student fee balances, process mobile M-Pesa & Card settlements, and generate official electronic receipts.
          </p>
        </div>

        {currentRole === 'admin' && (
          <button
            onClick={() => setShowNewInvoiceModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Issue Term Invoice</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Invoiced</span>
            <div className="p-2 bg-slate-50 text-slate-600 rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">
            {settings.currencySymbol}{totalInvoiced.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">{roleInvoices.length} Active Billing Invoices</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Cleared</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-2">
            {settings.currencySymbol}{totalPaid.toLocaleString()}
          </p>
          <p className="text-xs text-emerald-700 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> {collectionRate}% Collection Rate
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remaining Balance</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className={`text-2xl font-black ${totalBalance > 0 ? 'text-amber-600' : 'text-slate-900'} mt-2`}>
            {settings.currencySymbol}{totalBalance.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {totalBalance === 0 ? 'All fees settled' : 'Pending payment settlement'}
          </p>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Table Filters */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Filter Status:</span>
            <div className="flex bg-white p-1 rounded-xl border border-slate-200 text-xs">
              {['all', 'paid', 'partial', 'pending'].map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 font-bold rounded-lg capitalize transition-all ${
                    statusFilter === st ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search invoice or student..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Invoices List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Student & Class</th>
                <th className="py-3 px-4">Billing Item</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Paid</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">
                    {inv.invoiceNo}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{inv.studentName}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{inv.admissionNo} • {inv.className}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">
                    {inv.title}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {settings.currencySymbol}{inv.amount}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">
                    {settings.currencySymbol}{inv.paidAmount}
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    {inv.balance > 0 ? (
                      <span className="text-amber-600">{settings.currencySymbol}{inv.balance}</span>
                    ) : (
                      <span className="text-emerald-700">Cleared</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 text-[11px] font-bold rounded-md border ${
                      inv.status === 'Paid'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : inv.status === 'Partial'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    {inv.balance > 0 && (
                      <button
                        onClick={() => handleOpenPayment(inv)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors inline-flex items-center gap-1"
                      >
                        <CreditCard className="w-3 h-3" />
                        <span>Pay Online</span>
                      </button>
                    )}
                    {inv.payments.length > 0 && (
                      <button
                        onClick={() => setViewingReceipt({ invoice: inv, payment: inv.payments[0] })}
                        className="px-2.5 py-1 text-slate-700 hover:bg-slate-100 font-semibold text-xs rounded-lg border border-slate-200 transition-colors inline-flex items-center gap-1"
                      >
                        <Receipt className="w-3 h-3 text-slate-500" />
                        <span>Receipt</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* ======================================================== */}
      {/* MODAL: COLLECT / MAKE ONLINE PAYMENT */}
      {/* ======================================================== */}
      {showPaymentModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Make Fee Payment</h3>
                <p className="text-xs text-slate-500">Invoice: {selectedInvoice.invoiceNo} • {selectedInvoice.studentName}</p>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecutePayment} className="space-y-4">
              
              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Payment Gateway
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['M-Pesa', 'Credit Card', 'Bank Transfer'] as PaymentRecord['method'][]).map(method => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                        paymentMethod === method
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {method === 'M-Pesa' && <Smartphone className="w-5 h-5 text-emerald-600" />}
                      {method === 'Credit Card' && <CreditCard className="w-5 h-5 text-indigo-600" />}
                      {method === 'Bank Transfer' && <Building className="w-5 h-5 text-violet-600" />}
                      <span>{method}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Method Specific Fields */}
              {paymentMethod === 'M-Pesa' && (
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between text-xs text-emerald-900 font-bold">
                    <span>M-Pesa Express (STK Prompt)</span>
                    <span className="text-[10px] bg-emerald-200 px-2 py-0.5 rounded-full">Instant Confirmation</span>
                  </div>
                  <label className="block text-[11px] font-semibold text-emerald-800">Phone Number for STK PIN prompt</label>
                  <input
                    type="tel"
                    required
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 font-semibold"
                  />
                </div>
              )}

              {paymentMethod === 'Credit Card' && (
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      defaultValue="4532 •••• •••• 8841"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      defaultValue="12/28"
                      placeholder="MM/YY"
                      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-mono"
                    />
                    <input
                      type="password"
                      defaultValue="•••"
                      placeholder="CVC"
                      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Amount to Pay */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Amount ({settings.currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="10"
                    max={selectedInvoice.balance}
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Transaction Reference
                  </label>
                  <input
                    type="text"
                    required
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 flex items-center justify-between">
                <span>Remaining Balance after payment:</span>
                <span className="font-bold text-slate-900">
                  {settings.currencySymbol}{Math.max(0, selectedInvoice.balance - paymentAmount)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                >
                  {isProcessing ? 'Processing Gateway...' : `Authorize ${settings.currencySymbol}${paymentAmount}`}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: OFFICIAL ELECTRONIC FEE RECEIPT */}
      {/* ======================================================== */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                Official Payment Receipt
              </span>
              <button onClick={() => setViewingReceipt(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Receipt Paper */}
            <div className="p-5 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50/50 space-y-4">
              
              <div className="text-center pb-3 border-b border-slate-200">
                <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-tight">{settings.schoolName}</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">RECEIPT NO: {viewingReceipt.payment.paymentNo}</p>
                <p className="text-[10px] text-slate-400">{viewingReceipt.payment.date}</p>
              </div>

              <div className="space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-400">Received From:</span>
                  <span className="font-bold text-slate-900">{viewingReceipt.invoice.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Class & Adm:</span>
                  <span className="font-medium text-slate-800">{viewingReceipt.invoice.className} ({viewingReceipt.invoice.admissionNo})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Gateway:</span>
                  <span className="font-bold text-emerald-700">{viewingReceipt.payment.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">TXN Ref:</span>
                  <span className="font-mono font-bold text-slate-800">{viewingReceipt.payment.referenceNo}</span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 flex justify-between items-center text-sm">
                <span className="font-bold text-slate-900">Total Amount Paid:</span>
                <span className="text-lg font-black text-emerald-600">
                  {settings.currencySymbol}{viewingReceipt.payment.amount}
                </span>
              </div>

              <div className="text-center text-[10px] text-slate-400 pt-1">
                Authorized by {viewingReceipt.payment.recordedBy} • School Finance Registrar
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Receipt</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ISSUE NEW INVOICE (Admin only) */}
      {/* ======================================================== */}
      {showNewInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Issue New Student Fee Invoice</h3>
              <button onClick={() => setShowNewInvoiceModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Student</label>
                <select
                  value={newInvoiceForm.studentId}
                  onChange={(e) => setNewInvoiceForm({ ...newInvoiceForm, studentId: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.className})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Title</label>
                <input
                  type="text"
                  required
                  value={newInvoiceForm.title}
                  onChange={(e) => setNewInvoiceForm({ ...newInvoiceForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total Due ({settings.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    value={newInvoiceForm.amount}
                    onChange={(e) => setNewInvoiceForm({ ...newInvoiceForm, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={newInvoiceForm.dueDate}
                    onChange={(e) => setNewInvoiceForm({ ...newInvoiceForm, dueDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewInvoiceModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Dispatch Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
