
import React, { useState } from 'react';
import { Teacher, Batch, PayoutType, AttendanceRecord } from '../types';

interface TeacherManagementProps {
  teachers: Teacher[];
  batches: Batch[];
  attendance: AttendanceRecord[];
  onSaveTeacher: (teacher: Teacher) => void;
  onUpdateBatches: (teacherId: string, batchIds: string[]) => void;
}

const TeacherManagement: React.FC<TeacherManagementProps> = ({ 
  teachers, batches, attendance, onSaveTeacher, onUpdateBatches 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  // Helper to count classes for the current month
  const getClassCount = (teacherId: string) => {
    const teacherBatchIds = batches.filter(b => b.teacher_id === teacherId).map(b => b.id);
    const teacherAttendance = attendance.filter(a => teacherBatchIds.includes(a.batch_id));
    const uniqueSessions = new Set(teacherAttendance.map(a => `${a.batch_id}-${a.date}`));
    return uniqueSessions.size;
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingTeacher({
      id: `t-${Date.now()}`,
      name: '',
      phone: '',
      email: '',
      payout_type: PayoutType.PER_CLASS,
      rate: 0
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Faculty Directory</h3>
          <p className="text-xs text-slate-500">Manage teacher profiles, assignments, and contracts.</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          <span>+</span> Add Teacher
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Teacher Name</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Contact Info</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Contract Type</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Assigned Batches</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Activity (Mo)</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teachers.map(teacher => {
               const assignedBatches = batches.filter(b => b.teacher_id === teacher.id);
               return (
                <tr key={teacher.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                        {teacher.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <p className="font-bold text-slate-800">{teacher.name}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="text-xs text-slate-700">{teacher.email}</p>
                    <p className="text-[10px] text-slate-500">{teacher.phone}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col items-start gap-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${teacher.payout_type === PayoutType.FIXED ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
                        {teacher.payout_type.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-medium text-slate-600">₹{teacher.rate.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {assignedBatches.length > 0 ? assignedBatches.map(b => (
                        <span key={b.id} className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded text-[10px] font-medium">
                          {b.recurrence}
                        </span>
                      )) : (
                        <span className="text-[10px] text-slate-400 italic">No batches assigned</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">
                      {getClassCount(teacher.id)} Classes
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleEdit(teacher)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
               );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && editingTeacher && (
        <TeacherModal 
          teacher={editingTeacher}
          allBatches={batches}
          onClose={() => setIsModalOpen(false)}
          onSave={(t, batchIds) => {
            onSaveTeacher(t);
            onUpdateBatches(t.id, batchIds);
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

interface ModalProps {
  teacher: Teacher;
  allBatches: Batch[];
  onClose: () => void;
  onSave: (teacher: Teacher, assignedBatchIds: string[]) => void;
}

const TeacherModal: React.FC<ModalProps> = ({ teacher, allBatches, onClose, onSave }) => {
  const [formData, setFormData] = useState<Teacher>({ ...teacher });
  
  // Initial selected batches are those currently assigned to this teacher
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>(
    allBatches.filter(b => b.teacher_id === teacher.id).map(b => b.id)
  );

  const toggleBatch = (batchId: string) => {
    setSelectedBatchIds(prev => 
      prev.includes(batchId) ? prev.filter(id => id !== batchId) : [...prev, batchId]
    );
  };

  const isBatchTaken = (batch: Batch) => {
    // A batch is taken if it has a teacher_id that is NOT the current teacher's ID
    return batch.teacher_id && batch.teacher_id !== teacher.id;
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-xl font-bold text-slate-800">
            {teacher.name ? `Edit Profile: ${teacher.name}` : 'New Teacher Onboarding'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 text-xl">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          {/* Personal Details */}
          <section className="space-y-4">
            <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider border-b pb-2">Personal Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-bold text-slate-500">Full Name</label>
                <input 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Sarah Jones"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Phone</label>
                <input 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Email</label>
                <input 
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="sarah@hsm.com"
                />
              </div>
            </div>
          </section>

          {/* Salary Structure */}
          <section className="space-y-4">
            <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider border-b pb-2">Contract & Salary</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500">Payout Type</label>
                <select 
                  value={formData.payout_type}
                  onChange={e => setFormData({...formData, payout_type: e.target.value as PayoutType})}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value={PayoutType.PER_CLASS}>Per Class (Variable)</option>
                  <option value={PayoutType.FIXED}>Monthly Fixed (Salary)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Rate (INR)</label>
                <input 
                  type="number"
                  value={formData.rate}
                  onChange={e => setFormData({...formData, rate: Number(e.target.value)})}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </section>

          {/* Batch Assignment */}
          <section className="space-y-4">
            <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider border-b pb-2">Batch Assignments</h4>
            <p className="text-xs text-slate-500 mb-2">Select the batches this teacher is responsible for. Batches assigned to other teachers are marked.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-40 overflow-y-auto pr-2">
              {allBatches.map(batch => {
                const isSelected = selectedBatchIds.includes(batch.id);
                const isTaken = isBatchTaken(batch);
                
                return (
                  <div 
                    key={batch.id}
                    onClick={() => !isTaken && toggleBatch(batch.id)}
                    className={`
                      p-3 rounded-lg border text-sm cursor-pointer flex justify-between items-center transition-colors
                      ${isSelected 
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                        : isTaken 
                          ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed opacity-60'
                          : 'bg-white border-slate-200 hover:border-indigo-300'
                      }
                    `}
                  >
                    <div>
                      <p className="font-bold">{batch.recurrence}</p>
                      <p className="text-[10px] uppercase">{batch.day_of_week}</p>
                    </div>
                    {isSelected && <span className="text-indigo-600 font-bold">✓</span>}
                    {isTaken && !isSelected && <span className="text-[10px] text-slate-400">Assigned</span>}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-4 bg-slate-50">
          <button onClick={onClose} className="px-6 py-2 text-slate-600 font-bold hover:text-slate-800 transition-colors">Cancel</button>
          <button 
            onClick={() => onSave(formData, selectedBatchIds)}
            className="px-8 py-2 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 active:scale-95 transition-all"
          >
            Save Teacher
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherManagement;
