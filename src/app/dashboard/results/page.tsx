"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, FileSpreadsheet } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Result, Student, Subject } from "@/types";
import { cn } from "@/lib/utils";

export default function ResultsPage() {
  const [results, setResults] = useState<(Result & { student: Student, subject: Subject })[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentResult, setCurrentResult] = useState<Partial<Result>>({});
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch students and subjects for dropdowns
    const [studentsRes, subjectsRes, resultsRes] = await Promise.all([
      supabase.from('students').select('*').order('name'),
      supabase.from('subjects').select('*').order('name'),
      supabase.from('results').select('*, student:students(*), subject:subjects(*)').order('created_at', { ascending: false })
    ]);

    if (studentsRes.data) setStudents(studentsRes.data);
    if (subjectsRes.data) setSubjects(subjectsRes.data);
    if (resultsRes.data) setResults(resultsRes.data as any);
    
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resultData = {
      student_id: currentResult.student_id,
      subject_id: currentResult.subject_id,
      marks_obtained: currentResult.marks_obtained,
    };

    try {
      let result;
      if (currentResult.id) {
        result = await supabase.from('results').update(resultData).eq('id', currentResult.id);
      } else {
        result = await supabase.from('results').insert([resultData]);
      }

      if (result.error) {
        throw result.error;
      }

      setIsModalOpen(false);
      setCurrentResult({});
      fetchData();
    } catch (err: any) {
      console.error("Error saving result:", err);
      alert("Error saving result: " + (err.message || "Unknown error"));
    }
  };

  const deleteResult = async (id: string) => {
    if (confirm("Are you sure you want to delete this result?")) {
      await supabase.from('results').delete().eq('id', id);
      fetchData();
    }
  };

  const filteredResults = results.filter(r => 
    r.student?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.student?.roll_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.subject?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Results</h1>
          <p className="text-slate-500 mt-1">Publish and manage student examination scores.</p>
        </div>
        <button 
          onClick={() => {
            setCurrentResult({});
            setIsModalOpen(true);
          }}
          className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-amber-100 transition-all active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" />
          Publish Result
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by student or subject..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-amber-500/5 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm font-medium text-slate-500">
            Total Results: <span className="text-slate-900 font-bold">{filteredResults.length}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Marks</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Grade</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-slate-400 italic">Loading results...</td>
                </tr>
              ) : filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-slate-400 italic">No results found.</td>
                </tr>
              ) : filteredResults.map((result) => {
                const percentage = (result.marks_obtained / (result.subject?.max_marks || 100)) * 100;
                let grade = "F";
                let color = "text-red-600 bg-red-50";
                if (percentage >= 90) { grade = "A+"; color = "text-emerald-600 bg-emerald-50"; }
                else if (percentage >= 80) { grade = "A"; color = "text-emerald-500 bg-emerald-50"; }
                else if (percentage >= 70) { grade = "B"; color = "text-blue-600 bg-blue-50"; }
                else if (percentage >= 60) { grade = "C"; color = "text-amber-600 bg-amber-50"; }
                else if (percentage >= 35) { grade = "D"; color = "text-slate-600 bg-slate-50"; }

                return (
                  <tr key={result.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{result.student?.name}</span>
                        <span className="text-xs text-slate-500 font-mono">{result.student?.roll_number}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-medium text-slate-700">{result.subject?.name}</td>
                    <td className="px-8 py-5">
                      <span className="font-extrabold text-slate-900">{result.marks_obtained}</span>
                      <span className="text-slate-400 text-xs ml-1">/ {result.subject?.max_marks}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={cn("px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider", color)}>
                        {grade}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setCurrentResult(result);
                            setIsModalOpen(true);
                          }}
                          className="p-2 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteResult(result.id)}
                          className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800">
                {currentResult.id ? "Edit Result" : "Publish New Result"}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Select Student</label>
                <select 
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-amber-500/5 outline-none transition-all appearance-none"
                  value={currentResult.student_id || ""}
                  onChange={(e) => setCurrentResult({...currentResult, student_id: e.target.value})}
                >
                  <option value="">Choose a student...</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.roll_number})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Select Subject</label>
                <select 
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-amber-500/5 outline-none transition-all appearance-none"
                  value={currentResult.subject_id || ""}
                  onChange={(e) => setCurrentResult({...currentResult, subject_id: e.target.value})}
                >
                  <option value="">Choose a subject...</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name} (Max: {s.max_marks})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Marks Obtained</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-amber-500/5 outline-none transition-all"
                  value={currentResult.marks_obtained || ""}
                  onChange={(e) => setCurrentResult({...currentResult, marks_obtained: parseInt(e.target.value)})}
                  placeholder="e.g. 85"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 px-6 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-lg shadow-amber-100 transition-all active:scale-[0.98]"
                >
                  {currentResult.id ? "Update Result" : "Publish Result"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
