"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, BookOpen } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Subject } from "@/types";
import { cn } from "@/lib/utils";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSubject, setCurrentSubject] = useState<Partial<Subject>>({});
  const [searchTerm, setSearchTerm] = useState("");

  const fetchSubjects = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setSubjects(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const subjectData = {
      name: currentSubject.name,
      max_marks: currentSubject.max_marks || 100,
      credits: currentSubject.credits || 3,
    };

    try {
      let result;
      if (currentSubject.id) {
        result = await supabase.from('subjects').update(subjectData).eq('id', currentSubject.id);
      } else {
        result = await supabase.from('subjects').insert([subjectData]);
      }

      if (result.error) {
        throw result.error;
      }

      setIsModalOpen(false);
      setCurrentSubject({});
      fetchSubjects();
    } catch (err: any) {
      console.error("Error saving subject:", err);
      alert("Error saving subject: " + (err.message || "Unknown error"));
    }
  };

  const deleteSubject = async (id: string) => {
    if (confirm("Are you sure you want to delete this subject? This will also delete all results for this subject.")) {
      await supabase.from('subjects').delete().eq('id', id);
      fetchSubjects();
    }
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Subjects</h1>
          <p className="text-slate-500 mt-1">Manage academic subjects and grading scales.</p>
        </div>
        <button 
          onClick={() => {
            setCurrentSubject({ max_marks: 100 });
            setIsModalOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-100 transition-all active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" />
          Add Subject
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by subject name..."
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm font-medium text-slate-500">
            Total Subjects: <span className="text-slate-900 font-bold">{filteredSubjects.length}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Subject Name</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Max Marks</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Credits</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Created At</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-10 text-center text-slate-400 italic">Loading subjects...</td>
                </tr>
              ) : filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-10 text-center text-slate-400 italic">No subjects found.</td>
                </tr>
              ) : filteredSubjects.map((subject) => (
                <tr key={subject.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-slate-800">{subject.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-sm font-bold">
                      {subject.max_marks}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold">
                      {subject.credits || 3}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-slate-400 text-sm">
                    {subject.created_at ? new Date(subject.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          setCurrentSubject(subject);
                          setIsModalOpen(true);
                        }}
                        className="p-2 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteSubject(subject.id)}
                        className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800">
                {currentSubject.id ? "Edit Subject" : "Add New Subject"}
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
                <label className="block text-sm font-bold text-slate-700 mb-2">Subject Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all"
                  value={currentSubject.name || ""}
                  onChange={(e) => setCurrentSubject({...currentSubject, name: e.target.value})}
                  placeholder="e.g. Mathematics"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Maximum Marks</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all"
                    value={currentSubject.max_marks || 100}
                    onChange={(e) => setCurrentSubject({...currentSubject, max_marks: parseInt(e.target.value)})}
                    placeholder="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Credits</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all"
                    value={currentSubject.credits || 3}
                    onChange={(e) => setCurrentSubject({...currentSubject, credits: parseInt(e.target.value)})}
                    placeholder="3"
                  />
                </div>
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
                  className="flex-1 py-3 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-100 transition-all active:scale-[0.98]"
                >
                  {currentSubject.id ? "Save Changes" : "Create Subject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
