
import React, { useState } from 'react';
import { Student, BatchAssignment, PaymentRecord, Instrument } from '../types';

interface PaymentProps {
  onPay: (record: PaymentRecord) => void;
  students: Student[];
  enrollments: BatchAssignment[];
  instruments: Instrument[];
}

const PaymentModule: React.FC<PaymentProps> = ({ onPay, students, enrollments, instruments }) => {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState('Razorpay');

  const studentEnrollments = enrollments.filter(e => e.enrollment_id === `e-${selectedStudentId}`);

  const handlePayment = () => {
    if (!selectedStudentId || amount <= 0) return;

    // HSM Rules: 8 classes for monthly, 24 for quarterly
    const classesCount = amount >= 5000 ? 24 : 8;

    const record: PaymentRecord = {
      id: `pay-${Date.now()}`,
      student_id: `e-${selectedStudentId}`,
      amount,
      classes_count: classesCount,
      method,
      timestamp: new Date().toISOString()
    };

    onPay(record);
    alert(`Payment of ₹${amount} received! Added ${classesCount} classes.`);
    setSelectedStudentId('');
    setAmount(0);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-6">
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-800">New Payment Transaction</h3>
        
        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-700">Select Student</label>
          <select 
            value={selectedStudentId}
            onChange={e => setSelectedStudentId(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-lg outline-none"
          >
            <option value="">-- Choose Student --</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
            ))}
          </select>
        </div>

        {selectedStudentId && (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
            <h4 className="font-bold text-slate-700">Current Enrollments</h4>
            {studentEnrollments.length === 0 ? (
              <p className="text-sm text-slate-500">No active batch assignments found.</p>
            ) : (
              studentEnrollments.map(e => (
                <div key={e.id} className="flex justify-between items-center text-sm">
                  <span>Batch Ref: {e.batch_id}</span>
                  <span className="font-bold text-indigo-600">{e.classes_remaining} Classes Left</span>
                </div>
              ))
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">Amount (INR)</label>
            <input 
              type="number" 
              value={amount} 
              onChange={e => setAmount(Number(e.target.value))} 
              className="w-full p-3 border border-slate-300 rounded-lg outline-none" 
              placeholder="0.00"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">Payment Method</label>
            <select 
              value={method} 
              onChange={e => setMethod(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg outline-none"
            >
              <option value="Razorpay">Razorpay</option>
              <option value="Stripe">Stripe</option>
              <option value="Cash">Cash (Manual)</option>
              <option value="UPI">UPI / GPay</option>
            </select>
          </div>
        </div>

        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
          <p className="text-xs text-amber-800 leading-relaxed">
            <strong>Note:</strong> At HSM, standard packages are:<br/>
            - Monthly: ₹2,000 (8 Classes)<br/>
            - Quarterly: ₹5,000 (24 Classes - Discounted)
          </p>
        </div>

        <button 
          onClick={handlePayment}
          disabled={!selectedStudentId || amount <= 0}
          className="w-full py-4 bg-emerald-600 text-white font-bold rounded-xl shadow-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Confirm Payment & Update Balance
        </button>
      </div>
    </div>
  );
};

export default PaymentModule;
