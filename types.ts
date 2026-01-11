
export enum PayoutType {
  FIXED = 'fixed',
  PER_CLASS = 'per_class'
}

export enum PaymentFrequency {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly'
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  EXCUSED = 'excused'
}

export interface Teacher {
  id: string;
  name: string;
  phone: string;
  email: string;
  payout_type: PayoutType;
  rate: number;
}

export interface Instrument {
  id: string;
  name: string;
  online_supported: boolean;
  max_batch_size: number;
}

export interface Batch {
  id: string;
  instrument_id: string;
  teacher_id: string;
  recurrence: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  capacity: number;
  is_makeup: boolean;
}

export interface Student {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  dob: string;
  address: string;
  guardian_name: string;
  telephone: string;
  date_of_joining: string;
}

export interface BatchAssignment {
  id: string;
  enrollment_id: string;
  batch_id: string;
  payment_frequency: PaymentFrequency;
  classes_remaining: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  batch_id: string;
  student_id: string;
  status: AttendanceStatus;
  source: 'dashboard' | 'whatsapp';
  finalized_at?: string;
}

export interface PaymentRecord {
  id: string;
  student_id: string;
  amount: number;
  classes_count: number;
  method: string;
  timestamp: string;
}
