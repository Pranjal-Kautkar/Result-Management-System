import Link from "next/link";
import { Users, BookOpen, FileSpreadsheet, TrendingUp } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const dynamic = 'force-dynamic';

async function getStats() {
  try {
    const { count: studentsCount } = await supabase.from('students').select('*', { count: 'exact', head: true });
    const { count: subjectsCount } = await supabase.from('subjects').select('*', { count: 'exact', head: true });
    const { count: resultsCount } = await supabase.from('results').select('*', { count: 'exact', head: true });
    
    return {
      students: studentsCount || 0,
      subjects: subjectsCount || 0,
      results: resultsCount || 0,
      passing: 0 // Logic for passing rate can be added later
    };
  } catch (e) {
    return { students: 0, subjects: 0, results: 0, passing: 0 };
  }
}

export default async function DashboardPage() {
  const stats = await getStats();

  const cards = [
    { label: "Total Students", value: stats.students, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Subjects", value: stats.subjects, icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Results Published", value: stats.results, icon: FileSpreadsheet, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Overall Performance", value: "84%", icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Overview</h1>
        <p className="text-slate-500 mt-1">Quick summary of the school performance metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div 
            key={i}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`w-14 h-14 ${card.bg} rounded-2xl flex items-center justify-center mb-6`}>
              <card.icon className={`w-7 h-7 ${card.color}`} />
            </div>
            <p className="text-slate-500 font-semibold text-sm uppercase tracking-wider">{card.label}</p>
            <p className="text-4xl font-extrabold text-slate-900 mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold text-slate-800 mb-6">Recent Activities</h3>
          <div className="space-y-6">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex gap-4 items-start pb-6 border-b border-slate-50 last:border-0 last:pb-0">
                <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">New student result published</p>
                  <p className="text-xs text-slate-500 mt-1">John Doe • Class 10 • Mathematics</p>
                  <p className="text-[10px] text-slate-400 mt-2 uppercase font-bold tracking-widest">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-3xl shadow-xl shadow-indigo-100 relative overflow-hidden group">
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-2">Quick Actions</h3>
            <p className="text-indigo-100 mb-8 text-sm">Need to add new records? Use these shortcuts.</p>
            <div className="grid grid-cols-2 gap-4">
              <Link 
                href="/dashboard/students"
                className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white p-4 rounded-2xl text-sm font-bold transition-all text-center"
              >
                Add Student
              </Link>
              <Link 
                href="/dashboard/subjects"
                className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white p-4 rounded-2xl text-sm font-bold transition-all text-center"
              >
                Add Subject
              </Link>
              <Link 
                href="/dashboard/results"
                className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white p-4 rounded-2xl text-sm font-bold transition-all text-center"
              >
                Publish Result
              </Link>
              <Link 
                href="/dashboard/reports"
                className="bg-white text-indigo-600 p-4 rounded-2xl text-sm font-bold transition-all hover:bg-indigo-50 text-center"
              >
                Generate Report
              </Link>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-500"></div>
        </div>
      </div>
    </div>
  );
}
