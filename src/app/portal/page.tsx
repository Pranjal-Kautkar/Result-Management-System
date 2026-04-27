"use client";

export const dynamic = 'force-dynamic';

import { useState } from "react";
import { Search, GraduationCap, Printer, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Student, Result, Subject } from "@/types";
import { cn } from "@/lib/utils";

export default function StudentPortal() {
  const [rollNumber, setRollNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState<Student | null>(null);
  const [results, setResults] = useState<(Result & { subject: Subject })[]>([]);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollNumber) return;

    setLoading(true);
    setError("");
    setStudent(null);
    setResults([]);

    try {
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('roll_number', rollNumber)
        .single();

      if (studentError || !studentData) {
        setError("Student not found. Please check the roll number.");
        setLoading(false);
        return;
      }

      const { data: resultsData, error: resultsError } = await supabase
        .from('results')
        .select('*, subject:subjects(*)')
        .eq('student_id', studentData.id);

      if (resultsError) throw resultsError;

      setStudent(studentData);
      setResults(resultsData as any);
    } catch (err) {
      setError("An error occurred while fetching results.");
    } finally {
      setLoading(false);
    }
  };

  const totalMarks = results.reduce((acc, curr) => acc + curr.marks_obtained, 0);
  const totalMaxMarks = results.reduce((acc, curr) => acc + (curr.subject?.max_marks || 100), 0);
  const percentage = totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col items-center mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-100">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Student Portal</h1>
          <p className="text-slate-500 mt-2">Enter your roll number to check your semester results</p>
        </div>

        {!student ? (
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 max-w-xl mx-auto transition-all animate-in zoom-in-95 duration-500">
            <form onSubmit={handleSearch} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3 ml-1">Roll Number</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  </div>
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. S100234"
                    className="block w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none text-lg font-medium"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-left-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
              >
                {loading ? "Searching..." : (
                  <>
                    Find My Result
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
              <div className="bg-indigo-600 p-10 text-white relative">
                <div className="relative z-10">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-3xl font-extrabold tracking-tight mb-2">{student.name}</h2>
                      <p className="text-indigo-100 font-medium text-lg">Class: {student.class} • Roll No: {student.roll_number}</p>
                    </div>
                    <button 
                      onClick={() => window.print()}
                      className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm border border-white/20"
                    >
                      <Printer className="w-6 h-6" />
                    </button>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
              </div>

              <div className="p-10">
                <div className="overflow-hidden border border-slate-100 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Max Marks</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Obtained</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {results.map((res) => {
                        const pass = res.marks_obtained >= (res.subject?.max_marks || 100) * 0.35;
                        return (
                          <tr key={res.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-5 font-bold text-slate-800">{res.subject?.name}</td>
                            <td className="px-6 py-5 text-slate-600 font-medium">{res.subject?.max_marks}</td>
                            <td className="px-6 py-5 text-slate-900 font-extrabold">{res.marks_obtained}</td>
                            <td className="px-6 py-5">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                                pass ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                              )}>
                                {pass ? "Pass" : "Fail"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Total Marks</p>
                    <p className="text-3xl font-extrabold text-slate-900">{totalMarks} / {totalMaxMarks}</p>
                  </div>
                  <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 text-center">
                    <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1">Percentage</p>
                    <p className="text-3xl font-extrabold text-indigo-700">{percentage.toFixed(2)}%</p>
                  </div>
                  <div className="bg-slate-900 p-6 rounded-2xl text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Final Result</p>
                    <p className={cn(
                      "text-3xl font-extrabold",
                      percentage >= 35 ? "text-emerald-400" : "text-red-400"
                    )}>
                      {percentage >= 35 ? "PASSED" : "FAILED"}
                    </p>
                  </div>
                </div>

                <div className="mt-10 text-center">
                  <button 
                    onClick={() => {
                      setStudent(null);
                      setRollNumber("");
                    }}
                    className="text-slate-500 hover:text-indigo-600 font-bold text-sm transition-colors uppercase tracking-widest"
                  >
                    ← Check Another Roll Number
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
