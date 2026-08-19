import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatThaiDate, formatThaiDateTime, getSubmissionStatusBadge, SUBJECT_GROUPS } from '../../data/initialData';
import { Submission } from '../../types';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Search, 
  FileSignature, 
  Eye, 
  Printer, 
  X, 
  Share2, 
  ChevronRight,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { SchoolLogo } from '../layout/SchoolLogo';

export const SubmissionHistoryView: React.FC = () => {
  const { currentUser, submissions, setSelectedSubmissionForPrint, setActiveTab } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
  const [activeMemoSubmission, setActiveMemoSubmission] = useState<Submission | null>(null);
  const [activeDetailSubmission, setActiveDetailSubmission] = useState<Submission | null>(null);

  const isTeacher = currentUser.role === 'teacher';
  
  // Filter submissions
  const filteredSubmissions = submissions.filter(sub => {
    // If teacher, only see own. If admin/head/deputy, can see all or own
    if (isTeacher && sub.userId !== currentUser.uid) return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      if (!sub.documentName.toLowerCase().includes(q) && !sub.memoNumber.toLowerCase().includes(q) && !sub.userName.toLowerCase().includes(q)) {
        return false;
      }
    }

    if (selectedStatusFilter !== 'all' && sub.status !== selectedStatusFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <span className="w-2.5 h-7 bg-red-700 rounded-full inline-block"></span>
            {isTeacher ? 'ประวัติการส่งงานวิชาการ' : 'รายการส่งงานวิชาการทั้งหมด'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            ติดตามสถานะการพิจารณา ตรวจสอบข้อเสนอแนะ และพิมพ์ใบบันทึกข้อความนำส่ง
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาชื่อเอกสาร เลขบันทึก หรือผู้ส่ง..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        <select
          value={selectedStatusFilter}
          onChange={(e) => setSelectedStatusFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-700 focus:outline-none"
        >
          <option value="all">สถานะ: ทั้งหมด</option>
          <option value="pending_head">รอหัวหน้ากลุ่มสาระตรวจ</option>
          <option value="pending_deputy">รอรองผู้อำนวยการอนุมัติ</option>
          <option value="approved">อนุมัติแล้ว</option>
          <option value="rejected">ส่งกลับแก้ไข</option>
        </select>
      </div>

      {/* Submissions List / Cards */}
      <div className="space-y-4">
        {filteredSubmissions.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center space-y-3">
            <FileText className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="font-bold text-gray-700">ไม่พบรายการส่งงาน</h3>
            <p className="text-xs text-gray-400">ยังไม่มีข้อมูลการส่งงานในเงื่อนไขที่เลือก</p>
          </div>
        ) : (
          filteredSubmissions.map((sub) => {
            const badge = getSubmissionStatusBadge(sub.status);
            const group = SUBJECT_GROUPS.find(g => g.id === sub.subjectGroup);

            return (
              <div
                key={sub.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-all space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-gray-100 pb-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-red-50 text-red-800 font-mono font-bold px-2.5 py-0.5 rounded-lg border border-red-200">
                        {sub.memoNumber}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-700 font-medium px-2.5 py-0.5 rounded-lg">
                        {sub.documentType}
                      </span>
                      <span className={`text-xs font-semibold px-3 py-0.5 rounded-full border ${badge.bg} ${badge.color}`}>
                        ● {badge.label}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 mt-1">{sub.documentName}</h3>
                  </div>

                  <div className="text-xs text-gray-500 space-y-1 text-right lg:text-right">
                    <p>ผู้ส่ง: <strong className="text-gray-800">{sub.userName}</strong> ({group?.shortName || '-'})</p>
                    <p>วันที่ส่ง: {formatThaiDateTime(sub.submittedAt)}</p>
                  </div>
                </div>

                {/* Multi-step Approval Workflow Indicator (Section 5.5) */}
                <div className="py-2">
                  <div className="flex items-center justify-between mb-2 text-xs">
                    <span className="font-semibold text-gray-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      ความคืบหน้าการอนุมัติ (ขั้นที่ {sub.currentStep}/{sub.totalSteps})
                    </span>
                    <span className="text-gray-500 font-medium">{badge.label}</span>
                  </div>

                  {/* Step Progress Bar with dots */}
                  <div className="relative flex items-center justify-between">
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-200 z-0"></div>
                    <div 
                      className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 z-0 transition-all ${
                        sub.status === 'rejected' ? 'bg-rose-500' : 'bg-red-700'
                      }`}
                      style={{ width: `${((sub.currentStep - 1) / (sub.totalSteps - 1)) * 100}%` }}
                    ></div>

                    {sub.approverHistory.map((step, idx) => {
                      let dotClass = 'bg-gray-200 text-gray-400 border-gray-300';
                      if (step.status === 'approved') {
                        dotClass = 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-100';
                      } else if (step.status === 'rejected') {
                        dotClass = 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-100';
                      } else if (step.status === 'pending') {
                        dotClass = 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-100 animate-pulse';
                      }

                      return (
                        <div key={idx} className="relative z-10 flex flex-col items-center group">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs border ${dotClass}`}>
                            {step.status === 'approved' ? '✓' : step.status === 'rejected' ? '✕' : step.step}
                          </div>
                          <span className="text-[10px] text-gray-500 font-medium mt-1 text-center max-w-[80px] truncate">
                            {step.roleName}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Feedback note if rejected */}
                {sub.feedback && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">ข้อเสนอแนะในการปรับปรุงแก้ไข:</strong>
                      <p className="mt-0.5">{sub.feedback}</p>
                    </div>
                  </div>
                )}

                {/* Action Buttons inside Card */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs">
                  <a
                    href={sub.driveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-red-700 hover:text-red-800 font-semibold flex items-center gap-1.5 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    เปิดดูไฟล์ Google Drive
                  </a>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveDetailSubmission(sub)}
                      className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> ดูสถานะละเอียด
                    </button>

                    <button
                      onClick={() => setActiveMemoSubmission(sub)}
                      className="px-3.5 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-lg font-semibold shadow-2xs transition-colors flex items-center gap-1"
                    >
                      <FileSignature className="w-3.5 h-3.5" /> ใบบันทึกข้อความ
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: Official Thai Memorandum Preview ("ใบบันทึกข้อความ") */}
      {activeMemoSubmission && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 border border-gray-300 my-8">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-red-700" />
                <h3 className="font-bold text-gray-900 text-base">
                  ใบบันทึกข้อความนำส่งเอกสารวิชาการ (ระบบราชการ)
                </h3>
              </div>
              <button
                onClick={() => setActiveMemoSubmission(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Official Government Memorandum Paper style */}
            <div 
              id="printable-memo"
              className="bg-[#fafafa] p-6 sm:p-8 rounded-xl border border-gray-300 text-gray-900 font-serif space-y-5 shadow-inner"
            >
              {/* Header with Garuda / School Symbol */}
              <div className="text-center space-y-2 border-b-2 border-gray-900 pb-4">
                <div className="flex justify-center">
                  <SchoolLogo size="md" showText={false} />
                </div>
                <h2 className="text-xl font-bold tracking-tight">บันทึกข้อความ</h2>
              </div>

              {/* Header Details */}
              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex">
                  <strong className="w-24 flex-shrink-0">ส่วนราชการ:</strong>
                  <span>โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ กลุ่มบริหารวิชาการ</span>
                </div>
                <div className="flex justify-between flex-wrap gap-2">
                  <div className="flex">
                    <strong className="w-24 flex-shrink-0">ที่:</strong>
                    <span>{activeMemoSubmission.memoNumber}</span>
                  </div>
                  <div className="flex">
                    <strong className="w-16 flex-shrink-0">วันที่:</strong>
                    <span>{formatThaiDate(activeMemoSubmission.submittedAt)}</span>
                  </div>
                </div>
                <div className="flex">
                  <strong className="w-24 flex-shrink-0">เรื่อง:</strong>
                  <span>ขอส่ง{activeMemoSubmission.documentType} ภาคเรียนที่ {activeMemoSubmission.semester}/{activeMemoSubmission.academicYear}</span>
                </div>
                <div className="flex">
                  <strong className="w-24 flex-shrink-0">เรียน:</strong>
                  <span>ผู้อำนวยการโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ (ผ่านรองผู้อำนวยการกลุ่มบริหารวิชาการ)</span>
                </div>
              </div>

              {/* Body */}
              <div className="text-xs sm:text-sm leading-relaxed space-y-2 pt-2 text-justify">
                <p className="indent-8">
                  ตามที่กลุ่มบริหารวิชาการ โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ ได้กำหนดให้ครูผู้สอนจัดทำและส่งเอกสารงานวิชาการ ประจำภาคเรียนที่ {activeMemoSubmission.semester} ปีการศึกษา {activeMemoSubmission.academicYear} นั้น
                </p>
                <p className="indent-8">
                  ข้าพเจ้า <strong>{activeMemoSubmission.userName}</strong> ครูผู้สอนกลุ่มสาระการเรียนรู้ {SUBJECT_GROUPS.find(g => g.id === activeMemoSubmission.subjectGroup)?.name} ได้ดำเนินการจัดทำ <strong>"{activeMemoSubmission.documentName}"</strong> เสร็จสิ้นเรียบร้อยแล้ว จึงขอนำส่งเอกสารดังกล่าวผ่านระบบส่งงานวิชาการออนไลน์ เพื่อโปรดพิจารณาและดำเนินการต่อไป
                </p>
                <p className="indent-8 text-right pt-2 font-medium">
                  จึงเรียนมาเพื่อโปรดทราบและพิจารณา
                </p>
              </div>

              {/* Signatures Row */}
              <div className="grid grid-cols-2 gap-6 pt-6 text-center text-xs">
                {/* Teacher Signature */}
                <div className="space-y-1 flex flex-col items-center">
                  <span className="text-gray-500 text-[11px]">ลงชื่อ ครูผู้ส่งงาน</span>
                  <div className="h-14 flex items-center justify-center">
                    {activeMemoSubmission.signatureBase64 ? (
                      <img src={activeMemoSubmission.signatureBase64} alt="ลายเซ็นครู" className="max-h-12 object-contain" />
                    ) : (
                      <span className="font-serif italic text-gray-400">({activeMemoSubmission.userName})</span>
                    )}
                  </div>
                  <p className="font-bold">({activeMemoSubmission.userName})</p>
                  <p className="text-gray-500 text-[11px]">ครูผู้สอน</p>
                </div>

                {/* Department Head Signature */}
                <div className="space-y-1 flex flex-col items-center">
                  <span className="text-gray-500 text-[11px]">ความเห็น/ลงชื่อ หัวหน้ากลุ่มสาระฯ</span>
                  <div className="h-14 flex items-center justify-center">
                    {activeMemoSubmission.approverHistory.find(s => s.step === 3)?.signatureBase64 ? (
                      <img 
                        src={activeMemoSubmission.approverHistory.find(s => s.step === 3)?.signatureBase64} 
                        alt="ลายเซ็นหัวหน้า" 
                        className="max-h-12 object-contain" 
                      />
                    ) : (
                      <span className="text-gray-400 text-[11px]">
                        {activeMemoSubmission.status === 'pending_head' ? '(รอลงนาม)' : 'ลงนามแล้วในระบบ'}
                      </span>
                    )}
                  </div>
                  <p className="font-bold">
                    ({activeMemoSubmission.approverHistory.find(s => s.step === 3)?.approverName || SUBJECT_GROUPS.find(g => g.id === activeMemoSubmission.subjectGroup)?.headName || 'หัวหน้ากลุ่มสาระฯ'})
                  </p>
                  <p className="text-gray-500 text-[11px]">หัวหน้ากลุ่มสาระการเรียนรู้</p>
                </div>
              </div>
            </div>

            {/* Print & Full Generator button */}
            <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
              <button
                onClick={() => {
                  setSelectedSubmissionForPrint(activeMemoSubmission.id);
                  setActiveMemoSubmission(null);
                  setActiveTab('print');
                }}
                className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-800 rounded-xl font-bold flex items-center gap-1.5 border border-red-200 transition-colors"
              >
                <FileSignature className="w-4 h-4 text-red-700" />
                เปิดในเครื่องมือสร้างเอกสารฉบับเต็ม (แก้ไข/ออกเลข) →
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveMemoSubmission(null)}
                  className="px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium"
                >
                  ปิด
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white rounded-xl font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Printer className="w-4 h-4" /> พิมพ์ใบบันทึกข้อความ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Detailed Workflow Status Timeline */}
      {activeDetailSubmission && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-5 border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-700" />
                สถานะการพิจารณาเอกสาร
              </h3>
              <button
                onClick={() => setActiveDetailSubmission(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <p className="font-bold text-gray-900 text-sm">{activeDetailSubmission.documentName}</p>
                <p className="text-gray-500 mt-0.5">เลขที่: {activeDetailSubmission.memoNumber} • ประเภท: {activeDetailSubmission.documentType}</p>
              </div>

              <div className="space-y-3 pt-2">
                {activeDetailSubmission.approverHistory.map((step) => (
                  <div key={step.step} className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      step.status === 'approved' 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : step.status === 'rejected' 
                          ? 'bg-rose-100 text-rose-700' 
                          : 'bg-gray-100 text-gray-400'
                    }`}>
                      {step.step}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-800">{step.roleName}</span>
                        {step.date && <span className="text-[10px] text-gray-400">{formatThaiDate(step.date)}</span>}
                      </div>
                      <p className="text-gray-500 text-[11px]">
                        {step.approverName ? `ผู้ดำเนินการ: ${step.approverName}` : 'อยู่ระหว่างรอการดำเนินการ'}
                      </p>
                      {step.comment && (
                        <p className="p-2 bg-gray-50 border border-gray-100 rounded-lg text-gray-700 mt-1 text-[11px]">
                          💬 "{step.comment}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 text-right">
              <button
                onClick={() => setActiveDetailSubmission(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
