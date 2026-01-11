
import React, { useState, useEffect } from 'react';
import { 
  Student, 
  Instrument, 
  Batch, 
  AttendanceRecord, 
  PaymentRecord, 
  AttendanceStatus, 
  BatchAssignment,
  PaymentFrequency,
  Teacher
} from './types';
import { MOCK_INSTRUMENTS, MOCK_BATCHES, MOCK_TEACHERS } from './mockData';
import EnrollmentForm from './components/EnrollmentForm';
import AttendanceDashboard from './components/AttendanceDashboard';
import PaymentModule from './components/PaymentModule';
import WhatsAppSimulation from './components/WhatsAppSimulation';
import StatsOverview from './components/StatsOverview';
import TeacherPayouts from './components/TeacherPayouts';
import StudentManagement from './components/StudentManagement';
import TeacherManagement from './components/TeacherManagement';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'enroll' | 'attendance' | 'payments' | 'whatsapp' | 'payouts' | 'students' | 'teachers'>('stats');
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>(MOCK_TEACHERS);
  const [batches, setBatches] = useState<Batch[]>(MOCK_BATCHES);
  const [enrollments, setEnrollments] = useState<BatchAssignment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    const initialStudents: Student[] = [
      {
        id: 's1',
        first_name: 'Arjun',
        last_name: 'Reddy',
        email: 'arjun@example.com',
        dob: '2010-05-15',
        address: 'Banjara Hills, Hyderabad',
        guardian_name: 'Suresh Reddy',
        telephone: '9000012345',
        date_of_joining: '2023-01-01'
      },
      {
        id: 's2',
        first_name: 'Sana',
        last_name: 'Khan',
        email: 'sana@example.com',
        dob: '2012-08-20',
        address: 'Jubilee Hills, Hyderabad',
        guardian_name: 'Ahmed Khan',
        telephone: '9000067890',
        date_of_joining: '2023-02-15'
      }
    ];
    setStudents(initialStudents);

    const initialAssignments: BatchAssignment[] = [
      { id: 'ba1', enrollment_id: 'e-s1', batch_id: 'b1', payment_frequency: PaymentFrequency.MONTHLY, classes_remaining: 5 },
      { id: 'ba2', enrollment_id: 'e-s2', batch_id: 'b1', payment_frequency: PaymentFrequency.QUARTERLY, classes_remaining: 18 }
    ];
    setEnrollments(initialAssignments);
  }, []);

  const handleEnroll = (newStudent: Student, assignments: Omit<BatchAssignment, 'id' | 'enrollment_id'>[]) => {
    setStudents(prev => [...prev, newStudent]);
    const formattedAssignments = assignments.map((a, i) => ({
      ...a,
      id: `ba-${Date.now()}-${i}`,
      enrollment_id: `e-${newStudent.id}`
    }));
    setEnrollments(prev => [...prev, ...formattedAssignments]);
    setActiveTab('students');
  };

  const updateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
  };

  const updateAssignments = (studentId: string, updated: BatchAssignment[]) => {
    setEnrollments(prev => {
      const filtered = prev.filter(e => e.enrollment_id !== `e-${studentId}`);
      return [...filtered, ...updated];
    });
  };

  const markAttendance = (records: AttendanceRecord[]) => {
    setAttendance(prev => [...prev, ...records]);
    setEnrollments(prev => prev.map(assign => {
      const match = records.find(r => r.student_id === assign.enrollment_id && r.status === AttendanceStatus.PRESENT);
      if (match) {
        return { ...assign, classes_remaining: Math.max(0, assign.classes_remaining - 1) };
      }
      return assign;
    }));
  };

  const addPayment = (payment: PaymentRecord) => {
    setPayments(prev => [...prev, payment]);
    setEnrollments(prev => prev.map(assign => {
      if (assign.enrollment_id === payment.student_id) {
        return { ...assign, classes_remaining: assign.classes_remaining + payment.classes_count };
      }
      return assign;
    }));
  };

  // Teacher Management Handlers
  const handleSaveTeacher = (updatedTeacher: Teacher) => {
    setTeachers(prev => {
      const exists = prev.find(t => t.id === updatedTeacher.id);
      if (exists) {
        return prev.map(t => t.id === updatedTeacher.id ? updatedTeacher : t);
      } else {
        return [...prev, updatedTeacher];
      }
    });
  };

  const handleUpdateBatchAssignments = (teacherId: string, assignedBatchIds: string[]) => {
    setBatches(prev => prev.map(batch => {
      // If batch is in the new list, set teacher_id to this teacher
      if (assignedBatchIds.includes(batch.id)) {
        return { ...batch, teacher_id: teacherId };
      }
      // If batch WAS assigned to this teacher but is NOT in the new list, unassign it (or leave it? usually unassign)
      if (batch.teacher_id === teacherId && !assignedBatchIds.includes(batch.id)) {
        return { ...batch, teacher_id: '' }; // Set to empty string or handle unassigned logic
      }
      return batch;
    }));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <nav className="w-full md:w-64 bg-slate-900 text-white p-6 flex-shrink-0 flex flex-col">
        <div className="flex flex-col items-center gap-4 mb-8 text-center">
          <div className="w-full bg-white rounded-xl overflow-hidden p-2 flex items-center justify-center">
            <img 
              src="https://hsm-hyd.com/wp-content/uploads/2021/04/hsm-logo.jpg" 
              alt="HSM Logo" 
              className="w-full h-auto object-contain"
            />
          </div>
          <h1 className="text-sm font-black tracking-widest text-indigo-400 uppercase mt-2">HSM Admin Portal</h1>
        </div>
        <ul className="space-y-2 flex-1">
          <li>
            <button onClick={() => setActiveTab('stats')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'stats' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              📊 <span className="ml-2">Overview</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('students')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'students' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              👥 <span className="ml-2">Students</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('teachers')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'teachers' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              👨‍🏫 <span className="ml-2">Teachers</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('enroll')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'enroll' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              📝 <span className="ml-2">Enrollment</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('attendance')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'attendance' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              📅 <span className="ml-2">Attendance</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('payments')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'payments' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              💳 <span className="ml-2">Payments</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('payouts')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'payouts' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              💰 <span className="ml-2">Teacher Payouts</span>
            </button>
          </li>
          <li>
            <button onClick={() => setActiveTab('whatsapp')} className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${activeTab === 'whatsapp' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
              💬 <span className="ml-2">WhatsApp AI</span>
            </button>
          </li>
        </ul>
        <div className="mt-auto pt-6 text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center border-t border-slate-800">
          Hyderabad School of Music
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-10 overflow-y-auto max-h-screen">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 capitalize">{activeTab.replace('-', ' ')}</h2>
            <p className="text-slate-500 font-medium italic">"Unleash the <span className="text-red-500 not-italic font-bold">MUSICIAN</span> in you"</p>
          </div>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 min-h-[600px]">
          {activeTab === 'stats' && <StatsOverview students={students} enrollments={enrollments} attendance={attendance} payments={payments} onNavigate={setActiveTab} />}
          {activeTab === 'students' && <StudentManagement students={students} enrollments={enrollments} batches={batches} instruments={MOCK_INSTRUMENTS} onUpdateStudent={updateStudent} onUpdateAssignments={updateAssignments} />}
          {activeTab === 'teachers' && <TeacherManagement teachers={teachers} batches={batches} attendance={attendance} onSaveTeacher={handleSaveTeacher} onUpdateBatches={handleUpdateBatchAssignments} />}
          {activeTab === 'enroll' && <EnrollmentForm onSubmit={handleEnroll} instruments={MOCK_INSTRUMENTS} batches={batches} />}
          {activeTab === 'attendance' && <AttendanceDashboard onMark={markAttendance} students={students} enrollments={enrollments} batches={batches} teachers={teachers} instruments={MOCK_INSTRUMENTS} onUpdateStudent={updateStudent} onUpdateAssignments={updateAssignments} />}
          {activeTab === 'payments' && <PaymentModule onPay={addPayment} students={students} enrollments={enrollments} instruments={MOCK_INSTRUMENTS} />}
          {activeTab === 'payouts' && <TeacherPayouts teachers={teachers} batches={batches} attendance={attendance} />}
          {activeTab === 'whatsapp' && <WhatsAppSimulation students={students} batches={batches} onConfirm={markAttendance} />}
        </div>
      </main>
    </div>
  );
};

export default App;
