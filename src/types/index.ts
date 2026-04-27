export interface Student {
  id: string;
  name: string;
  roll_number: string;
  class: string;
  created_at?: string;
}

export interface Subject {
  id: string;
  name: string;
  max_marks: number;
  created_at?: string;
}

export interface Result {
  id: string;
  student_id: string;
  subject_id: string;
  marks_obtained: number;
  created_at?: string;
  student?: Student;
  subject?: Subject;
}

export type UserRole = 'admin' | 'student';
