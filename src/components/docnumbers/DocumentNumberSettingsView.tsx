import React, { useState } from 'react';
import { 
  Building2, 
  RotateCcw, 
  Save, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  History, 
  FileText, 
  Lock, 
  Key, 
  Sparkles, 
  Hash, 
  Calendar, 
  Info, 
  Search, 
  Edit3, 
  Tag, 
  ArrowRight,
  Filter
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DocumentNumberFormat, PrintedDocumentRecord } from '../../types';
import { formatDocumentNumberPattern, getRoleLabel } from '../../data/initialData';

export const DocumentNumberSettingsView: React.FC = () => {
  const { 
    currentUser, 
    documentNumberFormats, 
    printedDocuments,
    auditLogs,
    updateDocumentNumberFormat, 
    resetRunningNumber,
    updatePrintedDocumentNumber,
    showToast 
  } = useApp();

  // Selected format for configuration
  const [selectedFormatId, setSelectedFormatId] = useState<string>(documentNumberFormats[0]?.id || 'fmt-01');
  const activeFormat = documentNumberFormats.find(f => f.id === selectedFormatId) || documentNumberFormats[0];

  // Editable Form state for active format
  const [pattern, setPattern] = useState<string>(activeFormat?.pattern || 'ศธ 04245.02/{running}/{ปีพศ}');
  const [paddingDigits, setPaddingDigits] = useState<number>(activeFormat?.paddingDigits || 3);
  const [resetCycle, setResetCycle] = useState<'never' | 'academic_year' | 'calendar_year'>(activeFormat?.resetCycle || 'academic_year');

  // When selected format changes, load into form state
  const handleSelectFormat = (f: DocumentNumberFormat) => {
    setSelectedFormatId(f.id);
    setPattern(f.pattern);
    setPaddingDigits(f.paddingDigits);
    setResetCycle(f.resetCycle);
  };

  // Reset Modal state
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [resetConfirmText, setResetConfirmText] = useState<string>('');
  const [newStartNumber, setNewStartNumber] = useState<number>(1);
  const [resetReason, setResetReason] = useState<string>('เริ่มต้นปีการศึกษาใหม่ 2569');

  // Inspect / Edit Specific Issued Document Number Modal
  const [editingRecord, setEditingRecord] = useState<PrintedDocumentRecord | null>(null);
  const [newManualRecordNumber, setNewManualRecordNumber] = useState<string>('');
  const [manualRecordReason, setManualRecordReason] = useState<string>('');

  // Search & Filter for Issued Documents History Table
  const [historySearch, setHistorySearch] = useState<string>('');
  const [historyFilterOverride, setHistoryFilterOverride] = useState<'all' | 'auto' | 'manual'>('all');

  // Available Pattern Tokens
  const availableTokens = [
    { token: '{running}', desc: 'เลขลำดับวิ่ง (เช่น 001, 015)' },
    { token: '{ปีพศ}', desc: 'ปี พ.ศ. 4 หลัก (เช่น 2569)' },
    { token: '{ปีพศสั้น}', desc: 'ปี พ.ศ. 2 หลัก (เช่น 69)' },
    { token: '{เดือน}', desc: 'เดือน 2 หลัก (เช่น 08)' },
    { token: '{กลุ่มสาระย่อ}', desc: 'อักษรย่อกลุ่มสาระ (เช่น วท, ทย, คณ)' },
  ];

  // Add token helper
  const handleInsertToken = (t: string) => {
    setPattern(prev => prev + t);
  };

  // Live sample preview
  const livePreview = formatDocumentNumberPattern(
    pattern,
    (activeFormat?.currentRunning || 0) + 1,
    paddingDigits,
    currentUser.subjectGroup
  );

  // Save Format configuration
  const handleSaveFormat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pattern.includes('{running}')) {
      showToast('รูปแบบต้องมี {running} สำหรับเลขวิ่งอัตโนมัติ', 'error');
      return;
    }
    updateDocumentNumberFormat(activeFormat.id, {
      pattern,
      paddingDigits,
      resetCycle
    });
  };

  // Confirm Reset Running Number
  const handleConfirmReset = () => {
    if (resetConfirmText.trim() !== 'ยืนยัน') {
      showToast('กรุณาพิมพ์คำว่า "ยืนยัน" ในช่องตรวจสอบความปลอดภัย', 'error');
      return;
    }
    resetRunningNumber(activeFormat.id, newStartNumber, resetReason);
    setResetModalOpen(false);
    setResetConfirmText('');
  };

  // Handle Edit Specific Issued Number
  const handleSaveManualRecordNumber = () => {
    if (!editingRecord) return;
    if (!newManualRecordNumber.trim()) {
      showToast('กรุณาระบุเลขที่เอกสารใหม่', 'error');
      return;
    }
    updatePrintedDocumentNumber(editingRecord.id, newManualRecordNumber.trim(), manualRecordReason || 'แก้ไขโดยผู้บริหาร');
    setEditingRecord(null);
  };

  // Filtered History
  const filteredHistory = printedDocuments.filter(doc => {
    const matchesSearch = doc.documentNumber.toLowerCase().includes(historySearch.toLowerCase()) ||
      doc.documentTitle.toLowerCase().includes(historySearch.toLowerCase()) ||
      doc.issuerName.toLowerCase().includes(historySearch.toLowerCase());

    if (!matchesSearch) return false;
    if (historyFilterOverride === 'auto') return !doc.isManualOverride;
    if (historyFilterOverride === 'manual') return doc.isManualOverride;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-red-50 text-red-700 rounded-xl border border-red-200">
              <Hash className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              ตั้งค่าเลขที่เอกสารสารบรรณ (Document Number Settings)
            </h1>
          </div>
          <p className="text-sm text-gray-500">
            กำหนดโครงสร้างเลขที่เอกสารอัตโนมัติ รอบการรีเซ็ตเลขวิ่ง และตรวจสอบประวัติเลขที่ที่ออกไปแล้ว
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> ระบบออกเลขอัตโนมัติพร้อมใช้งาน
          </span>
        </div>
      </div>

      {/* Top Split Section: Left Template Selection, Right Pattern Config */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Template Types List (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="border-b border-gray-100 pb-2.5 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-red-700" />
                ประเภทแบบฟอร์มเอกสาร
              </h2>
              <span className="text-[11px] text-gray-400 font-mono">{documentNumberFormats.length} รายการ</span>
            </div>

            <div className="space-y-2">
              {documentNumberFormats.map((fmt) => {
                const isSelected = fmt.id === selectedFormatId;
                const samplePreview = formatDocumentNumberPattern(
                  fmt.pattern,
                  fmt.currentRunning + 1,
                  fmt.paddingDigits,
                  currentUser.subjectGroup
                );

                return (
                  <button
                    key={fmt.id}
                    onClick={() => handleSelectFormat(fmt)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1.5 ${
                      isSelected 
                        ? 'bg-red-50/70 border-red-400 shadow-2xs' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs sm:text-sm text-gray-900">{fmt.templateName}</span>
                      {isSelected && (
                        <span className="text-[10px] bg-red-700 text-white font-bold px-2 py-0.5 rounded-full">
                          เลือกอยู่
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>เลขวิ่งปัจจุบัน:</span>
                      <strong className="font-mono text-gray-900 text-sm">#{fmt.currentRunning}</strong>
                    </div>

                    <div className="bg-white p-2 rounded-lg border border-gray-200/80 text-[11px] font-mono text-red-800 font-bold truncate">
                      {samplePreview}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Configuration Panel for Selected Template (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          <form onSubmit={handleSaveFormat} className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-base">
                  ตั้งค่ารูปแบบ: {activeFormat.templateName}
                </h3>
                <p className="text-xs text-gray-400 font-mono">รหัสแบบฟอร์ม: {activeFormat.templateType}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNewStartNumber(1);
                  setResetConfirmText('');
                  setResetModalOpen(true);
                }}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-300 transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> รีเซ็ตเลขวิ่ง
              </button>
            </div>

            {/* Live Sample Preview Badge */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-2xl p-4 space-y-1.5 shadow-inner">
              <div className="flex items-center justify-between text-xs text-red-900 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-red-700" /> ตัวอย่างเลขที่เอกสารจริงถัดไป (Live Preview)
                </span>
                <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-red-200">
                  Running +1
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-mono font-black text-red-900 tracking-wide">
                {livePreview}
              </p>
              <p className="text-[11px] text-gray-500">
                ระบบจะแทนค่าตัวแปร เช่น กลุ่มสาระย่อ และปี พ.ศ. ตามบริบทของผู้ใช้งานจริงขณะออกเอกสาร
              </p>
            </div>

            {/* Pattern Input & Token Builder */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-800">
                1. โครงสร้างรูปแบบเลขที่ (Pattern Template) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="เช่น ศธ 04245.02/{running}/{ปีพศ}"
                className="w-full text-sm font-mono font-bold bg-gray-50 border border-gray-300 rounded-xl px-4 py-2.5 focus:bg-white focus:ring-2 focus:ring-red-600 outline-hidden"
              />

              {/* Clickable Token Pills */}
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] text-gray-500 font-medium">คลิกเพื่อแทรกตัวแปรอัตโนมัติ:</p>
                <div className="flex flex-wrap gap-2">
                  {availableTokens.map(({ token, desc }) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => handleInsertToken(token)}
                      title={desc}
                      className="px-2.5 py-1 bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-700 font-mono text-xs font-bold rounded-lg border border-gray-300 hover:border-red-300 transition-all flex items-center gap-1"
                    >
                      <Tag className="w-3 h-3 text-gray-400" />
                      {token}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Digits & Running Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Padding Digits */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-800">
                  2. จำนวนหลักของเลขวิ่ง (Padding Digits)
                </label>
                <select
                  value={paddingDigits}
                  onChange={(e) => setPaddingDigits(Number(e.target.value))}
                  className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl p-2.5 outline-hidden"
                >
                  <option value={2}>2 หลัก (เช่น 01, 09, 15)</option>
                  <option value={3}>3 หลัก (เช่น 001, 015, 120)</option>
                  <option value={4}>4 หลัก (เช่น 0001, 0015, 0520)</option>
                  <option value={5}>5 หลัก (เช่น 00001, 00015)</option>
                </select>
              </div>

              {/* Current Running Indicator */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-800">
                  3. เลขวิ่งปัจจุบันในระบบ (Current Running)
                </label>
                <div className="flex items-center justify-between p-2.5 bg-gray-100 border border-gray-300 rounded-xl text-xs sm:text-sm font-mono">
                  <span className="text-gray-500">เลขล่าสุดที่ออกแล้ว:</span>
                  <span className="font-bold text-gray-900 text-base">#{activeFormat.currentRunning}</span>
                </div>
              </div>
            </div>

            {/* Reset Cycle */}
            <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-xs font-bold text-gray-800">
                4. รอบการรีเซ็ตเลขวิ่งอัตโนมัติ (Reset Cycle)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <label className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                  resetCycle === 'academic_year' ? 'bg-white border-red-500 shadow-2xs text-red-900 font-bold' : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="resetCycle"
                    value="academic_year"
                    checked={resetCycle === 'academic_year'}
                    onChange={() => setResetCycle('academic_year')}
                    className="text-red-700"
                  />
                  <span>รายปีการศึกษา (1 พ.ค.)</span>
                </label>

                <label className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                  resetCycle === 'calendar_year' ? 'bg-white border-red-500 shadow-2xs text-red-900 font-bold' : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="resetCycle"
                    value="calendar_year"
                    checked={resetCycle === 'calendar_year'}
                    onChange={() => setResetCycle('calendar_year')}
                    className="text-red-700"
                  />
                  <span>รายปีปฏิทิน (1 ม.ค.)</span>
                </label>

                <label className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ${
                  resetCycle === 'never' ? 'bg-white border-red-500 shadow-2xs text-red-900 font-bold' : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="resetCycle"
                    value="never"
                    checked={resetCycle === 'never'}
                    onChange={() => setResetCycle('never')}
                    className="text-red-700"
                  />
                  <span>ไม่รีเซ็ต (รันต่อเนื่อง)</span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end pt-2 border-t border-gray-100">
              <button
                type="submit"
                className="px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-xl shadow-2xs transition-colors flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> บันทึกการตั้งค่ารูปแบบเลขที่
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Bottom Section: Issued Documents History Table & Override Auditor */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <History className="w-4 h-4 text-red-700" />
              ประวัติเลขที่เอกสารที่ออกไปแล้ว ({filteredHistory.length} ฉบับ)
            </h3>
            <p className="text-xs text-gray-400">ตรวจสอบเลขวิ่งย้อนหลัง และบันทึกการแก้ไขเลขเฉพาะฉบับ</p>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ค้นหาเลขที่, ชื่อเอกสาร, ผู้ส่ง..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-300 rounded-xl outline-hidden focus:bg-white"
              />
            </div>

            <select
              value={historyFilterOverride}
              onChange={(e) => setHistoryFilterOverride(e.target.value as any)}
              className="text-xs bg-gray-50 border border-gray-300 rounded-xl px-2.5 py-1.5 outline-hidden"
            >
              <option value="all">ทั้งหมด</option>
              <option value="auto">เลขอัตโนมัติเท่านั้น</option>
              <option value="manual">เลขแก้ไขด้วยตนเอง</option>
            </select>
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th className="py-3 px-4">เลขที่เอกสาร</th>
                <th className="py-3 px-4">ชื่อเอกสาร / รายวิชา</th>
                <th className="py-3 px-4">ผู้ออกเอกสาร</th>
                <th className="py-3 px-4">วันที่ออก</th>
                <th className="py-3 px-4 text-center">ประเภทการออกเลข</th>
                <th className="py-3 px-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-400 text-xs">
                    ไม่พบรายการเอกสารที่ออกในเงื่อนไขที่เลือก
                  </td>
                </tr>
              ) : (
                filteredHistory.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50/80 transition-colors">
                    {/* Number */}
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-red-900 bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg">
                        {doc.documentNumber}
                      </span>
                    </td>

                    {/* Title */}
                    <td className="py-3 px-4 font-medium text-gray-900 max-w-xs truncate">
                      {doc.documentTitle}
                    </td>

                    {/* Issuer */}
                    <td className="py-3 px-4 text-xs text-gray-700">
                      <div className="font-semibold">{doc.issuerName}</div>
                      <span className="text-[11px] text-gray-400">{doc.issuerEmail}</span>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 text-xs text-gray-600 font-mono">
                      {doc.issueDate}
                    </td>

                    {/* Auto vs Manual Override Badge */}
                    <td className="py-3 px-4 text-center">
                      {doc.isManualOverride ? (
                        <div className="inline-flex flex-col items-center">
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-300">
                            แก้ไขด้วยตนเอง
                          </span>
                          {doc.overrideReason && (
                            <span className="text-[9px] text-gray-400 line-clamp-1 max-w-[120px]" title={doc.overrideReason}>
                              {doc.overrideReason}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                          เลขอัตโนมัติ
                        </span>
                      )}
                    </td>

                    {/* Action: Edit specific document number */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setEditingRecord(doc);
                          setNewManualRecordNumber(doc.documentNumber);
                          setManualRecordReason(doc.overrideReason || '');
                        }}
                        className="px-2.5 py-1 text-xs text-gray-700 hover:text-red-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors inline-flex items-center gap-1"
                        title="แก้ไขเลขที่เอกสารฉบับนี้"
                      >
                        <Edit3 className="w-3 h-3" /> แก้ไขเลข
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Reset Running Number Safety Confirmation */}
      {resetModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-gray-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-amber-600 border-b border-gray-100 pb-3">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gray-900 text-base">รีเซ็ตเลขวิ่งเอกสาร</h3>
                <p className="text-xs text-gray-500">{activeFormat.templateName}</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-1">
              <p className="font-bold">⚠️ คำเตือนความปลอดภัย:</p>
              <p className="text-amber-800 leading-relaxed">
                การรีเซ็ตเลขวิ่งจะทำให้เอกสารฉบับถัดไปเริ่มนับจากเลขที่กำหนดใหม่นี้ เหมาะสำหรับเริ่มต้นปีการศึกษาใหม่ หรือคำสั่งปรับปรุงสารบรรณ
              </p>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">เลขเริ่มต้นใหม่ (Start Number)</label>
                <input
                  type="number"
                  min={0}
                  value={newStartNumber}
                  onChange={(e) => setNewStartNumber(Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold bg-gray-50 border border-gray-300 rounded-xl p-2.5 outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">เหตุผลในการรีเซ็ต</label>
                <input
                  type="text"
                  value={resetReason}
                  onChange={(e) => setResetReason(e.target.value)}
                  placeholder="เช่น เริ่มต้นปีการศึกษาใหม่ 2569"
                  className="w-full text-xs bg-gray-50 border border-gray-300 rounded-xl p-2.5 outline-hidden"
                />
              </div>

              <div className="space-y-1 pt-1">
                <label className="block text-xs font-bold text-rose-700">
                  พิมพ์คำว่า "ยืนยัน" เพื่อปลดล็อกความปลอดภัย <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={resetConfirmText}
                  onChange={(e) => setResetConfirmText(e.target.value)}
                  placeholder="พิมพ์ ยืนยัน"
                  className="w-full text-xs bg-white border border-rose-300 rounded-xl p-2.5 focus:ring-2 focus:ring-rose-500 outline-hidden font-bold"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={resetConfirmText.trim() !== 'ยืนยัน'}
                onClick={handleConfirmReset}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                  resetConfirmText.trim() === 'ยืนยัน'
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-2xs'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                ยืนยันการรีเซ็ตเลขวิ่ง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Edit Specific Document Record Number */}
      {editingRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-gray-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-red-700 border-b border-gray-100 pb-3">
              <Edit3 className="w-5 h-5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gray-900 text-base">แก้ไขเลขที่เอกสารเฉพาะฉบับ</h3>
                <p className="text-xs text-gray-500">{editingRecord.documentTitle}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">เลขที่ปัจจุบัน</label>
                <p className="font-mono text-xs text-gray-600 bg-gray-100 p-2.5 rounded-xl">{editingRecord.documentNumber}</p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">
                  ระบุเลขที่เอกสารใหม่ <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={newManualRecordNumber}
                  onChange={(e) => setNewManualRecordNumber(e.target.value)}
                  className="w-full text-xs font-mono font-bold bg-gray-50 border border-gray-300 rounded-xl p-2.5 focus:bg-white focus:ring-2 focus:ring-red-600 outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">เหตุผลในการแก้ไข</label>
                <input
                  type="text"
                  value={manualRecordReason}
                  onChange={(e) => setManualRecordReason(e.target.value)}
                  placeholder="เช่น ปรับเลขให้ตรงกับหนังสือราชการภายนอก"
                  className="w-full text-xs bg-gray-50 border border-gray-300 rounded-xl p-2.5 focus:bg-white focus:ring-2 focus:ring-red-600 outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveManualRecordNumber}
                className="px-4 py-2 text-xs font-bold bg-red-700 hover:bg-red-800 text-white rounded-xl shadow-2xs transition-colors"
              >
                บันทึกการแก้ไข
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
