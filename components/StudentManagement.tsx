
import React, { useState } from 'react';
import { Student, BatchAssignment, Batch, Instrument, PaymentFrequency } from '../types';

interface StudentManagementProps {
  students: Student[];
  enrollments: BatchAssignment[];
  batches: Batch[];
  instruments: Instrument[];
  onUpdateStudent: (student: Student) => void;
  onUpdateAssignments: (studentId: string, assignments: BatchAssignment[]) => void;
}

const StudentManagement: React.FC<StudentManagementProps> = ({ 
  students, enrollments, batches, instruments, onUpdateStudent, onUpdateAssignments 
}) => {
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [instrumentFilter, setInstrumentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredStudents = students.filter(student => {
    const studentEnrolls = enrollments.filter(e => e.enrollment_id === `e-${student.id}`);
    const totalRemaining = studentEnrolls.reduce((acc, curr) => acc + curr.classes_remaining, 0);
    
    // Name/Email Search
    const matchesSearch = `${student.first_name} ${student.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
                          student.email.toLowerCase().includes(search.toLowerCase());
    
    // Batch Filter
    const matchesBatch = !batchFilter || studentEnrolls.some(e => e.batch_id === batchFilter);
    
    // Instrument Filter
    const matchesInstrument = !instrumentFilter || studentEnrolls.some(e => {
      const b = batches.find(batch => batch.id === e.batch_id);
      return b?.instrument_id === instrumentFilter;
    });

    // Status Filter
    let matchesStatus = true;
    if (statusFilter === 'active') matchesStatus = studentEnrolls.length > 0;
    if (statusFilter === 'inactive') matchesStatus = studentEnrolls.length === 0;
    if (statusFilter === 'low_balance') matchesStatus = studentEnrolls.length > 0 && totalRemaining <= 2;

    return matchesSearch && matchesBatch && matchesInstrument && matchesStatus;
  });

  const resetFilters = () => {
    setSearch('');
    setBatchFilter('');
    setInstrumentFilter('');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-[2]">
            <select 
              className="p-2 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
              value={instrumentFilter}
              onChange={(e) => setInstrumentFilter(e.target.value)}
            >
              <option value="">All Instruments</option>
              {instruments.map(i => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>

            <select 
              className="p-2 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
            >
              <option value="">All Batches</option>
              {batches.map(b => (
                <option key={b.id} value={b.id}>{b.recurrence}</option>
              ))}
            </select>

            <select 
              className="p-2 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="active">Enrolled (Active)</option>
              <option value="inactive">Not Enrolled</option>
              <option value="low_balance">Low Balance (≤2)</option>
            </select>

            <button 
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center px-1">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Showing {filteredStudents.length} Students
        </p>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Student</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Contact</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Active Batches</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Balance</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10 text-center text-slate-400 italic">
                  No students found matching the selected filters.
                </td>
              </tr>
            ) : (
              filteredStudents.map(student => {
                const studentEnrolls = enrollments.filter(e => e.enrollment_id === `e-${student.id}`);
                const totalRemaining = studentEnrolls.reduce((acc, curr) => acc + curr.classes_remaining, 0);
                
                return (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <p className="font-bold text-slate-800">{student.first_name} {student.last_name}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Joined: {new Date(student.date_of_joining).toLocaleDateString()}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-slate-700">{student.email}</p>
                      <p className="text-xs text-slate-500">{student.telephone}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {studentEnrolls.map(e => {
                          const b = batches.find(batch => batch.id === e.batch_id);
                          const inst = instruments.find(i => i.id === b?.instrument_id);
                          return (
                            <span key={e.id} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-bold border border-indigo-100">
                              {inst?.name} ({b?.day_of_week})
                            </span>
                          );
                        })}
                        {studentEnrolls.length === 0 && <span className="text-[10px] bg-slate-100 text-slate-400 px-2 py-0.5 rounded uppercase font-bold">Unassigned</span>}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-black min-w-[80px] ${
                        studentEnrolls.length === 0 ? 'bg-slate-100 text-slate-400' :
                        totalRemaining <= 2 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-emerald-100 text-emerald-600'
                      }`}>
                        {totalRemaining} Class{totalRemaining !== 1 ? 'es' : ''}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setEditingStudent(student)}
                        className="p-2 hover:bg-indigo-50 rounded-lg text-indigo-600 transition-all hover:scale-110"
                        title="Edit Student Profile"
                      >
                        ✏️
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {editingStudent && (
        <EditStudentModal 
          student={editingStudent} 
          enrollments={enrollments.filter(e => e.enrollment_id === `e-${editingStudent.id}`)}
          batches={batches}
          instruments={instruments}
          onClose={() => setEditingStudent(null)}
          onSaveStudent={onUpdateStudent}
          onSaveAssignments={onUpdateAssignments}
        />
      )}
    </div>
  );
};

interface ModalProps {
  student: Student;
  enrollments: BatchAssignment[];
  batches: Batch[];
  instruments: Instrument[];
  onClose: () => void;
  onSaveStudent: (student: Student) => void;
  onSaveAssignments: (studentId: string, assignments: BatchAssignment[]) => void;
}

export const EditStudentModal: React.FC<ModalProps> = ({ 
  student, enrollments, batches, instruments, onClose, onSaveStudent, onSaveAssignments 
}) => {
  const [formData, setFormData] = useState<Student>({ ...student });
  const [localEnrolls, setLocalEnrolls] = useState<BatchAssignment[]>([...enrollments]);

  const handleClassChange = (enrollId: string, delta: number) => {
    setLocalEnrolls(prev => prev.map(e => 
      e.id === enrollId ? { ...e, classes_remaining: Math.max(0, e.classes_remaining + delta) } : e
    ));
  };

  const saveAll = () => {
    onSaveStudent(formData);
    onSaveAssignments(student.id, localEnrolls);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Student Profile</h3>
            <p className="text-xs text-slate-500 font-medium">Managing: {student.first_name} {student.last_name}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors text-2xl">&times;</button>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-8">
          <section className="space-y-4">
            <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 bg-indigo-500 rounded-full"></span>
              Personal Details
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">First Name</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={formData.first_name} 
                  onChange={e => setFormData({...formData, first_name: e.target.value})} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={formData.last_name} 
                  onChange={e => setFormData({...formData, last_name: e.target.value})} 
                />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Phone</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                  value={formData.telephone} 
                  onChange={e => setFormData({...formData, telephone: e.target.value})} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Date of Birth</label>
                <input 
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                  type="date"
                  value={formData.dob} 
                  onChange={e => setFormData({...formData, dob: e.target.value})} 
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider flex items-center gap-2">
              <span className="w-1 h-4 bg-emerald-500 rounded-full"></span>
              Batch Assignments & Classes
            </h4>
            <div className="space-y-3">
              {localEnrolls.map(e => {
                const b = batches.find(batch => batch.id === e.batch_id);
                const inst = instruments.find(i => i.id === b?.instrument_id);
                return (
                  <div key={e.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 shadow-sm">
                    <div>
                      <p className="font-bold text-slate-800">{inst?.name}</p>
                      <p className="text-xs text-slate-500">{b?.recurrence}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border bg-white rounded-lg overflow-hidden shadow-inner">
                        <button onClick={() => handleClassChange(e.id, -1)} className="px-3 py-1 hover:bg-red-50 hover:text-red-600 font-bold border-r transition-colors">-</button>
                        <span className="px-4 py-1 font-black text-indigo-600 min-w-[3.5rem] text-center">{e.classes_remaining}</span>
                        <button onClick={() => handleClassChange(e.id, 1)} className="px-3 py-1 hover:bg-emerald-50 hover:text-emerald-600 font-bold border-l transition-colors">+</button>
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">Classes Left</span>
                    </div>
                  </div>
                );
              })}
              {localEnrolls.length === 0 && (
                <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-xl">
                  <p className="text-sm text-slate-400 italic">No active enrollments for this student.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-4 bg-slate-50">
          <button onClick={onClose} className="px-6 py-2 text-slate-600 font-bold hover:text-slate-800 transition-colors">Cancel</button>
          <button onClick={saveAll} className="px-8 py-2 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 active:scale-95 transition-all">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default StudentManagement;
