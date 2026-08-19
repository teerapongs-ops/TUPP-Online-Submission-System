import React, { useState, useEffect, useRef } from 'react';
import { 
  Printer, 
  Download, 
  Save, 
  RotateCcw, 
  Edit3, 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  Building2, 
  Calendar, 
  User, 
  FileCheck, 
  ShieldAlert, 
  Info, 
  ChevronRight, 
  ExternalLink,
  Lock,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBJECT_GROUPS, getRoleLabel, getThaiDateString, formatDocumentNumberPattern } from '../../data/initialData';
import { SchoolLogo } from '../layout/SchoolLogo';
import { PrintedDocumentRecord } from '../../types';

export const DocumentPrintView: React.FC = () => {
  const { 
    currentUser, 
    submissions, 
    documentNumberFormats, 
    printedDocuments,
    selectedSubmissionForPrint,
    setSelectedSubmissionForPrint,
    setActiveTab, 
    savePrintedDocument,
    updatePrintedDocumentNumber,
    showToast 
  } = useApp();

  // Mode: form or preview on mobile
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');

  // Filter eligible submissions (user's approved or in-progress submissions, or all submissions if admin/head)
  const isExecutive = ['department_head', 'deputy_director', 'admin'].includes(currentUser.role);
  
  const eligibleSubmissions = submissions.filter(s => {
    if (isExecutive) return true;
    return s.userId === currentUser.uid || s.userEmail === currentUser.email;
  });

  // Selected Related Submission ID
  const [selectedSubId, setSelectedSubId] = useState<string>(() => {
    if (selectedSubmissionForPrint && eligibleSubmissions.some(s => s.id === selectedSubmissionForPrint)) {
      return selectedSubmissionForPrint;
    }
    const defaultSub = eligibleSubmissions.find(s => s.status === 'approved') || eligibleSubmissions[0];
    return defaultSub ? defaultSub.id : '';
  });

  const selectedSubmission = submissions.find(s => s.id === selectedSubId);

  // Template Type
  const [templateType, setTemplateType] = useState<string>('memo_plan_permission');

  // Active number format
  const activeNumberFormat = documentNumberFormats.find(f => f.templateType === templateType) || documentNumberFormats[0];

  // Auto-calculated Document Number
  const autoDocNumber = activeNumberFormat 
    ? formatDocumentNumberPattern(
        activeNumberFormat.pattern,
        activeNumberFormat.currentRunning + 1,
        activeNumberFormat.paddingDigits,
        selectedSubmission?.subjectGroup || currentUser.subjectGroup
      )
    : 'ศธ 04245.02/001/2569';

  // State for form fields
  const [docNumber, setDocNumber] = useState<string>(autoDocNumber);
  const [isManualOverride, setIsManualOverride] = useState<boolean>(false);
  const [overrideModalOpen, setOverrideModalOpen] = useState<boolean>(false);
  const [tempManualNumber, setTempManualNumber] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');

  const [issueDate, setIssueDate] = useState<string>(() => getThaiDateString(new Date()));
  const [recipientTitle, setRecipientTitle] = useState<string>('ผู้อำนวยการโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ');
  const [governmentAgency, setGovernmentAgency] = useState<string>('โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ กลุ่มบริหารวิชาการ โทร. 0-2172-9888');

  // Auto subject title
  const [subjectTitle, setSubjectTitle] = useState<string>('');
  const [contentBody, setContentBody] = useState<string>('');

  // Update form fields when selected submission changes
  useEffect(() => {
    if (selectedSubmission) {
      const subjectGroupObj = SUBJECT_GROUPS.find(g => g.id === selectedSubmission.subjectGroup);
      const groupName = subjectGroupObj?.name || 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี';
      
      const newSubject = `ขออนุญาตใช้แผนการจัดการเรียนรู้ รายวิชา ${selectedSubmission.documentName} ภาคเรียนที่ ${selectedSubmission.semester || '1'} ปีการศึกษา ${selectedSubmission.academicYear || '2569'}`;
      setSubjectTitle(newSubject);

      const defaultContent = `ด้วยข้าพเจ้า ${selectedSubmission.userName || currentUser.displayName} ตำแหน่ง ${currentUser.positionTitle || 'ครู'} ${groupName} ได้รับมอบหมายให้ปฏิบัติหน้าที่การสอนในภาคเรียนที่ ${selectedSubmission.semester || '1'} ปีการศึกษา ${selectedSubmission.academicYear || '2569'}

บัดนี้ ข้าพเจ้าได้ดำเนินการจัดทำแผนการจัดการเรียนรู้ และกำหนดการจัดกิจกรรมการเรียนรู้ รายวิชา ${selectedSubmission.documentName} เพื่อใช้ประกอบการจัดการเรียนการสอนที่เน้นผู้เรียนเป็นสำคัญ (Active Learning) บูรณาการการวัดและประเมินผลตามสภาพจริง เรียบร้อยแล้ว

จึงเรียนมาเพื่อโปรดพิจารณาและอนุญาตให้ใช้แผนการจัดการเรียนรู้ดังกล่าวในการจัดการเรียนการสอนต่อไป`;

      setContentBody(defaultContent);
    } else {
      setSubjectTitle('ขออนุญาตใช้แผนการจัดการเรียนรู้');
      setContentBody(`ด้วยข้าพเจ้า ${currentUser.displayName} ตำแหน่ง ${currentUser.positionTitle || 'ครู'} ได้จัดทำเอกสารงานวิชาการเรียบร้อยแล้ว จึงเรียนมาเพื่อโปรดพิจารณาอนุญาต`);
    }
  }, [selectedSubmission, currentUser]);

  // Update autoDocNumber when submission or format changes, unless manually overridden
  useEffect(() => {
    if (!isManualOverride && activeNumberFormat) {
      const generated = formatDocumentNumberPattern(
        activeNumberFormat.pattern,
        activeNumberFormat.currentRunning + 1,
        activeNumberFormat.paddingDigits,
        selectedSubmission?.subjectGroup || currentUser.subjectGroup
      );
      setDocNumber(generated);
    }
  }, [selectedSubmission, activeNumberFormat, isManualOverride, currentUser.subjectGroup]);

  // Validation
  const hasSignature = !!currentUser.hasSignature && !!currentUser.signatureBase64;
  const isFormValid = !!selectedSubId && contentBody.trim().length > 0;

  // Handle Manual Override Save
  const handleConfirmOverride = () => {
    if (!tempManualNumber.trim()) {
      showToast('กรุณาระบุเลขที่เอกสารใหม่', 'error');
      return;
    }
    setDocNumber(tempManualNumber.trim());
    setIsManualOverride(true);
    setOverrideModalOpen(false);
    showToast('ปรับปรุงเลขที่เฉพาะฉบับเรียบร้อย (ไม่กระทบเลขวิ่งกลาง)', 'info');
  };

  const handleResetToAuto = () => {
    setIsManualOverride(false);
    setOverrideReason('');
    if (activeNumberFormat) {
      const generated = formatDocumentNumberPattern(
        activeNumberFormat.pattern,
        activeNumberFormat.currentRunning + 1,
        activeNumberFormat.paddingDigits,
        selectedSubmission?.subjectGroup || currentUser.subjectGroup
      );
      setDocNumber(generated);
    }
    showToast('คืนค่าเป็นเลขวิ่งอัตโนมัติของระบบแล้ว', 'info');
  };

  // Approver signature check
  const isApprovedByHead = selectedSubmission?.status === 'approved' || selectedSubmission?.status === 'pending_deputy';
  const isApprovedByDeputy = selectedSubmission?.status === 'approved';

  const headApproverStep = selectedSubmission?.approverHistory.find(s => s.step === 3);
  const deputyApproverStep = selectedSubmission?.approverHistory.find(s => s.step === 4);

  // Actions
  const handleSaveDraft = () => {
    if (!selectedSubmission) {
      showToast('กรุณาเลือกงานที่เกี่ยวข้องก่อนบันทึก', 'error');
      return;
    }
    const docData: Omit<PrintedDocumentRecord, 'id' | 'createdAt'> = {
      submissionId: selectedSubmission.id,
      templateType,
      documentNumber: docNumber,
      originalNumber: autoDocNumber,
      isManualOverride,
      overriddenBy: isManualOverride ? `${currentUser.displayName} (${getRoleLabel(currentUser.role)})` : undefined,
      overrideReason: isManualOverride ? (overrideReason || 'กำหนดเลขที่ด้วยตนเอง') : undefined,
      documentTitle: subjectTitle,
      subjectName: selectedSubmission.documentName,
      recipientTitle,
      issuerUid: currentUser.uid,
      issuerName: currentUser.displayName,
      issuerEmail: currentUser.email,
      subjectGroup: selectedSubmission.subjectGroup,
      issueDate,
      content: contentBody,
      status: 'draft'
    };
    savePrintedDocument(docData);
  };

  const handlePrintDocument = () => {
    if (!selectedSubmission) {
      showToast('กรุณาเลือกงานที่เกี่ยวข้อง', 'error');
      return;
    }
    if (!hasSignature) {
      showToast('กรุณาอัปโหลดลายเซ็นดิจิทัลในหน้าโปรไฟล์ก่อนพิมพ์เอกสาร', 'warning');
      return;
    }

    // Save as issued record
    const docData: Omit<PrintedDocumentRecord, 'id' | 'createdAt'> = {
      submissionId: selectedSubmission.id,
      templateType,
      documentNumber: docNumber,
      originalNumber: autoDocNumber,
      isManualOverride,
      overriddenBy: isManualOverride ? `${currentUser.displayName} (${getRoleLabel(currentUser.role)})` : undefined,
      overrideReason: isManualOverride ? (overrideReason || 'กำหนดเลขที่ด้วยตนเอง') : undefined,
      documentTitle: subjectTitle,
      subjectName: selectedSubmission.documentName,
      recipientTitle,
      issuerUid: currentUser.uid,
      issuerName: currentUser.displayName,
      issuerEmail: currentUser.email,
      subjectGroup: selectedSubmission.subjectGroup,
      issueDate,
      content: contentBody,
      status: 'issued'
    };
    savePrintedDocument(docData);

    window.print();
  };

  const handleDownloadPDF = () => {
    if (!selectedSubmission) {
      showToast('กรุณาเลือกงานที่เกี่ยวข้อง', 'error');
      return;
    }
    if (!hasSignature) {
      showToast('กรุณาอัปโหลดลายเซ็นดิจิทัลในหน้าโปรไฟล์ก่อนดาวน์โหลด', 'warning');
      return;
    }

    // Trigger print/save as PDF via browser print dialogue
    const docData: Omit<PrintedDocumentRecord, 'id' | 'createdAt'> = {
      submissionId: selectedSubmission.id,
      templateType,
      documentNumber: docNumber,
      originalNumber: autoDocNumber,
      isManualOverride,
      overriddenBy: isManualOverride ? `${currentUser.displayName} (${getRoleLabel(currentUser.role)})` : undefined,
      overrideReason: isManualOverride ? (overrideReason || 'กำหนดเลขที่ด้วยตนเอง') : undefined,
      documentTitle: subjectTitle,
      subjectName: selectedSubmission.documentName,
      recipientTitle,
      issuerUid: currentUser.uid,
      issuerName: currentUser.displayName,
      issuerEmail: currentUser.email,
      subjectGroup: selectedSubmission.subjectGroup,
      issueDate,
      content: contentBody,
      status: 'issued'
    };
    savePrintedDocument(docData);
    
    showToast('กำลังเตรียมไฟล์ PDF สำหรับพิมพ์/บันทึก...', 'info');
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-red-50 text-red-700 rounded-xl border border-red-200">
              <Printer className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">พิมพ์เอกสารราชการ (Document Generator)</h1>
          </div>
          <p className="text-sm text-gray-500">
            ออกใบบันทึกข้อความขออนุญาตใช้แผนการจัดการเรียนรู้ และเอกสารราชการวิชาการตามแบบฟอร์มมาตรฐาน
          </p>
        </div>

        {/* Action quick link */}
        <div className="flex items-center gap-2">
          {isExecutive && (
            <button
              onClick={() => setActiveTab('doc-numbers')}
              className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-gray-500" />
              ตั้งค่าเลขที่เอกสาร
            </button>
          )}
        </div>
      </div>

      {/* Signature Alert Banner if Missing */}
      {!hasSignature && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm space-y-1">
            <p className="font-bold">ยังไม่ได้ตั้งค่าลายเซ็นดิจิทัลในโปรไฟล์</p>
            <p className="text-amber-700 text-xs">
              เอกสารราชการจำเป็นต้องมีลายเซ็นดิจิทัลของผู้เสนอ กรุณาอัปโหลดรูปลายเซ็นหรือเซ็นสดในหน้าแก้ไขโปรไฟล์ก่อนทำการพิมพ์หรือดาวน์โหลด
            </p>
          </div>
          <button
            onClick={() => setActiveTab('profile')}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors flex-shrink-0 flex items-center gap-1"
          >
            ไปที่หน้าโปรไฟล์ <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Tab Toggle */}
      <div className="lg:hidden flex bg-gray-100 p-1 rounded-xl border border-gray-200">
        <button
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            mobileTab === 'form' ? 'bg-white text-red-700 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          1. ข้อมูลแบบฟอร์ม
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            mobileTab === 'preview' ? 'bg-white text-red-700 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          2. ตัวอย่างเอกสารจริง (A4)
        </button>
      </div>

      {/* Split View: Left (Form 40%) & Right (Real-time A4 Preview 60%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Form (40% / 5 cols) */}
        <div className={`lg:col-span-5 space-y-5 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
          <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-red-700" />
                กรอกข้อมูลบันทึกข้อความ
              </h2>
              <span className="text-xs bg-red-50 text-red-700 font-semibold px-2.5 py-0.5 rounded-full border border-red-100">
                แบบมาตรฐาน สพฐ.
              </span>
            </div>

            {/* Field 1: Related Submission Select */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                1. เลือกงานวิชาการที่เกี่ยวข้อง <span className="text-red-600">*</span>
              </label>
              <select
                value={selectedSubId}
                onChange={(e) => setSelectedSubId(e.target.value)}
                className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-hidden transition-all"
              >
                <option value="">-- เลือกรายการงานที่ต้องการออกใบบันทึกข้อความ --</option>
                {eligibleSubmissions.map(sub => (
                  <option key={sub.id} value={sub.id}>
                    [{sub.memoNumber}] {sub.documentName} ({sub.userName})
                  </option>
                ))}
              </select>
              {selectedSubmission ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-xs text-emerald-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>ดึงข้อมูลรายวิชาและผู้สอนอัตโนมัติแล้ว</span>
                  </div>
                  <span className="font-bold font-mono text-[11px]">{selectedSubmission.academicYear}/{selectedSubmission.semester}</span>
                </div>
              ) : (
                <p className="text-[11px] text-gray-400">เลือกรายการที่ครูได้ส่งเข้าระบบแล้วเพื่อเติมข้อมูลอัตโนมัติ</p>
              )}
            </div>

            {/* Field 2: Document Number with Executive Edit */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">
                  2. เลขที่บันทึกข้อความ <span className="text-red-600">*</span>
                </label>
                {isManualOverride && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-full border border-amber-300">
                    แก้ไขเลขด้วยตนเอง
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={docNumber}
                    readOnly
                    className="w-full text-xs sm:text-sm font-mono font-bold bg-gray-100 border border-gray-300 rounded-xl px-3.5 py-2.5 text-gray-800 outline-hidden cursor-not-allowed"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Executive Manual Override Pencil Button */}
                {isExecutive ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setTempManualNumber(docNumber);
                        setOverrideModalOpen(true);
                      }}
                      title="แก้ไขเลขที่เฉพาะฉบับนี้ (ผู้บริหาร/Admin)"
                      className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-red-700 border border-gray-300 rounded-xl transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {isManualOverride && (
                      <button
                        type="button"
                        onClick={handleResetToAuto}
                        title="คืนค่าเป็นเลขวิ่งอัตโนมัติ"
                        className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 rounded-xl transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="text-[11px] text-gray-400 italic px-1">เลขรันอัตโนมัติ</span>
                )}
              </div>
              <p className="text-[11px] text-gray-400">
                {isExecutive 
                  ? 'ครูทั่วไปเห็นเป็น Read-only เท่านั้น (หัวหน้า/รองผอ./Admin แก้ไขเฉพาะฉบับได้)' 
                  : 'ออกเลขที่อัตโนมัติตามรูปแบบสารบรรณของโรงเรียน'}
              </p>
            </div>

            {/* Field 3: Date */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                3. วันที่ออกเอกสาร (พ.ศ.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="เช่น 18 สิงหาคม 2569"
                className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-hidden transition-all"
              />
            </div>

            {/* Field 4: Recipient (เรียน) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                4. เรียน (ตำแหน่งผู้รับ) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={recipientTitle}
                onChange={(e) => setRecipientTitle(e.target.value)}
                className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-hidden transition-all"
              />
            </div>

            {/* Field 5: Subject (เรื่อง) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                5. เรื่อง <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={subjectTitle}
                onChange={(e) => setSubjectTitle(e.target.value)}
                className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-hidden transition-all font-medium"
              />
            </div>

            {/* Field 6: Content Body */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">
                  6. ข้อความเนื้อหาบันทึกข้อความ <span className="text-red-600">*</span>
                </label>
                <span className="text-[10px] text-gray-400">แก้ไขข้อความได้อิสระ</span>
              </div>
              <textarea
                rows={7}
                value={contentBody}
                onChange={(e) => setContentBody(e.target.value)}
                className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl p-3.5 text-gray-900 focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-hidden transition-all leading-relaxed"
                placeholder="กรอกเนื้อหาข้อความขออนุญาต..."
              />
            </div>

            {/* Proposer Signature Status Indicator */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-700">7. ลายเซ็นผู้เสนอ (ครูผู้ส่ง)</span>
                {hasSignature ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> ดึงจากโปรไฟล์แล้ว
                  </span>
                ) : (
                  <span className="text-rose-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> ยังไม่มีลายเซ็น
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-gray-600">{currentUser.displayName}</span>
                {hasSignature && currentUser.signatureBase64 && (
                  <div className="h-8 px-2 py-0.5 bg-white border border-gray-200 rounded-lg flex items-center">
                    <img 
                      src={currentUser.signatureBase64} 
                      alt="Signature" 
                      className="h-full object-contain filter contrast-125" 
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Real-time Government Standard A4 Preview (60% / 7 cols) */}
        <div className={`lg:col-span-7 space-y-4 ${mobileTab === 'form' ? 'hidden lg:block' : 'block'}`}>
          <div className="flex items-center justify-between text-xs text-gray-500 px-1">
            <span className="font-medium flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-gray-400" />
              ตัวอย่างเอกสารจริงตามระเบียบงานสารบรรณ พ.ศ. 2526 และที่แก้ไขเพิ่มเติม
            </span>
            <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-mono">
              A4 Preview (Real-time)
            </span>
          </div>

          {/* Printable White A4 Sheet with Realistic Shadows */}
          <div className="bg-gray-200/70 p-3 sm:p-6 rounded-2xl flex justify-center overflow-x-auto shadow-inner">
            <div 
              id="official-a4-document"
              className="bg-white text-gray-950 font-serif w-full max-w-[650px] min-h-[820px] p-8 sm:p-12 shadow-xl border border-gray-300 rounded-xs space-y-6 relative select-text"
              style={{
                fontFamily: "'TH Sarabun New', 'Sarabun', 'THSarabunPSK', 'Noto Serif Thai', serif",
                fontSize: '16px',
                lineHeight: '1.6'
              }}
            >
              {/* Top Garuda / School Emblem Header */}
              <div className="relative border-b-2 border-gray-900 pb-3">
                {/* Garuda/Emblem Symbol Center */}
                <div className="flex flex-col items-center justify-center space-y-1 mb-2">
                  <div className="w-16 h-16 flex items-center justify-center">
                    <SchoolLogo size="lg" showText={false} />
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight text-gray-900 mt-1">
                    บันทึกข้อความ
                  </h1>
                </div>

                {/* Section details */}
                <div className="space-y-1 text-[15px] pt-1">
                  <div className="flex">
                    <strong className="w-24 flex-shrink-0 font-bold">ส่วนราชการ</strong>
                    <span className="flex-1">{governmentAgency}</span>
                  </div>

                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-6 flex">
                      <strong className="w-10 flex-shrink-0 font-bold">ที่</strong>
                      <span className="font-bold text-gray-900">{docNumber}</span>
                    </div>
                    <div className="col-span-6 flex justify-end">
                      <strong className="w-12 flex-shrink-0 font-bold">วันที่</strong>
                      <span>{issueDate}</span>
                    </div>
                  </div>

                  <div className="flex">
                    <strong className="w-12 flex-shrink-0 font-bold">เรื่อง</strong>
                    <span className="font-bold flex-1">{subjectTitle}</span>
                  </div>
                </div>
              </div>

              {/* Salutation (เรียน) */}
              <div className="text-[15px] pt-1">
                <span className="font-bold">เรียน</span> &nbsp; {recipientTitle}
              </div>

              {/* Document Paragraphs / Body */}
              <div className="text-[15px] text-justify space-y-4 whitespace-pre-line indent-8 leading-relaxed pt-1">
                {contentBody || 'ข้อความบันทึกข้อความ'}
              </div>

              {/* Bottom Signatures Block: 2 Columns (Proposer Left, Approver Right) */}
              <div className="pt-10 grid grid-cols-2 gap-4 text-center text-[14px]">
                {/* Proposer Signature (Left) */}
                <div className="space-y-1 flex flex-col items-center">
                  <span className="text-xs text-gray-400 italic mb-1">(ลงชื่อผู้เสนอ)</span>
                  
                  {hasSignature && currentUser.signatureBase64 ? (
                    <div className="h-14 flex items-center justify-center">
                      <img 
                        src={currentUser.signatureBase64} 
                        alt="Proposer Signature" 
                        className="max-h-12 object-contain" 
                      />
                    </div>
                  ) : (
                    <div className="h-14 flex items-end justify-center pb-1">
                      <span className="border-b border-dotted border-gray-400 w-36"></span>
                    </div>
                  )}

                  <p className="font-bold text-gray-900">
                    ({selectedSubmission?.userName || currentUser.displayName})
                  </p>
                  <p className="text-xs text-gray-600">
                    {currentUser.positionTitle || 'ครู โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ'}
                  </p>
                </div>

                {/* Approver Block (Right) */}
                <div className="space-y-1 flex flex-col items-center">
                  <span className="text-xs text-gray-400 italic mb-1">
                    {isApprovedByDeputy ? '(อนุมัติแล้ว)' : isApprovedByHead ? '(ผ่านการตรวจแล้ว)' : '(สำหรับผู้อนุมัติ)'}
                  </span>

                  {isApprovedByDeputy && deputyApproverStep?.signatureBase64 ? (
                    <div className="h-14 flex items-center justify-center">
                      <img 
                        src={deputyApproverStep.signatureBase64} 
                        alt="Approver Signature" 
                        className="max-h-12 object-contain" 
                      />
                    </div>
                  ) : (
                    <div className="h-14 flex items-end justify-center pb-1">
                      <span className="border-b border-dotted border-gray-400 w-36"></span>
                    </div>
                  )}

                  <p className="font-bold text-gray-900">
                    ({isApprovedByDeputy ? (deputyApproverStep?.approverName || 'นายชาติชาย ดีเลิศ') : '..........................................................'})
                  </p>
                  <p className="text-xs text-gray-600">
                    {isApprovedByDeputy ? 'รองผู้อำนวยการกลุ่มบริหารวิชาการ' : 'รองผู้อำนวยการ / ผู้อำนวยการ'}
                  </p>
                </div>
              </div>

              {/* Watermark / Footer note if manual override */}
              {isManualOverride && (
                <div className="pt-4 border-t border-gray-100 text-[11px] text-gray-400 flex items-center justify-between">
                  <span>* เอกสารนี้มีการปรับปรุงเลขที่เฉพาะฉบับในระบบสารบรรณ</span>
                  <span>บันทึกโดย: {currentUser.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Actions Footer */}
      <div className="sticky bottom-4 z-40 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-gray-200 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Info className="w-4 h-4 text-gray-400" />
          <span>
            สถานะเอกสาร: <strong>{isManualOverride ? 'ระบุเลขเฉพาะฉบับ' : 'เลขวิ่งอัตโนมัติ'}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap justify-end">
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
          >
            ยกเลิก / กลับ
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-gray-500" />
            บันทึกฉบับร่าง
          </button>

          <button
            type="button"
            onClick={handlePrintDocument}
            disabled={!isFormValid || !hasSignature}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
              isFormValid && hasSignature 
                ? 'bg-gray-900 hover:bg-black text-white shadow-sm' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์เอกสาร (Print)
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={!isFormValid || !hasSignature}
            className={`px-5 py-2 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 ${
              isFormValid && hasSignature 
                ? 'bg-red-700 hover:bg-red-800 text-white shadow-red-200' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            ดาวน์โหลด PDF
          </button>
        </div>
      </div>

      {/* MODAL: Executive Manual Document Number Override Confirmation */}
      {overrideModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-gray-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-amber-600 border-b border-gray-100 pb-3">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gray-900 text-base">แก้ไขเลขที่เอกสารเฉพาะฉบับ</h3>
                <p className="text-xs text-gray-500">สำหรับผู้บริหาร / หัวหน้ากลุ่มสาระ / ผู้ดูแลระบบ</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-1">
              <p className="font-bold">⚠️ ข้อควรทราบ:</p>
              <p className="text-amber-800">
                การแก้ไขเลขที่ด้วยตนเองจะไม่กระทบเลขวิ่งอัตโนมัติของระบบ และจะบันทึกประวัติการแก้ไขลงใน Audit Log
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">เลขที่เดิมของระบบ</label>
                <p className="font-mono text-xs text-gray-500 bg-gray-100 p-2 rounded-lg">{autoDocNumber}</p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">
                  ระบุเลขที่เอกสารใหม่ที่ต้องการกำหนด <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={tempManualNumber}
                  onChange={(e) => setTempManualNumber(e.target.value)}
                  placeholder="เช่น ศธ 04245.02/พิเศษ-01/2569"
                  className="w-full text-xs font-mono font-bold bg-white border border-gray-300 rounded-xl p-2.5 focus:ring-2 focus:ring-red-600 outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">
                  เหตุผลในการแก้ไขเลขที่
                </label>
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="เช่น ออกเลขตรงกับสมุดสารบรรณกลางฝ่ายวิชาการ"
                  className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2.5 focus:ring-2 focus:ring-red-600 outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setOverrideModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmOverride}
                className="px-4 py-2 text-xs font-bold bg-red-700 hover:bg-red-800 text-white rounded-xl shadow-2xs transition-colors"
              >
                ยืนยันการเปลี่ยนเลขที่
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
