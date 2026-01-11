
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Student, BatchAssignment, AttendanceRecord, PaymentRecord } from '../types';

interface StatsProps {
  students: Student[];
  enrollments: BatchAssignment[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  onNavigate?: (tab: 'stats' | 'enroll' | 'attendance' | 'payments' | 'whatsapp' | 'payouts' | 'students') => void;
}

const StatsOverview: React.FC<StatsProps> = ({ students, enrollments, attendance, payments, onNavigate }) => {
  const totalRevenue = payments.reduce((acc, p) => acc + p.amount, 0);
  const activeStudents = students.length;
  
  // Chart data: Monthly enrollment (simulated)
  const chartData = [
    { name: 'Jan', students: 10 },
    { name: 'Feb', students: 15 },
    { name: 'Mar', students: students.length },
  ];

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={activeStudents.toString()} 
          icon="👥" 
          color="bg-blue-500" 
          onClick={() => onNavigate?.('students')}
        />
        <StatCard 
          title="Revenue (INR)" 
          value={`₹${totalRevenue}`} 
          icon="💰" 
          color="bg-emerald-500" 
          onClick={() => onNavigate?.('payments')}
        />
        <StatCard 
          title="Total Batches" 
          value="4" 
          icon="🎸" 
          color="bg-indigo-500" 
          onClick={() => onNavigate?.('enroll')}
        />
        <StatCard 
          title="Attendance Portal" 
          value="Active" 
          icon="📅" 
          color="bg-amber-500" 
          onClick={() => onNavigate?.('attendance')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Student Growth</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Recent Payments</h3>
            <button 
              onClick={() => onNavigate?.('payments')}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-4">
            {payments.length === 0 ? (
              <p className="text-slate-400 text-center py-10">No payments recorded yet.</p>
            ) : (
              payments.slice(0, 5).map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">₹</div>
                    <div>
                      <p className="font-medium">₹{p.amount}</p>
                      <p className="text-xs text-slate-500">{new Date(p.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded uppercase">{p.method}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, onClick }: { title: string; value: string; icon: string; color: string; onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all text-left"
  >
    <div className={`w-12 h-12 ${color} text-white flex-shrink-0 flex items-center justify-center text-2xl rounded-lg mr-4 shadow-inner`}>
      {icon}
    </div>
    <div className="overflow-hidden">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{title}</p>
      <p className="text-xl font-black text-slate-900 truncate">{value}</p>
    </div>
    <div className="ml-auto text-slate-300 group-hover:text-indigo-400">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </div>
  </button>
);

export default StatsOverview;
