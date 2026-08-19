import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DOCUMENT_TYPES, SUBJECT_GROUPS } from '../../data/initialData';
import { 
  Send, 
  Calendar, 
  FileText, 
  Link2, 
  AlertCircle, 
  CheckCircle2, 
  PenTool, 
  ShieldCheck, 
  ExternalLink,
  Info,
  Clock
} from 'lucide-react';

export const SubmitWorkView: React.FC = () => {
  const { currentUser, documentTypes, createSubmission, showToast, setActiveTab } = useApp();

  const [documentType, setDocumentType] = useState(() => documentTypes[0]?.name || 'แผนการจัดการเรียนรู้');
  const [documentName, setDocumentName] = useState('');
  const [driveLink, setDriveLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [linkError, setLinkError] = useState('');

  const selectedGroup = SUBJECT_GROUPS.find(g => g.id === currentUser.subjectGroup);
  const currentDocTypeObj = documentTypes.find(t => t.name === documentType);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!documentName.trim()) {
      showToast('กรุณาระบุชื่อเอกสารหรือรายวิชา', 'warning');
      return;
    }

    if (!driveLink.trim()) {
      setLinkError('กรุณากรอกลิงก์ไฟล์ Google Drive หรือ PDF');
      return;
    }

    if (!driveLink.startsWith('http://') && !driveLink.startsWith('https://')) {
      setLinkError('ลิงก์ต้องขึ้นต้นด้วย https:// หรือ http://');
      return;
    }

    if (currentDocTypeObj && !currentDocTypeObj.isActive) {
      showToast('ประเภทงานนี้ถูกปิดใช้งานชั่วคราว ไม่สามารถส่งได้', 'error');
      return;
    }

    if (!currentUser.hasSignature && !currentUser.signatureBase64) {
      showToast('คำเตือน: ท่านยังไม่มีลายเซ็นในระบบ ระบบจะส่งงานโดยไม่มีลายเซ็นประทับ', 'warning');
    }

    setIsSubmitting(true);

    setTimeout(() => {
      createSubmission({
        userId: currentUser.uid,
        userName: currentUser.displayName,
        userEmail: currentUser.email,
        subjectGroup: currentUser.subjectGroup || 'science',
        documentType,
        documentName: documentName.trim(),
        driveLink: driveLink.trim(),
        academicYear: '2569',
        semester: '1',
      });

      setIsSubmitting(false);
      showToast('ส่งเอกสารวิชาการเรียบร้อยแล้ว ส่งต่อไปยังหัวหน้ากลุ่มสาระฯ', 'success');
      setActiveTab('history');
    }, 600);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Submission Window Banner (Section 5.3) */}
      <div className="bg-gradient-to-r from-red-700 to-rose-700 rounded-2xl p-5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-xs">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-emerald-400 text-emerald-950 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                ● ระบบเปิดรับส่งงาน
              </span>
              <span className="text-xs text-rose-100 font-medium">ภาคเรียนที่ 1/2569</span>
            </div>
            <p className="text-sm font-semibold mt-1">
              ช่วงเวลารับส่ง: 1 เม.ย. 2569 เวลา 00:00 น. ถึง 16 ก.ย. 2569 เวลา 23:59 น.
            </p>
          </div>
        </div>
      </div>

      {/* Submission Form Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Send className="w-5 h-5 text-red-700" />
            แบบฟอร์มส่งเอกสารงานวิชาการออนไลน์
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            กรอกข้อมูลเอกสารและแนบลิงก์ Google Drive เพื่อนำส่งตามสายงานอนุมัติอัตโนมัติ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {/* Teacher Summary Info */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-gray-400 block mb-0.5">ผู้ส่งงาน:</span>
              <span className="font-semibold text-gray-800">{currentUser.displayName}</span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">กลุ่มสาระการเรียนรู้:</span>
              <span className="font-semibold text-gray-800">{selectedGroup?.name || 'ยังไม่ระบุ'}</span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">ผู้อนุมัติขั้นที่ 1:</span>
              <span className="font-semibold text-rose-800">{selectedGroup?.headName || 'หัวหน้ากลุ่มสาระ'}</span>
            </div>
          </div>

          {/* Field 1: Document Type */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">
              1. ประเภทเอกสารงานวิชาการ <span className="text-red-600">*</span>
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-300 focus:border-red-600 focus:ring-2 focus:ring-red-100 rounded-xl text-sm text-gray-800 focus:outline-none"
            >
              {documentTypes.map((type) => (
                <option key={type.id} value={type.name} disabled={!type.isActive}>
                  [{type.code}] {type.name} - {type.category} {!type.isActive ? '(ปิดรับชั่วคราว)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Field 2: Document Name */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700">
              2. ชื่อเอกสาร / รายวิชาและระดับชั้น <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="เช่น แผนการจัดการเรียนรู้ รายวิชาวิทยาการคำนวณ ม.4 ภาคเรียนที่ 1/2569"
              className="w-full px-4 py-3 bg-white border border-gray-300 focus:border-red-600 focus:ring-2 focus:ring-red-100 rounded-xl text-sm text-gray-800 focus:outline-none"
            />
          </div>

          {/* Field 3: Google Drive Link */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 flex items-center justify-between">
              <span>3. ลิงก์ไฟล์เอกสาร (Google Drive / Cloud PDF) <span className="text-red-600">*</span></span>
              <span className="text-xs text-amber-700 font-normal">แชร์แบบ "ทุกคนที่มีลิงก์มีสิทธิ์อ่าน"</span>
            </label>
            <div className="relative">
              <input
                type="url"
                required
                value={driveLink}
                onChange={(e) => {
                  setDriveLink(e.target.value);
                  setLinkError('');
                }}
                placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                className={`w-full pl-10 pr-4 py-3 bg-white border ${
                  linkError ? 'border-red-500' : 'border-gray-300 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                } rounded-xl text-sm font-mono text-gray-800 focus:outline-none`}
              />
              <Link2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {linkError ? (
              <p className="text-xs text-red-600 mt-1">{linkError}</p>
            ) : (
              <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-1">
                <Info className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                กรุณาตั้งค่าการแชร์ไฟล์ใน Google Drive เป็น "ทุกคนที่มีลิงก์" เพื่อให้กรรมการและฝ่ายบริหารสามารถเปิดตรวจได้
              </p>
            )}
          </div>

          {/* Electronic Signature preview attached */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-red-700" />
                ลายเซ็นดิจิทัลที่จะประทับในใบบันทึกข้อความนำส่ง:
              </span>
              <p className="text-[11px] text-gray-500">
                {currentUser.hasSignature 
                  ? 'ระบบจะประทับลายเซ็นนี้ลงบนใบนำส่งราชการอัตโนมัติ' 
                  : 'ยังไม่มีลายเซ็นในโปรไฟล์ ระบบจะใช้ชื่อ-นามสกุลพิมพ์แทน'}
              </p>
            </div>

            {currentUser.signatureBase64 ? (
              <div className="bg-white p-2 rounded-lg border border-gray-200 max-h-12 flex items-center justify-center min-w-[120px]">
                <img src={currentUser.signatureBase64} alt="ลายเซ็น" className="max-h-8 object-contain" />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="px-3 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg shadow-2xs"
              >
                + อัปโหลดลายเซ็น
              </button>
            )}
          </div>

          {/* Submit button */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold text-sm transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-red-700 hover:bg-red-800 text-white rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'กำลังนำส่งเอกสาร...' : 'บันทึกการส่งงาน'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
