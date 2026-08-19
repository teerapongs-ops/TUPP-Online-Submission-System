import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DOCUMENT_TYPES, SUBJECT_GROUPS, formatThaiDate } from '../../data/initialData';
import { 
  CheckSquare, 
  Search, 
  Download, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Minus,
  Layers,
  FileSpreadsheet
} from 'lucide-react';

export const SubmissionChecklistView: React.FC = () => {
  const { users, submissions, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('all');

  const teachers = users.filter(u => u.accountStatus !== 'inactive');

  const filteredTeachers = teachers.filter(t => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!t.displayName.toLowerCase().includes(q) && !t.email.toLowerCase().includes(q)) return false;
    }
    if (selectedGroup !== 'all' && t.subjectGroup !== selectedGroup) return false;
    return true;
  });

  const handleExportCSV = () => {
    showToast('กำลังดาวน์โหลดรายงาน Checklist การส่งงาน (CSV/Excel)...', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <span className="w-2.5 h-7 bg-red-700 rounded-full inline-block"></span>
            Checklist การส่งงานวิชาการ
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            ตารางตรวจสอบสถานะการส่งเอกสารวิชาการของครูรายบุคคล ทั้ง 8 กลุ่มสาระ
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <FileSpreadsheet className="w-4 h-4" /> ส่งออกรายงาน (Excel)
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อครูผู้สอน..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-700 focus:outline-none"
        >
          <option value="all">กลุ่มสาระ: ทุกกลุ่มสาระ</option>
          {SUBJECT_GROUPS.map(g => (
            <option key={g.id} value={g.id}>{g.shortName}</option>
          ))}
        </select>
      </div>

      {/* Matrix Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <th className="py-3 px-4 font-bold sticky left-0 bg-gray-50 z-10 min-w-[180px]">ครูผู้สอน</th>
                <th className="py-3 px-3 font-semibold min-w-[100px]">กลุ่มสาระ</th>
                {DOCUMENT_TYPES.slice(0, 6).map(doc => (
                  <th key={doc.id} className="py-3 px-3 font-semibold text-center min-w-[110px]">
                    <div className="font-bold text-gray-800">{doc.code}</div>
                    <div className="text-[10px] text-gray-400 font-normal truncate max-w-[100px]">{doc.name}</div>
                  </th>
                ))}
                <th className="py-3 px-3 font-bold text-center">ความคืบหน้า</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTeachers.map(teacher => {
                const group = SUBJECT_GROUPS.find(g => g.id === teacher.subjectGroup);
                const teacherSubs = submissions.filter(s => s.userId === teacher.uid);
                const approvedCount = teacherSubs.filter(s => s.status === 'approved').length;

                return (
                  <tr key={teacher.uid} className="hover:bg-gray-50/60 transition-colors">
                    {/* Teacher info */}
                    <td className="py-3 px-4 font-semibold text-gray-900 sticky left-0 bg-white z-10 shadow-2xs">
                      <div>{teacher.displayName}</div>
                      <div className="text-[10px] text-gray-400 font-mono font-normal">{teacher.email}</div>
                    </td>

                    {/* Group */}
                    <td className="py-3 px-3 text-gray-600">
                      {group?.shortName || '-'}
                    </td>

                    {/* Columns for each doc type */}
                    {DOCUMENT_TYPES.slice(0, 6).map(doc => {
                      const found = teacherSubs.find(s => s.documentType.includes(doc.name) || doc.name.includes(s.documentType));

                      return (
                        <td key={doc.id} className="py-3 px-3 text-center">
                          {found ? (
                            found.status === 'approved' ? (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700" title="อนุมัติแล้ว">
                                <CheckCircle2 className="w-4 h-4" />
                              </span>
                            ) : found.status.startsWith('pending') ? (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-700" title="รอตรวจ">
                                <Clock className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-100 text-rose-700" title="ส่งกลับแก้ไข">
                                <AlertCircle className="w-3.5 h-3.5" />
                              </span>
                            )
                          ) : (
                            <span className="text-gray-300 font-bold">-</span>
                          )}
                        </td>
                      );
                    })}

                    {/* Progress % */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="font-bold text-gray-800 text-[11px]">{approvedCount}/6</span>
                        <div className="w-12 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-red-700 h-full rounded-full"
                            style={{ width: `${(approvedCount / 6) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
