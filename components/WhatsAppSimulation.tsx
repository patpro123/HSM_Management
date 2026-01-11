
import React, { useState } from 'react';
import { Student, Batch, AttendanceRecord, AttendanceStatus } from '../types';
import { parseAttendanceText } from '../geminiService';

interface WASimProps {
  students: Student[];
  batches: Batch[];
  onConfirm: (records: AttendanceRecord[]) => void;
}

const WhatsAppSimulation: React.FC<WASimProps> = ({ students, batches, onConfirm }) => {
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [draft, setDraft] = useState<any[] | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id || '');
  const [showConfig, setShowConfig] = useState(false);

  const handleSimulate = async () => {
    if (!message.trim()) return;
    setIsProcessing(true);
    
    // Get student names for context
    const batchStudents = students.map(s => `${s.first_name} ${s.last_name}`);
    
    try {
      const result = await parseAttendanceText(message, batchStudents);
      setDraft(result.attendance);
    } catch (error) {
      console.error(error);
      alert("AI processing failed. Check API Key.");
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmDraft = () => {
    if (!draft) return;
    
    const records: AttendanceRecord[] = draft.map((item: any, i: number) => {
      const student = students.find(s => `${s.first_name} ${s.last_name}`.toLowerCase().includes(item.studentName.toLowerCase()));
      return {
        id: `wa-${Date.now()}-${i}`,
        date: new Date().toISOString().split('T')[0],
        batch_id: selectedBatchId,
        student_id: `e-${student?.id || 'unknown'}`,
        status: (item.status.toLowerCase() as AttendanceStatus) || AttendanceStatus.PRESENT,
        source: 'whatsapp',
        finalized_at: new Date().toISOString()
      };
    });

    onConfirm(records);
    alert("WhatsApp Draft Finalized!");
    setDraft(null);
    setMessage('');
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col h-[700px] relative">
      <div className="bg-slate-100 rounded-3xl overflow-hidden shadow-2xl border-8 border-slate-800 flex flex-col h-full relative z-10">
        {/* Phone Header */}
        <div className="bg-slate-800 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center font-bold">HSM</div>
            <div>
              <p className="font-bold text-sm">HSM Attendance Bot</p>
              <p className="text-[10px] text-emerald-400">Online • Simulation Mode</p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button 
              onClick={() => setShowConfig(true)}
              className="text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded transition-colors"
            >
              ⚙️ Setup Real API
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#e5ddd5]">
          <div className="bg-white p-3 rounded-lg shadow-sm max-w-[80%] text-sm">
            <p className="text-slate-500 text-[10px] mb-1">System 10:00 AM</p>
            Hello Teacher! Please send the attendance for your batch today.
          </div>

          {draft && (
            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 shadow-lg text-sm space-y-2 animate-in fade-in slide-in-from-bottom-2">
              <h5 className="font-bold text-indigo-900 mb-2">AI Drafted Attendance</h5>
              <div className="space-y-1">
                {draft.map((d, i) => (
                  <div key={i} className="flex justify-between items-center bg-white p-2 rounded border border-indigo-100">
                    <span className="font-medium">{d.studentName}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {d.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
              <button 
                onClick={confirmDraft}
                className="w-full mt-4 py-2 bg-emerald-600 text-white rounded-lg font-bold shadow-md"
              >
                Confirm All
              </button>
              <button onClick={() => setDraft(null)} className="w-full text-[10px] text-slate-500 underline uppercase">Retry AI analysis</button>
            </div>
          )}

          {message && !draft && (
            <div className="bg-[#dcf8c6] p-3 rounded-lg shadow-sm max-w-[80%] ml-auto text-sm">
              <p className="text-slate-500 text-[10px] mb-1 text-right">You 10:15 AM</p>
              {message}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="bg-white p-4 space-y-3">
          <select 
            value={selectedBatchId} 
            onChange={e => setSelectedBatchId(e.target.value)}
            className="w-full p-2 text-xs border border-slate-200 rounded outline-none"
          >
            {batches.map(b => <option key={b.id} value={b.id}>{b.recurrence}</option>)}
          </select>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={message} 
              onChange={e => setMessage(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSimulate()}
              placeholder="Present: Arjun, Sana; Absent: Rahul" 
              className="flex-1 p-3 bg-slate-100 rounded-full text-sm outline-none"
            />
            <button 
              onClick={handleSimulate}
              disabled={isProcessing}
              className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center text-xl shadow-lg active:scale-95 transition-transform"
            >
              {isProcessing ? '⏳' : '✈️'}
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400">Simulation: Sends message to Gemini AI for parsing.</p>
        </div>
      </div>

      {/* Configuration Modal */}
      {showConfig && (
        <div className="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-sm rounded-3xl p-6 text-white flex flex-col overflow-y-auto animate-in fade-in">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Connect Real WhatsApp</h3>
            <button onClick={() => setShowConfig(false)} className="text-2xl text-slate-400 hover:text-white">&times;</button>
          </div>

          <div className="space-y-6 text-sm">
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <h4 className="font-bold text-indigo-400 mb-2">Step 1: Backend Required</h4>
              <p className="text-slate-300 leading-relaxed">
                You cannot connect WhatsApp Webhooks directly to this React app. You need a Node.js/Python server to receive the data from Meta.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs uppercase font-bold text-slate-500">Your Webhook URL (Server)</label>
                <input disabled value="https://api.your-backend.com/webhook" className="w-full bg-slate-800 border border-slate-700 p-3 rounded-lg text-slate-400 cursor-not-allowed" />
              </div>
              
              <div className="space-y-1">
                <label className="text-xs uppercase font-bold text-slate-500">Meta Phone Number ID</label>
                <input placeholder="e.g., 105938573..." className="w-full bg-slate-900 border border-slate-600 p-3 rounded-lg focus:border-indigo-500 outline-none transition-colors" />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase font-bold text-slate-500">Meta Access Token</label>
                <input type="password" placeholder="EAAG..." className="w-full bg-slate-900 border border-slate-600 p-3 rounded-lg focus:border-indigo-500 outline-none transition-colors" />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-700">
              <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl transition-colors">
                Save Configuration
              </button>
              <p className="text-[10px] text-center mt-3 text-slate-500">
                This will allow your backend to verify requests.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatsAppSimulation;
