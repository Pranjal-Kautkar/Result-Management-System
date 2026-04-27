"use client";

import { useEffect, useState } from "react";
import { Printer, FileText, Download, TrendingUp } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Student, Result, Subject } from "@/types";
import { cn } from "@/lib/utils";

export default function ReportsPage() {
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [studentsRes, resultsRes] = await Promise.all([
        supabase.from('students').select('*'),
        supabase.from('results').select('*, subject:subjects(*)')
      ]);

      if (studentsRes.data && resultsRes.data) {
        const compiled = studentsRes.data.map(student => {
          const studentResults = resultsRes.data.filter(r => r.student_id === student.id);
          
          let totalCredits = 0;
          let weightedGradePoints = 0;
          let totalObtained = 0;
          let totalMax = 0;

          studentResults.forEach(r => {
            const credits = r.subject?.credits || 3;
            const maxMarks = r.subject?.max_marks || 100;
            const gradePoint = (r.marks_obtained / maxMarks) * 10;
            
            totalCredits += credits;
            weightedGradePoints += (gradePoint * credits);
            totalObtained += r.marks_obtained;
            totalMax += maxMarks;
          });

          const sgpa = totalCredits > 0 ? weightedGradePoints / totalCredits : 0;
          const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
          
          return {
            ...student,
            totalObtained,
            totalMax,
            percentage,
            sgpa,
            totalCredits,
            count: studentResults.length
          };
        });
        setReportData(compiled);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end no-print">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Academic Report</h1>
          <p className="text-slate-500 mt-1">Overall performance summary for all students.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => window.print()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-[0.98]"
          >
            <Printer className="w-5 h-5" />
            Print Report
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden print:shadow-none print:border-0">
        <div className="p-10 border-b border-slate-50 bg-slate-50/50 print:bg-white">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Consolidated Marks Sheet</h2>
                <p className="text-slate-500 font-medium">Session 2023-24 • Generated on {new Date().toLocaleDateString()}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">School Name</p>
              <p className="text-lg font-extrabold text-slate-800">Global Excellence Academy</p>
            </div>
          </div>
        </div>

        <div className="p-10">
          <div className="overflow-hidden border border-slate-100 rounded-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Subjects</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Marks Obtained</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">SGPA</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">CGPA</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                   <tr><td colSpan={6} className="p-10 text-center italic text-slate-400">Compiling data...</td></tr>
                ) : reportData.length === 0 ? (
                   <tr><td colSpan={6} className="p-10 text-center italic text-slate-400">No records found.</td></tr>
                ) : reportData.map((row) => {
                  let grade = "F";
                  let color = "text-red-600 bg-red-50";
                  if (row.sgpa >= 9) { grade = "O (Outstanding)"; color = "text-emerald-600 bg-emerald-50"; }
                  else if (row.sgpa >= 8) { grade = "A+"; color = "text-emerald-500 bg-emerald-50"; }
                  else if (row.sgpa >= 7) { grade = "A"; color = "text-blue-600 bg-blue-50"; }
                  else if (row.sgpa >= 6) { grade = "B+"; color = "text-amber-600 bg-amber-50"; }
                  else if (row.sgpa >= 5) { grade = "B"; color = "text-slate-600 bg-slate-50"; }

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{row.name}</span>
                          <span className="text-xs text-slate-500">{row.roll_number} • {row.class}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center font-medium text-slate-600">{row.count}</td>
                      <td className="px-6 py-5 text-center">
                        <span className="font-extrabold text-slate-900">{row.totalObtained}</span>
                        <span className="text-slate-400 text-xs ml-1">/ {row.totalMax}</span>
                      </td>
                      <td className="px-6 py-5 text-center font-bold text-indigo-600">
                        {row.sgpa.toFixed(2)}
                      </td>
                      <td className="px-6 py-5 text-center font-bold text-indigo-600">
                        {row.sgpa.toFixed(2)}
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className={cn("px-3 py-1 rounded-lg text-xs font-extrabold tracking-wider uppercase", color)}>
                          {grade}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-8 no-print">
            <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Class Average</p>
                <p className="text-2xl font-extrabold text-blue-900">72.4%</p>
              </div>
            </div>
            {/* Add more stats as needed */}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .dashboard-layout main { background: white !important; padding: 0 !important; }
          header, aside { display: none !important; }
        }
      `}</style>
    </div>
  );
}
