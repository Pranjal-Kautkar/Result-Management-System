-- Supabase Schema for Result Management System

-- 1. Profiles (for syncing Clerk users)
CREATE TABLE profiles (
    id TEXT PRIMARY KEY, -- This will be the Clerk User ID
    name TEXT,
    email TEXT,
    role TEXT DEFAULT 'admin', -- 'admin' or 'student'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Students Table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    roll_number TEXT NOT NULL UNIQUE,
    class TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Subjects Table
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    max_marks INTEGER NOT NULL DEFAULT 100,
    credits INTEGER NOT NULL DEFAULT 3, -- For CGPA calculation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Results Table
CREATE TABLE results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    marks_obtained INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- Policies (Adjust these based on Clerk Auth integration)
-- For testing: allow all actions
CREATE POLICY "Enable all for all" ON profiles FOR ALL USING (true);
CREATE POLICY "Enable all for all" ON students FOR ALL USING (true);
CREATE POLICY "Enable all for all" ON subjects FOR ALL USING (true);
CREATE POLICY "Enable all for all" ON results FOR ALL USING (true);

-- Public access to students for roll number lookup
CREATE POLICY "Public roll number lookup" ON students FOR SELECT USING (true);
-- Public access to subjects (to see subject names in results)
CREATE POLICY "Public subject access" ON subjects FOR SELECT USING (true);
-- Public access to results for lookup
CREATE POLICY "Public results access" ON results FOR SELECT USING (true);
