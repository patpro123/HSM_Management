
import React, { useMemo, useState } from 'react';
import { Teacher, Batch, AttendanceRecord, PayoutType } from '../types';

interface PayoutsProps {
  teachers: Teacher[];
  batches: Batch[];
  attendance: AttendanceRecord[];
}

const TeacherPayouts: React.FC<PayoutsProps> = ({ teachers, batches, attendance }) => {
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

  const payoutData = useMemo(() => {
    return teachers.map(teacher => {
      const teacherBatches = batches.filter(b => b.teacher_id === teacher.id);
      const batchIds = teacherBatches.map(b => b.id);
      
      // Filter attendance records for this teacher's batches
      const teacherAttendance = attendance.filter(a => batchIds.includes(a.batch_id));
      
      // Count unique class sessions held (based on batch_id + date)
      const uniqueSessions = new Set(teacherAttendance.map(a => `${a.batch_id}-${a.date}`));
      const classCount = uniqueSessions.size;

      let totalPayout = 0;
      if (teacher.payout_type === PayoutType.FIXED) {
        totalPayout = teacher.rate;
      } else {
        totalPayout = classCount * teacher.rate;
      }

      return {
        ...teacher,
        classCount,
        totalPayout
      };
    });
  }, [teachers, batches, attendance]);

  const schoolTotalPayout = payoutData.reduce((acc, curr) => acc + curr.totalPayout, 0);

  const handleDownloadReport = () => {
    const report = payoutData.map(d => ({
      Teacher: d.name,
      Type: d.payout_type,
      Rate: d.rate,
      Classes_Taught: d.classCount,
      Earnings: d.totalPayout
    }));
    console.table(report);
    alert("Payout report generated in console (Simulation). In a real app, this would trigger a PDF/CSV download.");
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Earnings Summary</h3>
          <p className="text-sm text-slate-500">Period: {currentMonth}</p>
        </div>
        <button 
          onClick={handleDownloadReport}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <span>📥</span> Download Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
          <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Total School Payout</p>
          <p className="text-2xl font-black text-indigo-900">₹{schoolTotalPayout.toLocaleString()}</p>
        </div>
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Fixed Salary Teachers</p>
          <p className="text-2xl font-black text-emerald-900">{teachers.filter(t => t.payout_type === PayoutType.FIXED).length}</p>
        </div>
        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
          <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">Per-Class Teachers</p>
          <p className="text-2xl font-black text-amber-900">{teachers.filter(t => t.payout_type === PayoutType.PER_CLASS).length}</p>
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-xl shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Teacher</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Payout Type</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Rate (Base)</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Classes Taught</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Total Earnings</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payoutData.map(teacher => (
              <tr key={teacher.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4">
                  <p className="font-bold text-slate-800">{teacher.name}</p>
                  <p className="text-xs text-slate-500">{teacher.phone}</p>
                </td>
                <td className="p-4 capitalize">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${teacher.payout_type === PayoutType.FIXED ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                    {teacher.payout_type.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-4 text-sm font-medium text-slate-600">
                  ₹{teacher.rate.toLocaleString()} {teacher.payout_type === PayoutType.PER_CLASS ? '/ class' : '/ month'}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">{teacher.classCount}</span>
                    <span className="text-xs text-slate-400">Sessions</span>
                  </div>
                </td>
                <td className="p-4">
                  <p className="font-bold text-slate-900 text-lg">₹{teacher.totalPayout.toLocaleString()}</p>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => setSelectedTeacherId(teacher.id)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-6 bg-slate-900 rounded-2xl text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <h4 className="text-lg font-bold">Payout Finalization</h4>
          <p className="text-sm text-slate-400">Ready to finalize payouts for the current billing cycle?</p>
        </div>
        <button className="w-full md:w-auto px-8 py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-500/20">
          Mark as Paid & Lock Records
        </button>
      </div>

      {selectedTeacherId && (
        <PayoutDetailsModal 
           teacherId={selectedTeacherId}
           teachers={teachers}
           batches={batches}
           attendance={attendance}
           onClose={() => setSelectedTeacherId(null)}
        />
      )}
    </div>
  );
};

interface ModalProps {
  teacherId: string;
  teachers: Teacher[];
  batches: Batch[];
  attendance: AttendanceRecord[];
  onClose: () => void;
}

const PayoutDetailsModal: React.FC<ModalProps> = ({ teacherId, teachers, batches, attendance, onClose }) => {
  const teacher = teachers.find(t => t.id === teacherId);
  if (!teacher) return null;

  const teacherBatches = batches.filter(b => b.teacher_id === teacher.id);
  const batchIds = teacherBatches.map(b => b.id);
  const teacherAttendance = attendance.filter(a => batchIds.includes(a.batch_id));

  // Calculate sessions for detail view
  const sessionsMap = new Map<string, { date: string, batchId: string, count: number }>();
  
  teacherAttendance.forEach(record => {
      const key = `${record.batch_id}-${record.date}`;
      if (!sessionsMap.has(key)) {
          sessionsMap.set(key, { date: record.date, batchId: record.batch_id, count: 0 });
      }
      sessionsMap.get(key)!.count++;
  });

  const sessions = Array.from(sessionsMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const totalPayout = teacher.payout_type === PayoutType.FIXED ? teacher.rate : sessions.length * teacher.rate;

  return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div>
                      <h3 className="text-xl font-bold text-slate-800">{teacher.name}</h3>
                      <p className="text-xs text-slate-500 font-medium">Payout Breakdown</p>
                  </div>
                  <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 text-xl">&times;</button>
              </div>
              
              <div className="p-6 overflow-y-auto">
                 <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                          <p className="text-[10px] uppercase font-bold text-indigo-400">Payout Type</p>
                          <p className="font-bold text-indigo-900 capitalize">{teacher.payout_type.replace('_', ' ')}</p>
                      </div>
                      <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                           <p className="text-[10px] uppercase font-bold text-emerald-400">Total Estimated</p>
                           <p className="font-bold text-emerald-900">₹{totalPayout.toLocaleString()}</p>
                      </div>
                 </div>

                 {teacher.payout_type === PayoutType.FIXED ? (
                     <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                         <p className="text-slate-500 text-sm">
                             This teacher is on a <strong>Fixed Salary</strong> contract.<br/>
                             Attendance records are tracked for administrative purposes but do not affect the monthly payout calculation.
                         </p>
                         <p className="mt-4 font-bold text-slate-700">Base Rate: ₹{teacher.rate.toLocaleString()}/month</p>
                     </div>
                 ) : (
                     <div>
                         <h4 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wider">Class Session History ({sessions.length})</h4>
                         {sessions.length === 0 ? (
                             <p className="text-slate-400 italic text-sm">No classes recorded for this period yet.</p>
                         ) : (
                             <div className="space-y-2">
                                 {sessions.map((session, idx) => {
                                     const batch = batches.find(b => b.id === session.batchId);
                                     return (
                                         <div key={idx} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                                             <div>
                                                 <p className="font-bold text-slate-800 text-sm">{new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                                 <p className="text-xs text-slate-500">{batch?.recurrence || 'Unknown Batch'}</p>
                                             </div>
                                             <div className="text-right">
                                                 <p className="font-bold text-emerald-600 text-sm">+ ₹{teacher.rate}</p>
                                                 <p className="text-[10px] text-slate-400">{session.count} Students Marked</p>
                                             </div>
                                         </div>
                                     );
                                 })}
                             </div>
                         )}
                     </div>
                 )}
              </div>
               <div className="p-4 border-t border-slate-100 bg-slate-50 text-right">
                  <button onClick={onClose} className="px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors">Close</button>
              </div>
          </div>
      </div>
  );
};

export default TeacherPayouts;
