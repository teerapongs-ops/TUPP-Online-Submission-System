import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatThaiDate, formatThaiDateTime, getSubmissionStatusBadge, SUBJECT_GROUPS } from '../../data/initialData';
import { Submission } from '../../types';
import { 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  Eye, 
  Filter, 
  Search, 
  MessageSquare, 
  PenTool, 
  ShieldCheck,
  Check,
  X,
  AlertTriangle
} from 'lucide-react';

export const PendingApprovalsView: React.FC = () => {
  const { currentUser, submissions, approveSubmission, rejectSubmission, showToast } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [rejectingSub, setRejectingSub] = useState<Submission | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [approvingSub, setApprovingSub] = useState<Submission | null>(null);
  const [approvalComment, setApprovalComment] = useState('เห็นควรอนุมัติ เอกสารถูกต้องตามเกณฑ์');

  const isHead = currentUser.role === 'department_head';
  const isDeputy = currentUser.role === 'deputy_director';
  const isAdmin = currentUser.role === 'admin';

  // Filter pending items based on user's role and subject group
  const pendingList = submissions.filter(sub => {
    // If not approved and not rejected
    if (sub.status !== 'pending_head' && sub.status !== 'pending_deputy') return false;

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      if (!sub.documentName.toLowerCase().includes(q) && !sub.userName.toLowerCase().includes(q)) return false;
    }

    if (isHead) {
      // Heads only see pending_head for their subject group
      return sub.status === 'pending_head' && sub.subjectGroup === currentUser.subjectGroup;
    }

    if (isDeputy) {
      // Deputy sees pending_deputy
      return sub.status === 'pending_deputy';
    }

    if (isAdmin) {
      // Admin can see all pending
      return true;
    }

    return false;
  });

  const handleApproveConfirm = () => {
    if (!approvingSub) return;
    approveSubmission(approvingSub.id, approvalComment, currentUser);
    showToast(`อนุมัติเอกสาร "${approvingSub.documentName}" เรียบร้อยแล้ว`, 'success');
    setApprovingSub(null);
  };

  const handleRejectConfirm = () => {
    if (!rejectingSub) return;
    if (!feedbackText.trim()) {
      showToast('กรุณาระบุข้อเสนอแนะหรือเหตุผลการส่งกลับแก้ไข', 'warning');
      return;
    }
    rejectSubmission(rejectingSub.id, feedbackText.trim(), currentUser);
    showToast(`ส่งกลับเอกสาร "${rejectingSub.documentName}" เพื่อแก้ไขแล้ว`, 'info');
    setRejectingSub(null);
    setFeedbackText('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <span className="w-2.5 h-7 bg-red-700 rounded-full inline-block"></span>
            รายการรอการตรวจและอนุมัติ
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            พิจารณา ตรวจสอบเนื้อหา และลงนามอนุมัติตามสายงาน
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-amber-100 text-amber-900 border border-amber-300 px-3.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            รอพิจารณา {pendingList.length} รายการ
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาชื่อเอกสาร หรือชื่อครูผู้ส่ง..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>
      </div>

      {/* Pending Items List */}
      <div className="space-y-4">
        {pendingList.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="font-bold text-gray-800">ไม่มีเอกสารค้างตรวจ</h3>
            <p className="text-xs text-gray-500">ท่านได้พิจารณาเอกสารในสายงานครบถ้วนเรียบร้อยแล้ว</p>
          </div>
        ) : (
          pendingList.map((sub) => {
            const group = SUBJECT_GROUPS.find(g => g.id === sub.subjectGroup);

            return (
              <div
                key={sub.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-red-50 text-red-800 font-mono font-bold px-2 py-0.5 rounded-md">
                        {sub.memoNumber}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-700 font-medium px-2 py-0.5 rounded-md">
                        {sub.documentType}
                      </span>
                      <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 font-semibold px-2.5 py-0.5 rounded-full">
                        {sub.status === 'pending_head' ? 'รอหัวหน้ากลุ่มสาระตรวจ' : 'รอรองผู้อำนวยการอนุมัติ'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mt-1">{sub.documentName}</h3>
                  </div>

                  <div className="text-xs text-gray-500 text-right sm:text-right">
                    <p>ครูผู้ส่ง: <strong className="text-gray-800">{sub.userName}</strong> ({group?.shortName})</p>
                    <p>ส่งเมื่อ: {formatThaiDateTime(sub.submittedAt)}</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <a
                    href={sub.driveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-red-700 font-bold flex items-center gap-1.5 hover:underline bg-red-50 px-3 py-1.5 rounded-lg border border-red-200 self-start sm:self-auto"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    เปิดตรวจไฟล์เอกสาร (Google Drive)
                  </a>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => setRejectingSub(sub)}
                      className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> ส่งกลับแก้ไข
                    </button>

                    <button
                      onClick={() => {
                        setApprovingSub(sub);
                        setApprovalComment('เห็นควรอนุมัติ เอกสารถูกต้องตามเกณฑ์');
                      }}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" /> อนุมัติเอกสาร
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: Approve Confirmation */}
      {approvingSub && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ยืนยันการอนุมัติเอกสาร
            </h3>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">{approvingSub.documentName}</p>
              <p className="text-gray-500">ผู้ส่ง: {approvingSub.userName}</p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-gray-700">ความคิดเห็น/ข้อเสนอแนะ:</label>
              <textarea
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                rows={3}
                className="w-full p-3 bg-white border border-gray-300 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span>ระบบจะประทับลายเซ็นดิจิทัลของท่าน ({currentUser.displayName}) ลงในใบนำส่ง</span>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setApprovingSub(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleApproveConfirm}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-sm"
              >
                ยืนยันการอนุมัติ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reject / Request Revision */}
      {rejectingSub && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600" />
              ส่งกลับเพื่อแก้ไขเอกสาร
            </h3>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">{rejectingSub.documentName}</p>
              <p className="text-gray-500">ผู้ส่ง: {rejectingSub.userName}</p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-gray-700">
                ระบุเหตุผลและสิ่งที่ต้องปรับปรุงแก้ไข <span className="text-red-600">*</span>:
              </label>
              <textarea
                required
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="เช่น ขาดตารางวิเคราะห์ตัวชี้วัด หรือ ลิงก์ไม่สามารถเปิดได้"
                rows={4}
                className="w-full p-3 bg-white border border-gray-300 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setRejectingSub(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleRejectConfirm}
                className="px-5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-semibold shadow-sm"
              >
                ยืนยันการส่งกลับแก้ไข
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
