import React from 'react';
import { useApp } from '../../context/AppContext';
import { DOCUMENT_TYPES, formatThaiDate, getRoleLabel, getSubmissionStatusBadge } from '../../data/initialData';
import { 
  Trophy, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowUpRight, 
  Send, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  BarChart3, 
  Layers,
  Sparkles,
  Users,
  Award
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { SchoolLogo } from '../layout/SchoolLogo';

export const DashboardView: React.FC = () => {
  const { currentUser, submissions, users, setActiveTab } = useApp();

  const isTeacherView = currentUser.role === 'teacher';
  const mySubmissions = submissions.filter(s => s.userId === currentUser.uid);

  // Teacher Stats
  const teacherStats = {
    total: mySubmissions.length,
    pending: mySubmissions.filter(s => s.status.startsWith('pending')).length,
    approved: mySubmissions.filter(s => s.status === 'approved').length,
    rejected: mySubmissions.filter(s => s.status === 'rejected').length,
  };

  // School-wide Stats
  const schoolStats = {
    total: submissions.length,
    pending: submissions.filter(s => s.status.startsWith('pending')).length,
    approved: submissions.filter(s => s.status === 'approved').length,
    rejected: submissions.filter(s => s.status === 'rejected').length,
    activeTeachers: users.filter(u => u.accountStatus === 'active').length,
  };

  // Chart data for Admin
  const statusPieData = [
    { name: 'อนุมัติแล้ว', value: schoolStats.approved, color: '#10b981' },
    { name: 'รอหัวหน้ากลุ่มสาระ', value: submissions.filter(s => s.status === 'pending_head').length, color: '#f59e0b' },
    { name: 'รอรอง ผอ. อนุมัติ', value: submissions.filter(s => s.status === 'pending_deputy').length, color: '#8b5cf6' },
    { name: 'ส่งกลับแก้ไข', value: schoolStats.rejected, color: '#f43f5e' },
  ];

  const categoryBarData = [
    { name: 'แผนการสอน', total: 12, approved: 8, pending: 3, rejected: 1 },
    { name: 'กำหนดการสอน', total: 15, approved: 12, pending: 3, rejected: 0 },
    { name: 'วิเคราะห์ผู้เรียน', total: 9, approved: 7, pending: 2, rejected: 0 },
    { name: 'วิจัยในชั้นเรียน', total: 6, approved: 2, pending: 3, rejected: 1 },
    { name: 'PLC', total: 8, approved: 5, pending: 3, rejected: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Teacher View Gamification Banner (Section 5.6) */}
      {isTeacherView ? (
        <div className="bg-gradient-to-r from-red-800 via-rose-700 to-red-900 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10 translate-x-6 translate-y-6 pointer-events-none">
            <Trophy className="w-64 h-64" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-xs rounded-full text-xs font-semibold text-rose-100">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                ผู้นำด้านวิชาการ ประจำภาคเรียนที่ 1/2569
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                ขอแสดงความยินดี! คุณ {currentUser.displayName}
              </h2>
              <p className="text-rose-100 text-sm max-w-xl leading-relaxed">
                คุณส่งเอกสารวิชาการไปแล้ว <strong className="text-white text-base underline underline-offset-4">{teacherStats.total}/7 รายการ</strong> อยู่อันดับที่ <strong>5</strong> ของโรงเรียน
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-4 text-center min-w-[100px]">
                <span className="text-xs text-rose-200 block">เกียรติบัตร</span>
                <span className="text-xl font-bold text-amber-300">Top 5</span>
              </div>
              <button
                onClick={() => setActiveTab('submit')}
                className="px-6 py-3.5 bg-white text-red-800 hover:bg-rose-50 rounded-2xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 active:scale-95 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
                ส่งงานวิชาการเพิ่ม
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-red-900 via-red-800 to-rose-900 rounded-3xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-white/10 backdrop-blur-xs rounded-2xl border border-white/20 flex-shrink-0">
              <SchoolLogo size="lg" showText={false} />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-rose-200 uppercase tracking-wider">ภาพรวมระบบบริหารงานวิชาการ</span>
              <h1 className="text-xl sm:text-2xl font-bold">
                โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ (ต.อ.พ.ภ.)
              </h1>
              <p className="text-xs sm:text-sm text-rose-100">
                ปีการศึกษา 2569 ภาคเรียนที่ 1 • กำกับติดตามการส่งแผนการสอนและงานวิจัย
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('checklist')}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" /> ดู Checklist รายบุคคล
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className="px-4 py-2.5 bg-white text-red-900 hover:bg-rose-50 rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Clock className="w-4 h-4" /> รายการรออนุมัติ
            </button>
          </div>
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              {isTeacherView ? 'งานที่ส่งทั้งหมด' : 'งานทั้งหมดในระบบ'}
            </span>
            <div className="p-2 bg-gray-100 text-gray-700 rounded-xl">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900">
            {isTeacherView ? teacherStats.total : schoolStats.total}
          </p>
          <span className="text-[11px] text-gray-400">เอกสารวิชาการ</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-700">รอการอนุมัติ</span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-amber-600">
            {isTeacherView ? teacherStats.pending : schoolStats.pending}
          </p>
          <span className="text-[11px] text-amber-600 font-medium">อยู่ในสายงานตรวจ</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-700">อนุมัติเรียบร้อย</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-600">
            {isTeacherView ? teacherStats.approved : schoolStats.approved}
          </p>
          <span className="text-[11px] text-emerald-600 font-medium">ผ่านเกณฑ์สมบูรณ์</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-700">ส่งกลับแก้ไข</span>
            <div className="p-2 bg-rose-50 text-rose-700 rounded-xl">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-rose-600">
            {isTeacherView ? teacherStats.rejected : schoolStats.rejected}
          </p>
          <span className="text-[11px] text-rose-600 font-medium">รอครูปรับปรุง</span>
        </div>
      </div>

      {/* Main Grid: Charts or Teacher Progress breakdown */}
      {!isTeacherView ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pie Chart: Status Breakdown */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-red-700" />
                สัดส่วนสถานะการอนุมัติ
              </h3>
              <span className="text-xs text-gray-400">ทั้งโรงเรียน</span>
            </div>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={50}
                    paddingAngle={3}
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} รายการ`, 'จำนวน']} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
              {statusPieData.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                  <span className="text-gray-600 truncate">{item.name}:</span>
                  <span className="font-bold text-gray-900 ml-auto">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bar Chart: By Category */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-red-700" />
                ปริมาณงานแยกตามประเภทเอกสาร
              </h3>
              <span className="text-xs text-gray-400">5 อันดับหลัก</span>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBarData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="approved" name="อนุมัติแล้ว" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="รอตรวจ" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rejected" name="ตีกลับ" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        /* Teacher's Category Checklist Breakdown (Section 5.6) */
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-2xs space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-red-700" />
                ความคืบหน้าการส่งเอกสารวิชาการรายบุคคล
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                รายการเอกสารที่ครูผู้สอนทุกคนต้องจัดส่งในภาคเรียนที่ 1/2569
              </p>
            </div>
            <button
              onClick={() => setActiveTab('submit')}
              className="text-xs text-red-700 font-semibold hover:underline flex items-center gap-1"
            >
              ส่งงานตอนนี้ <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DOCUMENT_TYPES.slice(0, 6).map((doc) => {
              const myDoc = mySubmissions.find(s => s.documentType.includes(doc.name) || doc.name.includes(s.documentType));
              const isDone = myDoc && myDoc.status === 'approved';
              const isPending = myDoc && myDoc.status.startsWith('pending');
              const isRejected = myDoc && myDoc.status === 'rejected';

              return (
                <div 
                  key={doc.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isDone 
                      ? 'border-emerald-200 bg-emerald-50/40' 
                      : isPending 
                        ? 'border-amber-200 bg-amber-50/30' 
                        : isRejected 
                          ? 'border-rose-200 bg-rose-50/40' 
                          : 'border-gray-200 bg-gray-50/60 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-mono text-gray-400 font-semibold">{doc.code}</span>
                    {isDone ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> อนุมัติแล้ว
                      </span>
                    ) : isPending ? (
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3" /> รอตรวจ
                      </span>
                    ) : isRejected ? (
                      <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> ส่งกลับแก้ไข
                      </span>
                    ) : (
                      <span className="text-[10px] bg-gray-200 text-gray-600 font-medium px-2 py-0.5 rounded-full">
                        ยังไม่ได้ส่ง
                      </span>
                    )}
                  </div>

                  <h4 className="font-semibold text-gray-900 text-sm mt-2 leading-tight">
                    {doc.name}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {doc.description}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-gray-200/60 flex items-center justify-between text-xs">
                    <span className="text-gray-400 text-[11px]">กำหนดส่ง: 16 ก.ย. 2569</span>
                    {!myDoc && (
                      <button
                        onClick={() => setActiveTab('submit')}
                        className="text-red-700 font-semibold hover:underline text-[11px]"
                      >
                        + อัปโหลด
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Submissions List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="font-bold text-gray-900 text-base">
            {isTeacherView ? 'รายการเอกสารล่าสุดของคุณ' : 'รายการส่งเอกสารล่าสุดในระบบ'}
          </h3>
          <button
            onClick={() => setActiveTab('history')}
            className="text-xs text-red-700 font-semibold hover:underline"
          >
            ดูประวัติทั้งหมด →
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {(isTeacherView ? mySubmissions : submissions).slice(0, 5).map((sub) => {
            const badge = getSubmissionStatusBadge(sub.status);
            return (
              <div key={sub.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-gray-400 font-semibold text-[11px]">{sub.memoNumber}</span>
                    <span className="font-bold text-gray-900 text-sm">{sub.documentName}</span>
                  </div>
                  <div className="text-gray-500 flex items-center gap-3">
                    <span>ประเภท: <strong className="text-gray-700">{sub.documentType}</strong></span>
                    <span>•</span>
                    <span>ผู้ส่ง: {sub.userName}</span>
                    <span>•</span>
                    <span>{formatThaiDate(sub.submittedAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span className={`px-3 py-1 rounded-full font-semibold border text-xs ${badge.bg} ${badge.color}`}>
                    {badge.label}
                  </span>
                  <a
                    href={sub.driveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium"
                  >
                    เปิดไฟล์
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
