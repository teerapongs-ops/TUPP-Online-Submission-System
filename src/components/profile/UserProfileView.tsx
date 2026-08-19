import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { SUBJECT_GROUPS, getRoleLabel } from '../../data/initialData';
import { SubjectGroupId, UserRole } from '../../types';
import { 
  AlertTriangle, 
  Check, 
  Upload, 
  Trash2, 
  FileCheck, 
  Lock, 
  ShieldCheck, 
  Loader2, 
  HelpCircle,
  Sparkles,
  Info,
  PenTool
} from 'lucide-react';

export const UserProfileView: React.FC = () => {
  const { currentUser, updateUserProfile, showToast, setActiveTab } = useApp();

  // Determine mode: Mode A (first-time setup) vs Mode B (edit mode)
  const isFirstTimeSetup = !currentUser.profileCompleted;

  // Form states
  const [displayName, setDisplayName] = useState(currentUser.displayName || '');
  const [subjectGroup, setSubjectGroup] = useState<SubjectGroupId | ''>(currentUser.subjectGroup || '');
  const [role, setRole] = useState<UserRole>(currentUser.role || 'teacher');
  const [signatureBase64, setSignatureBase64] = useState<string | undefined>(currentUser.signatureBase64);
  const [hasSignature, setHasSignature] = useState<boolean>(currentUser.hasSignature || !!currentUser.signatureBase64);
  
  // Validation states
  const [nameError, setNameError] = useState<string>('');
  const [subjectError, setSubjectError] = useState<string>('');
  const [signatureError, setSignatureError] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with current user when user changes
  useEffect(() => {
    setDisplayName(currentUser.displayName || '');
    setSubjectGroup(currentUser.subjectGroup || '');
    setRole(currentUser.role || 'teacher');
    setSignatureBase64(currentUser.signatureBase64);
    setHasSignature(currentUser.hasSignature || !!currentUser.signatureBase64);
    setNameError('');
    setSubjectError('');
    setSignatureError('');
  }, [currentUser]);

  // Real-time name validation
  const handleNameChange = (val: string) => {
    setDisplayName(val);
    if (!val.trim()) {
      setNameError('กรุณาระบุชื่อ-นามสกุล');
    } else if (val.trim().length < 3) {
      setNameError('ชื่อ-นามสกุลต้องมีความยาวอย่างน้อย 3 ตัวอักษร');
    } else if (val.trim().length > 100) {
      setNameError('ชื่อ-นามสกุลต้องไม่เกิน 100 ตัวอักษร');
    } else {
      setNameError('');
    }
  };

  // Real-time subject group validation
  const handleSubjectChange = (val: SubjectGroupId | '') => {
    setSubjectGroup(val);
    if (!val) {
      setSubjectError('กรุณาเลือกกลุ่มสาระการเรียนรู้');
    } else {
      setSubjectError('');
    }
  };

  // Process signature file
  const handleFileProcess = (file: File) => {
    setSignatureError('');

    // Check MIME or extension
    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
    if (!isPng) {
      setSignatureError('รูปแบบไฟล์ไม่ถูกต้อง: รับเฉพาะไฟล์รูปภาพ .png พื้นหลังโปร่งใสเท่านั้น');
      return;
    }

    // Check size limit: 200 KB = 200 * 1024 bytes = 204,800 bytes
    const maxSizeBytes = 200 * 1024;
    if (file.size > maxSizeBytes) {
      const sizeKb = (file.size / 1024).toFixed(1);
      setSignatureError(`ขนาดไฟล์เกินกำหนด (${sizeKb} KB): กรุณาใช้ไฟล์ขนาดไม่เกิน 200 KB`);
      return;
    }

    // Read as Base64 Data URL
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setSignatureBase64(result);
      setHasSignature(true);
      setSignatureError('');
    };
    reader.onerror = () => {
      setSignatureError('เกิดข้อผิดพลาดในการอ่านไฟล์รูปภาพ กรุณาลองใหม่อีกครั้ง');
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveSignature = () => {
    setSignatureBase64(undefined);
    setHasSignature(false);
    setSignatureError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Form validity check
  const isNameValid = displayName.trim().length >= 3 && displayName.trim().length <= 100;
  const isSubjectValid = !!subjectGroup;
  const isSignatureValid = !signatureError;
  const isFormValid = isNameValid && isSubjectValid && isSignatureValid;

  // Submit profile handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      if (!isNameValid) setNameError('กรุณาระบุชื่อ-นามสกุล (3-100 ตัวอักษร)');
      if (!isSubjectValid) setSubjectError('กรุณาเลือกกลุ่มสาระการเรียนรู้');
      return;
    }

    setIsSaving(true);

    // Simulate network delay for realistic responsive feel
    setTimeout(() => {
      const updateData = {
        displayName: displayName.trim(),
        subjectGroup: subjectGroup as SubjectGroupId,
        role: currentUser.role === 'admin' ? role : currentUser.role, // only admin can change role
        profileCompleted: true,
        accountStatus: 'active' as const,
        hasSignature: !!signatureBase64,
        signatureBase64: signatureBase64,
      };

      updateUserProfile(currentUser.uid, updateData);
      setIsSaving(false);

      if (isFirstTimeSetup) {
        showToast('ยินดีต้อนรับ! บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว เข้าสู่ระบบงานวิชาการ', 'success');
        setActiveTab('overview');
      } else {
        showToast('บันทึกข้อมูลโปรไฟล์สำเร็จ', 'success');
      }
    }, 600);
  };

  // Find department head for selected subject group
  const selectedGroupMeta = SUBJECT_GROUPS.find(g => g.id === subjectGroup);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Mode A: First-time setup Warning Banner */}
      {isFirstTimeSetup && (
        <div 
          id="first-time-setup-banner"
          className="bg-amber-50 border-2 border-amber-400/80 rounded-2xl p-5 sm:p-6 shadow-sm animate-in fade-in slide-in-from-top-3 duration-300"
        >
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-sm flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-amber-900">
                  ลงทะเบียนครั้งแรก: กรุณาระบุข้อมูลส่วนตัวให้ครบถ้วน
                </h2>
                <span className="bg-amber-200 text-amber-900 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  รอตั้งค่าเริ่มต้น
                </span>
              </div>
              <p className="text-sm text-amber-800 leading-relaxed">
                ระบบได้เชื่อมต่อกับบัญชี Google Workspace ของโรงเรียนเรียบร้อยแล้ว โปรดระบุ <strong>กลุ่มสาระการเรียนรู้</strong> และอัปโหลด <strong>ลายเซ็นดิจิทัล</strong> เพื่อใช้ในระบบสายงานอนุมัติเอกสารวิชาการ
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Profile Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <span className="w-2.5 h-6 bg-red-700 rounded-full inline-block"></span>
              ข้อมูลโปรไฟล์ส่วนตัว
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isFirstTimeSetup 
                ? 'กรอกข้อมูลส่วนบุคคลเพื่อเริ่มต้นใช้งานระบบส่งงานวิชาการ' 
                : 'จัดการข้อมูลบุคลากร กลุ่มสาระการเรียนรู้ และลายเซ็นอิเล็กทรอนิกส์'}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              isFirstTimeSetup 
                ? 'bg-amber-50 text-amber-700 border-amber-200' 
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isFirstTimeSetup ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              {isFirstTimeSetup ? 'โหมดลงทะเบียนแรกเข้า' : 'สถานะโปรไฟล์: ครบถ้วน'}
            </span>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {/* Field 1: Email (Read-Only) */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-gray-700 flex items-center justify-between">
              <span>1. อีเมลองค์กร (Google Workspace Email)</span>
              <span className="text-xs text-gray-400 font-normal flex items-center gap-1">
                <Lock className="w-3 h-3" /> ดึงอัตโนมัติจาก Google
              </span>
            </label>
            <div className="relative">
              <input
                type="email"
                id="profile-email-field"
                value={currentUser.email}
                readOnly
                disabled
                className="w-full px-4 py-3 bg-gray-100 border border-gray-300 text-gray-600 rounded-xl font-mono text-sm cursor-not-allowed select-all focus:outline-none"
              />
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xs text-gray-500">
              บัญชีผูกกับระบบ Single Sign-On ของโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ ไม่สามารถเปลี่ยนอีเมลได้
            </p>
          </div>

          {/* Field 2: Full Name * */}
          <div className="space-y-1.5">
            <label htmlFor="profile-display-name" className="block text-sm font-semibold text-gray-700">
              2. ชื่อ-นามสกุล <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              id="profile-display-name"
              value={displayName}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="ระบุคำนำหน้า ชื่อ และนามสกุล เช่น นายสมชาย ใจดี"
              className={`w-full px-4 py-3 bg-white border ${
                nameError ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-red-600 focus:ring-red-100'
              } rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 transition-colors`}
            />
            {nameError ? (
              <p className="text-xs text-red-600 font-medium flex items-center gap-1 mt-1">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                {nameError}
              </p>
            ) : (
              <p className="text-xs text-gray-500">
                ดึงค่าเริ่มต้นจากบัญชี Google ของท่าน สามารถแก้ไขคำนำหน้าหรือตัวสะกดให้ถูกต้องตามทะเบียนบุคลากร
              </p>
            )}
          </div>

          {/* Field 3: Subject Group * */}
          <div className="space-y-1.5">
            <label htmlFor="profile-subject-group" className="block text-sm font-semibold text-gray-700">
              3. กลุ่มสาระการเรียนรู้ <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <select
                id="profile-subject-group"
                value={subjectGroup}
                onChange={(e) => handleSubjectChange(e.target.value as SubjectGroupId | '')}
                className={`w-full px-4 py-3 bg-white border ${
                  subjectError ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-red-600 focus:ring-red-100'
                } rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 transition-colors appearance-none cursor-pointer`}
              >
                <option value="">-- กรุณาเลือกกลุ่มสาระการเรียนรู้ (8 กลุ่มสาระ) --</option>
                {SUBJECT_GROUPS.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({group.shortName})
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                ▼
              </div>
            </div>

            {subjectError ? (
              <p className="text-xs text-red-600 font-medium flex items-center gap-1 mt-1">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                {subjectError}
              </p>
            ) : selectedGroupMeta ? (
              <div className="mt-2 p-3 bg-rose-50/70 border border-rose-100 rounded-xl flex items-center gap-2.5 text-xs text-rose-900">
                <Info className="w-4 h-4 text-rose-700 flex-shrink-0" />
                <div>
                  <strong>สายงานอนุมัติอัตโนมัติ:</strong> เมื่อส่งเอกสาร ระบบจะส่งต่อให้{' '}
                  <span className="font-semibold underline">{selectedGroupMeta.headName}</span> (หัวหน้ากลุ่มสาระฯ {selectedGroupMeta.shortName}) ตรวจสอบเป็นลำดับแรก
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                ใช้ค่านี้ผูกกับ workflow อนุมัติ (ระบบจะรู้ว่าใครคือหัวหน้ากลุ่มสาระของครูคนนี้โดยอัตโนมัติ)
              </p>
            )}
          </div>

          {/* Field 4: Role / Position */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="profile-role" className="block text-sm font-semibold text-gray-700">
                4. ตำแหน่ง/บทบาทในระบบ
              </label>
              {currentUser.role !== 'admin' && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3 h-3 text-gray-500" /> สิทธิ์ผู้ดูแลระบบเท่านั้นที่แก้ไขได้
                </span>
              )}
            </div>

            <div className="relative">
              <select
                id="profile-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                disabled={currentUser.role !== 'admin'}
                className={`w-full px-4 py-3 ${
                  currentUser.role === 'admin' 
                    ? 'bg-white border-gray-300 focus:border-red-600 focus:ring-red-100 cursor-pointer' 
                    : 'bg-gray-100 border-gray-200 text-gray-600 cursor-not-allowed'
                } border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors`}
              >
                <option value="teacher">ครูผู้สอน</option>
                <option value="department_head">หัวหน้ากลุ่มสาระ</option>
                <option value="deputy_director">รองผู้อำนวยการ</option>
                <option value="admin">ผู้ดูแลระบบ (Admin)</option>
              </select>
            </div>
            <p className="text-xs text-gray-500">
              {currentUser.role === 'admin'
                ? 'คุณอยู่ในสถานะผู้ดูแลระบบ สามารถเปลี่ยนบทบาทได้'
                : `บทบาทปัจจุบันของคุณคือ "${getRoleLabel(currentUser.role)}" หากต้องการปรับสิทธิ์ โปรดติดต่อผู้ดูแลระบบ`}
            </p>
          </div>

          {/* Field 5: Electronic Signature (Base64) */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                <PenTool className="w-4 h-4 text-red-700" />
                5. ลายเซ็นอิเล็กทรอนิกส์ประจำตัว (Electronic Signature)
              </label>
              {signatureBase64 && (
                <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Check className="w-3 h-3" /> มีลายเซ็นในระบบแล้ว
                </span>
              )}
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              ระบบจะนำไปใช้ประทับลายเซ็นอัตโนมัติในเอกสาร PDF หน้าปกที่ท่านส่ง (ใบบันทึกข้อความนำส่งเอกสารทางวิชาการ)
            </p>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              id="signature-file-upload"
              accept="image/png"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Signature Preview or Dropzone */}
            {signatureBase64 ? (
              <div 
                id="signature-preview-container"
                className="relative rounded-2xl border-2 border-dashed border-gray-300 p-6 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:12px_12px] bg-gray-50 flex flex-col items-center justify-center min-h-[160px] group transition-all"
              >
                {/* Action buttons on top right */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-white text-gray-700 hover:text-red-700 text-xs font-semibold rounded-lg shadow-sm border border-gray-200 hover:border-red-300 transition-colors flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    เปลี่ยนรูป
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveSignature}
                    className="p-1.5 bg-white text-rose-600 hover:bg-rose-50 text-xs rounded-lg shadow-sm border border-rose-200 hover:border-rose-300 transition-colors"
                    title="ลบลายเซ็น"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Signature Image rendering */}
                <div className="max-w-[280px] max-h-[100px] flex items-center justify-center p-2">
                  <img
                    src={signatureBase64}
                    alt="ลายเซ็นประจำตัว"
                    className="max-h-20 object-contain drop-shadow-sm filter contrast-125"
                  />
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-600 bg-white/90 px-3 py-1 rounded-full border border-gray-200 shadow-2xs font-medium">
                    <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                    ไฟล์พร้อมใช้งานสำหรับประทับบนเอกสารราชการ
                  </span>
                </div>
              </div>
            ) : (
              <div
                id="signature-dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl border-2 border-dashed ${
                  isDragging 
                    ? 'border-red-500 bg-red-50/50' 
                    : signatureError 
                      ? 'border-red-400 bg-red-50/20' 
                      : 'border-gray-300 hover:border-red-400 bg-gray-50/70 hover:bg-gray-50'
                } p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3`}
              >
                <div className="p-3 bg-white text-gray-400 rounded-full shadow-xs border border-gray-200 group-hover:text-red-600">
                  <PenTool className="w-7 h-7 text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    ยังไม่มีลายเซ็นในระบบ
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    ลากไฟล์รูปภาพมาวางที่นี่ หรือคลิกเพื่อ <strong className="text-red-700 underline">อัปโหลดรูปภาพลายเซ็น</strong>
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1.5">
                    (รับเฉพาะไฟล์ <strong>.png</strong> พื้นหลังโปร่งใส ขนาดไม่เกิน <strong>200KB</strong>)
                  </p>
                </div>
              </div>
            )}

            {/* Signature Validation Error */}
            {signatureError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2 animate-in fade-in">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-semibold">ข้อผิดพลาดในการอัปโหลด:</span>
                  <p>{signatureError}</p>
                </div>
              </div>
            )}
          </div>

          {/* Action Button Section */}
          <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-gray-500 order-2 sm:order-1">
              {!isFormValid && (
                <span className="text-amber-700 flex items-center gap-1 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  กรุณากรอกชื่อ-นามสกุล และเลือกกลุ่มสาระให้ครบถ้วนก่อนบันทึก
                </span>
              )}
            </div>

            <button
              type="submit"
              id="profile-save-button"
              disabled={!isFormValid || isSaving}
              className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-all order-1 sm:order-2 ${
                !isFormValid || isSaving
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                  : isFirstTimeSetup
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/20 active:scale-[0.98]'
                    : 'bg-red-700 hover:bg-red-800 text-white shadow-red-800/20 active:scale-[0.98]'
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  กำลังบันทึกข้อมูล...
                </>
              ) : isFirstTimeSetup ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  บันทึกข้อมูลและเข้าสู่ระบบ
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  บันทึกข้อมูลโปรไฟล์
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Profile Help / Guide box */}
      <div className="bg-white/80 backdrop-blur-xs rounded-2xl p-5 border border-gray-200/80 text-xs text-gray-600 space-y-2">
        <div className="font-semibold text-gray-800 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-red-700" />
          คำแนะนำสำหรับการจัดทำไฟล์ลายเซ็นดิจิทัล
        </div>
        <ul className="list-disc list-inside space-y-1 text-gray-600 pl-1">
          <li>เซ็นชื่อบนกระดาษสีขาวด้วยปากกาหมึกซึมสีน้ำเงินหรือดำ</li>
          <li>ถ่ายภาพหรือสแกน จากนั้นนำไปตัดพื้นหลังให้โปร่งใส (Transparent Background) ผ่านเครื่องมือออนไลน์</li>
          <li>บันทึกไฟล์เป็นนามสกุล <strong>.PNG</strong> ขนาดไฟล์ไม่เกิน <strong>200 KB</strong></li>
        </ul>
      </div>
    </div>
  );
};
