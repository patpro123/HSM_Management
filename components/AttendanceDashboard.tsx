
import React, { useState } from 'react';
import { Batch, Student, BatchAssignment, AttendanceStatus, AttendanceRecord, Teacher, Instrument } from '../types';
import { EditStudentModal } from './StudentManagement';

interface AttendanceProps {
  onMark: (records: AttendanceRecord[]) => void;
  students: Student[];
  enrollments: BatchAssignment[];
  batches: Batch[];
  teachers: Teacher[];
  instruments: Instrument[];
  onUpdateStudent: (student: Student) => void;
  onUpdateAssignments: (studentId: string, assignments: BatchAssignment[]) => void;
}

const AttendanceDashboard: React.FC<AttendanceProps> = ({ 
  onMark, students, enrollments, batches, teachers, instruments, onUpdateStudent, onUpdateAssignments 
}) => {
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [markedList, setMarkedList] = useState<Record<string, AttendanceStatus>>({});
  const [quickEditStudent, setQuickEditStudent] = useState<Student | null>(null);

  const activeBatch = batches.find(b => b.id === selectedBatchId);
  const enrolledStudents = selectedBatchId 
    ? enrollments
        .filter(e => e.batch_id === selectedBatchId)
        .map(e => students.find(s => s.id === e.enrollment_id.replace('e-', '')))
        .filter(Boolean) as Student[]
    : [];

  const handleToggle = (studentId: string, status: AttendanceStatus) => {
    setMarkedList(prev => ({ ...prev, [studentId]: status }));
  };

  const markAllPresent = () => {
    const all: Record<string, AttendanceStatus> = {};
    enrolledStudents.forEach(s => { all[s.id] = AttendanceStatus.PRESENT; });
    setMarkedList(all);
  };

  const handleSubmit = () => {
    const records: AttendanceRecord[] = enrolledStudents.map(s => ({
      id: `att-${Date.now()}-${s.id}`,
      date: attendanceDate,
      batch_id: selectedBatchId,
      student_id: `e-${s.id}`,
      status: markedList[s.id] || AttendanceStatus.PRESENT,
      source: 'dashboard',
      finalized_at: new Date().toISOString()
    }));
    onMark(records);
    alert("Attendance submitted successfully!");
    setSelectedBatchId('');
    setMarkedList({});
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Select Batch</label>
          <select 
            value={selectedBatchId} 
            onChange={e => { setSelectedBatchId(e.target.value); setMarkedList({}); }}
            className="w-full p-3 border border-slate-300 rounded-lg outline-none"
          >
            <option value="">-- Choose a Scheduled Batch --</option>
            {batches.map(b => (
              <option key={b.id} value={b.id}>{b.recurrence} - {teachers.find(t => t.id === b.teacher_id)?.name}</option>
            ))}
          </select>
        </div>
        <div className="w-full md:w-64 space-y-1">
          <label className="text-sm font-semibold text-slate-700">Class Date</label>
          <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg outline-none" />
        </div>
      </div>

      {!selectedBatchId ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <span className="text-6xl mb-4">🎵</span>
          <p>Please select a batch to start marking attendance.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-xl">
            <div>
              <h4 className="font-bold text-indigo-900">{activeBatch?.recurrence}</h4>
              <p className="text-xs text-indigo-700">{enrolledStudents.length} Students Enrolled</p>
            </div>
            <button 
              onClick={markAllPresent}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-indigo-700"
            >
              Mark All Present
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrolledStudents.map(student => {
              const currentStatus = markedList[student.id] || AttendanceStatus.PRESENT;
              const assignment = enrollments.find(e => e.enrollment_id === `e-${student.id}` && e.batch_id === selectedBatchId);
              const lowBalance = (assignment?.classes_remaining || 0) <= 1;

              return (
                <div key={student.id} className="p-4 border border-slate-200 rounded-xl flex flex-col justify-between bg-white shadow-sm relative overflow-hidden">
                  {lowBalance && <div className="absolute top-0 right-0 px-2 py-0.5 bg-red-100 text-red-600 text-[8px] font-black uppercase">Low Balance</div>}
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                        {student.first_name[0]}{student.last_name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{student.first_name} {student.last_name}</p>
                        <p className="text-[10px] text-indigo-600 font-bold">{assignment?.classes_remaining || 0} classes left</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setQuickEditStudent(student)}
                      className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"
                      title="Quick manage enrollment"
                    >
                      ⚙️
                    </button>
                  </div>
                  
                  <div className="flex gap-2">
                    {(Object.values(AttendanceStatus) as AttendanceStatus[]).map(status => (
                      <button
                        key={status}
                        onClick={() => handleToggle(student.id, status)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          currentStatus === status 
                          ? status === 'present' ? 'bg-green-600 text-white' : status === 'absent' ? 'bg-red-600 text-white' : 'bg-amber-600 text-white'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {status.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-10 flex justify-end border-t border-slate-100">
            <button 
              onClick={handleSubmit}
              className="px-10 py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-colors"
            >
              Confirm & Save Attendance
            </button>
          </div>
        </div>
      )}

      {quickEditStudent && (
        <EditStudentModal 
          student={quickEditStudent} 
          enrollments={enrollments.filter(e => e.enrollment_id === `e-${quickEditStudent.id}`)}
          batches={batches}
          instruments={instruments}
          onClose={() => setQuickEditStudent(null)}
          onSaveStudent={onUpdateStudent}
          onSaveAssignments={onUpdateAssignments}
        />
      )}
    </div>
  );
};

export default AttendanceDashboard;
