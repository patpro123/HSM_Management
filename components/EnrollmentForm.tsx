
import React, { useState } from 'react';
import { Student, Instrument, Batch, BatchAssignment, PaymentFrequency } from '../types';

interface EnrollmentProps {
  onSubmit: (student: Student, assignments: Omit<BatchAssignment, 'id' | 'enrollment_id'>[]) => void;
  instruments: Instrument[];
  batches: Batch[];
}

const EnrollmentForm: React.FC<EnrollmentProps> = ({ onSubmit, instruments, batches }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    dob: '',
    address: '',
    guardian_name: '',
    telephone: '',
    date_of_joining: new Date().toISOString().split('T')[0]
  });

  const [selectedBatches, setSelectedBatches] = useState<{ batchId: string; frequency: PaymentFrequency }[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleBatch = (batchId: string) => {
    setSelectedBatches(prev => {
      const exists = prev.find(b => b.batchId === batchId);
      if (exists) return prev.filter(b => b.batchId !== batchId);
      return [...prev, { batchId, frequency: PaymentFrequency.MONTHLY }];
    });
  };

  const updateFrequency = (batchId: string, freq: PaymentFrequency) => {
    setSelectedBatches(prev => prev.map(b => b.batchId === batchId ? { ...b, frequency: freq } : b));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.first_name || !formData.email || selectedBatches.length === 0) {
      alert("Please fill all required fields and select at least one batch.");
      return;
    }

    const student: Student = {
      ...formData,
      id: `s-${Date.now()}`
    };

    const assignments = selectedBatches.map(sb => ({
      batch_id: sb.batchId,
      payment_frequency: sb.frequency,
      classes_remaining: 0 // Start with zero until payment
    }));

    onSubmit(student, assignments);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-10 py-4">
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 border-b pb-2">Student Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">First Name *</label>
            <input name="first_name" required value={formData.first_name} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" placeholder="e.g. Rahul" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">Last Name *</label>
            <input name="last_name" required value={formData.last_name} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" placeholder="e.g. Sharma" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">Email Address *</label>
            <input name="email" type="email" required value={formData.email} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" placeholder="rahul@example.com" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">WhatsApp Phone *</label>
            <input name="telephone" required value={formData.telephone} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" placeholder="91XXXXXXXXXX" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">Date of Birth</label>
            <input name="dob" type="date" value={formData.dob} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-700">Guardian Name</label>
            <input name="guardian_name" value={formData.guardian_name} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" placeholder="Father/Mother name" />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className="text-sm font-semibold text-slate-700">Mailing Address</label>
            <textarea name="address" rows={2} value={formData.address} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 shadow-sm" placeholder="Complete address..." />
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 border-b pb-2">Instrument & Batch Selection</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {batches.map(batch => {
            const instrument = instruments.find(i => i.id === batch.instrument_id);
            const isSelected = selectedBatches.find(sb => sb.batchId === batch.id);
            
            return (
              <div 
                key={batch.id} 
                onClick={() => toggleBatch(batch.id)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-slate-50 hover:border-slate-300'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-slate-800">{instrument?.name}</h4>
                    <p className="text-sm text-slate-500">{batch.recurrence}</p>
                  </div>
                  {instrument?.online_supported && (
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">ONLINE</span>
                  )}
                </div>
                
                {isSelected && (
                  <div className="mt-4 pt-4 border-t border-indigo-200 flex items-center justify-between" onClick={e => e.stopPropagation()}>
                    <span className="text-xs font-semibold text-slate-600">Payment Plan:</span>
                    <select 
                      value={isSelected.frequency}
                      onChange={(e) => updateFrequency(batch.id, e.target.value as PaymentFrequency)}
                      className="text-xs p-1 rounded border border-indigo-300 bg-white text-slate-900"
                    >
                      <option value={PaymentFrequency.MONTHLY}>Monthly (8 Classes)</option>
                      <option value={PaymentFrequency.QUARTERLY}>Quarterly (24 Classes)</option>
                    </select>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <button 
        type="submit" 
        className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-colors"
      >
        Finalize Enrollment
      </button>
    </form>
  );
};

export default EnrollmentForm;
