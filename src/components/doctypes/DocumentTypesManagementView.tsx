import React, { useState, useMemo } from 'react';
import { 
  FolderPlus, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Edit3, 
  Trash2, 
  ToggleLeft, 
  ToggleRight, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Download, 
  Layers, 
  History, 
  Info, 
  ShieldAlert, 
  FileText, 
  Plus, 
  X,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DocumentTypeItem, UserRole } from '../../types';
import { getRoleLabel } from '../../data/initialData';

export const DocumentTypesManagementView: React.FC = () => {
  const { 
    currentUser, 
    documentTypes, 
    auditLogs, 
    addDocumentType, 
    updateDocumentType, 
    deleteDocumentType, 
    toggleDocumentTypeActive, 
    reorderDocumentTypes,
    showToast 
  } = useApp();

  // Active Main Tab: 'list' or 'audit'
  const [activeMainTab, setActiveMainTab] = useState<'list' | 'audit'>('list');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed' | 'suspended'>('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingType, setEditingType] = useState<DocumentTypeItem | null>(null);

  // Delete Confirm Modal State
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<DocumentTypeItem | null>(null);

  // Form State inside Modal
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    category: string;
    description: string;
    stepsCount: number;
    approverRoles: UserRole[];
    scheduleMode: 'school_calendar' | 'custom';
    openDate: string;
    closeDate: string;
    allowLateSubmission: boolean;
    isActive: boolean;
  }>({
    name: '',
    code: 'DOC-09',
    category: 'การสอน',
    description: '',
    stepsCount: 4,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'school_calendar',
    openDate: '2026-05-15',
    closeDate: '2026-09-30',
    allowLateSubmission: false,
    isActive: true,
  });

  // Calculate status of a document type
  const getTypeStatusInfo = (item: DocumentTypeItem) => {
    if (!item.isActive) {
      return { status: 'suspended', label: 'ปิดใช้งานชั่วคราว', badgeClass: 'bg-amber-50 text-amber-800 border-amber-300' };
    }
    const today = new Date().toISOString().split('T')[0];
    if (item.closeDate && today > item.closeDate) {
      return { status: 'closed', label: 'ปิดรับแล้ว (ตามกำหนด)', badgeClass: 'bg-gray-100 text-gray-700 border-gray-300' };
    }
    return { status: 'open', label: 'เปิดรับอยู่ตอนนี้', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-300' };
  };

  // Days left calculation
  const getDaysLeft = (closeDateStr: string) => {
    const today = new Date();
    const close = new Date(closeDateStr);
    const diffTime = close.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Top Summary Statistics
  const stats = useMemo(() => {
    const total = documentTypes.length;
    let openCount = 0;
    let closedCount = 0;
    let closingIn7Days = 0;

    documentTypes.forEach(t => {
      const statusInfo = getTypeStatusInfo(t);
      if (statusInfo.status === 'open') {
        openCount++;
        const days = getDaysLeft(t.closeDate);
        if (days >= 0 && days <= 7) {
          closingIn7Days++;
        }
      } else {
        closedCount++;
      }
    });

    return { total, openCount, closedCount, closingIn7Days };
  }, [documentTypes]);

  // Urgent closing in 3 days items for banner
  const urgentClosingItems = useMemo(() => {
    return documentTypes.filter(t => {
      if (!t.isActive) return false;
      const days = getDaysLeft(t.closeDate);
      return days >= 0 && days <= 3;
    });
  }, [documentTypes]);

  // Filtered list
  const filteredTypes = useMemo(() => {
    return documentTypes.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      const statusInfo = getTypeStatusInfo(t);
      if (statusFilter === 'open') return statusInfo.status === 'open';
      if (statusFilter === 'closed') return statusInfo.status === 'closed';
      if (statusFilter === 'suspended') return statusInfo.status === 'suspended';
      return true;
    }).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }, [documentTypes, searchQuery, statusFilter]);

  // Audit Logs relevant to document types
  const docTypeAuditLogs = useMemo(() => {
    return auditLogs.filter(log => 
      log.action.includes('ประเภทงาน') || 
      log.action.includes('กำหนดเวลา')
    );
  }, [auditLogs]);

  // Open Modal for Add
  const handleOpenAddModal = () => {
    setEditingType(null);
    setFormData({
      name: '',
      code: `DOC-0${documentTypes.length + 1}`,
      category: 'การสอน',
      description: '',
      stepsCount: 4,
      approverRoles: ['department_head', 'deputy_director'],
      scheduleMode: 'school_calendar',
      openDate: '2026-05-15',
      closeDate: '2026-09-30',
      allowLateSubmission: false,
      isActive: true,
    });
    setModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (item: DocumentTypeItem) => {
    setEditingType(item);
    setFormData({
      name: item.name,
      code: item.code,
      category: item.category,
      description: item.description || '',
      stepsCount: item.stepsCount,
      approverRoles: item.approverRoles || ['department_head', 'deputy_director'],
      scheduleMode: item.scheduleMode,
      openDate: item.openDate,
      closeDate: item.closeDate,
      allowLateSubmission: !!item.allowLateSubmission,
      isActive: item.isActive,
    });
    setModalOpen(true);
  };

  // Save Modal
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('กรุณาระบุชื่อประเภทงาน', 'error');
      return;
    }

    if (editingType) {
      updateDocumentType(editingType.id, formData);
    } else {
      addDocumentType(formData);
    }
    setModalOpen(false);
  };

  // Delete Action
  const handleConfirmDelete = () => {
    if (deleteConfirmTarget) {
      deleteDocumentType(deleteConfirmTarget.id);
      setDeleteConfirmTarget(null);
    }
  };

  // Move Order
  const handleMoveOrder = (index: number, direction: 'up' | 'down') => {
    const newItems = [...documentTypes];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    reorderDocumentTypes(newItems);
    showToast('ปรับปรุงลำดับการแสดงผลเรียบร้อย', 'info');
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['รหัส', 'ชื่อประเภทงาน', 'หมวดหมู่', 'ขั้นตอน', 'วันเปิดรับ', 'วันปิดรับ', 'สถานะ', 'ส่งแล้ว'];
    const rows = documentTypes.map(t => {
      const statusInfo = getTypeStatusInfo(t);
      return [
        t.code,
        `"${t.name}"`,
        t.category,
        t.stepsCount,
        t.openDate,
        t.closeDate,
        statusInfo.label,
        t.submittedCount || 0
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tupp_academic_document_types_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('ดาวน์โหลดไฟล์ข้อมูลประเภทงานเรียบร้อย', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-red-50 text-red-700 rounded-xl border border-red-200">
              <Layers className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              จัดการประเภทงานวิชาการและกำหนดเวลาส่ง
            </h1>
          </div>
          <p className="text-sm text-gray-500">
            ควบคุมประเภทงานที่ครูสามารถส่งได้ จำนวนขั้นตอนการอนุมัติ และกำหนดเวลาเปิด-ปิดรับงานอัตโนมัติ
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> ส่งออกข้อมูล (CSV)
          </button>
          
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-xl shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> เพิ่มประเภทงานใหม่
          </button>
        </div>
      </div>

      {/* Urgent Warning Banner for items closing in 3 days */}
      {urgentClosingItems.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3 text-amber-900 shadow-2xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs sm:text-sm space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              ⚠️ แจ้งเตือนกำหนดเวลาส่งงานใกล้ปิดรับ (ภายใน 3 วัน):
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {urgentClosingItems.map(t => {
                const days = getDaysLeft(t.closeDate);
                return (
                  <span key={t.id} className="bg-white/80 border border-amber-300 text-amber-900 font-semibold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1.5">
                    <strong>{t.name}</strong>
                    <span className="text-red-700 font-bold">
                      {days === 0 ? 'ปิดรับวันนี้!' : `จะปิดรับในอีก ${days} วัน (${t.closeDate})`}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Top 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>ประเภทงานทั้งหมด</span>
            <Layers className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 font-mono">{stats.total}</p>
          <p className="text-[11px] text-gray-400">รายการในระบบ</p>
        </div>

        {/* Card 2: Open */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-600 font-medium">
            <span>เปิดรับอยู่ตอนนี้</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-700 font-mono">{stats.openCount}</p>
          <p className="text-[11px] text-gray-400">ครูสามารถส่งได้</p>
        </div>

        {/* Card 3: Closed */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-600 font-medium">
            <span>ปิดรับแล้ว</span>
            <XCircle className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-gray-700 font-mono">{stats.closedCount}</p>
          <p className="text-[11px] text-gray-400">หมดกำหนด / ปิดชั่วคราว</p>
        </div>

        {/* Card 4: Closing in 7 Days */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs text-orange-600 font-medium">
            <span>ใกล้ปิดรับใน 7 วัน</span>
            <Clock className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-orange-600 font-mono">{stats.closingIn7Days}</p>
          <p className="text-[11px] text-gray-400">ต้องเร่งติดตามครู</p>
        </div>
      </div>

      {/* Main Tab Nav: List vs Audit Log */}
      <div className="flex border-b border-gray-200 gap-4 text-xs sm:text-sm font-bold">
        <button
          onClick={() => setActiveMainTab('list')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeMainTab === 'list' 
              ? 'border-red-700 text-red-700' 
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          รายการประเภทงาน ({filteredTypes.length})
        </button>

        <button
          onClick={() => setActiveMainTab('audit')}
          className={`pb-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${
            activeMainTab === 'audit' 
              ? 'border-red-700 text-red-700' 
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <History className="w-4 h-4" />
          ประวัติการเปลี่ยนแปลง (Audit Log)
        </button>
      </div>

      {/* TAB 1: Document Types List */}
      {activeMainTab === 'list' && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ค้นหาชื่อประเภทงาน, รหัส..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-hidden transition-all"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
              <span className="text-xs text-gray-500 font-medium">กรองสถานะ:</span>
              {(['all', 'open', 'closed', 'suspended'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    statusFilter === st 
                      ? 'bg-red-700 text-white shadow-2xs' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {st === 'all' && 'ทั้งหมด'}
                  {st === 'open' && 'เปิดรับอยู่'}
                  {st === 'closed' && 'ปิดรับแล้ว'}
                  {st === 'suspended' && 'ปิดใช้งานชั่วคราว'}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Table & Mobile Cards */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                    <th className="py-3.5 px-4 w-12 text-center">ลำดับ</th>
                    <th className="py-3.5 px-4">ชื่อประเภทงาน</th>
                    <th className="py-3.5 px-4 text-center">ขั้นตอนอนุมัติ</th>
                    <th className="py-3.5 px-4">วันเปิดรับ</th>
                    <th className="py-3.5 px-4">วันปิดรับ</th>
                    <th className="py-3.5 px-4 text-center">สถานะ</th>
                    <th className="py-3.5 px-4 text-center">ส่งแล้ว</th>
                    <th className="py-3.5 px-4 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                  {filteredTypes.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-gray-400">
                        ไม่พบประเภทงานที่ตรงกับเงื่อนไขค้นหา
                      </td>
                    </tr>
                  ) : (
                    filteredTypes.map((item, index) => {
                      const statusInfo = getTypeStatusInfo(item);
                      const daysLeft = getDaysLeft(item.closeDate);
                      const isClosingSoon = statusInfo.status === 'open' && daysLeft <= 7 && daysLeft >= 0;
                      const isPastDue = statusInfo.status === 'open' && daysLeft < 0;

                      return (
                        <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                          {/* Order / Reorder buttons */}
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                disabled={index === 0}
                                onClick={() => handleMoveOrder(index, 'up')}
                                className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:hover:text-gray-400 rounded hover:bg-gray-100"
                                title="เลื่อนขึ้น"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-mono text-gray-500 font-bold">{index + 1}</span>
                              <button
                                disabled={index === filteredTypes.length - 1}
                                onClick={() => handleMoveOrder(index, 'down')}
                                className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:hover:text-gray-400 rounded hover:bg-gray-100"
                                title="เลื่อนลง"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Name & Code */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-900">{item.name}</span>
                                <span className="text-[10px] font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                                  {item.code}
                                </span>
                              </div>
                              {item.description && (
                                <p className="text-xs text-gray-400 line-clamp-1">{item.description}</p>
                              )}
                              <div className="flex items-center gap-2 text-[11px] text-gray-500">
                                <span>หมวด: {item.category}</span>
                                {item.allowLateSubmission && (
                                  <span className="text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                    อนุญาตส่งย้อนหลัง
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Steps Count */}
                          <td className="py-3.5 px-4 text-center">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              {item.stepsCount} ขั้นตอน
                            </span>
                          </td>

                          {/* Open Date */}
                          <td className="py-3.5 px-4 text-xs text-gray-600 font-mono">
                            {item.openDate}
                          </td>

                          {/* Close Date with highlights */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5">
                              <span className={`font-mono text-xs font-semibold ${
                                isPastDue ? 'text-rose-600' : isClosingSoon ? 'text-orange-600' : 'text-gray-700'
                              }`}>
                                {item.closeDate}
                              </span>
                              {isClosingSoon && (
                                <p className="text-[10px] text-orange-600 font-bold">
                                  เหลือ {daysLeft} วัน
                                </p>
                              )}
                              {isPastDue && (
                                <p className="text-[10px] text-rose-600 font-bold">
                                  เลยกำหนดแล้ว
                                </p>
                              )}
                            </div>
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-4 text-center">
                            <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusInfo.badgeClass}`}>
                              ● {statusInfo.label}
                            </span>
                          </td>

                          {/* Submitted Count */}
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-700">
                            {item.submittedCount || 0} ฉบับ
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                className="p-1.5 text-gray-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                                title="แก้ไขประเภทงาน"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => toggleDocumentTypeActive(item.id)}
                                className={`p-1.5 rounded-lg transition-colors ${
                                  item.isActive 
                                    ? 'text-emerald-700 hover:bg-emerald-50' 
                                    : 'text-amber-600 hover:bg-amber-50'
                                }`}
                                title={item.isActive ? 'คลิกเพื่อปิดใช้งานชั่วคราว' : 'คลิกเพื่อเปิดใช้งาน'}
                              >
                                {item.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                              </button>

                              <button
                                onClick={() => setDeleteConfirmTarget(item)}
                                className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="ลบประเภทงาน"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Change Audit Log */}
      {activeMainTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <History className="w-4 h-4 text-red-700" />
              บันทึกประวัติการเปลี่ยนแปลงประเภทงาน (Audit Trail)
            </h3>
            <span className="text-xs text-gray-400">บันทึกอัตโนมัติ</span>
          </div>

          <div className="space-y-3">
            {docTypeAuditLogs.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">ยังไม่มีประวัติการแก้ไขประเภทงาน</p>
            ) : (
              docTypeAuditLogs.map(log => (
                <div key={log.id} className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{log.action}</span>
                    <span className="text-gray-400 font-mono text-[11px]">{log.timestamp}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-600">
                    <p>เป้าหมาย: <strong className="text-gray-800">{log.targetName}</strong></p>
                    <p>ผู้กระทำ: <strong className="text-gray-800">{log.actorEmail}</strong> ({getRoleLabel(log.actorRole)})</p>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-gray-100 text-gray-700 flex items-center gap-2">
                    <span className="text-gray-400">ค่าเดิม:</span> <span className="line-through">{log.oldValue}</span>
                    <span className="text-gray-400">→ ค่าใหม่:</span> <span className="font-semibold text-emerald-800">{log.newValue}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODAL: Add / Edit Document Type */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-5 border border-gray-200 my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-red-700" />
                {editingType ? 'แก้ไขประเภทงานวิชาการ' : 'เพิ่มประเภทงานวิชาการใหม่'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 text-xs sm:text-sm">
              {/* Field 1: Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">
                  ชื่อประเภทงาน <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น แผนการจัดการเรียนรู้, วิจัยในชั้นเรียน"
                  className="w-full text-xs sm:text-sm bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-red-600 outline-hidden"
                />
              </div>

              {/* Code & Category Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700">รหัสประเภท (Code)</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full text-xs font-mono bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700">หมวดหมู่</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full text-xs bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 outline-hidden"
                  >
                    <option value="การสอน">การสอน</option>
                    <option value="หลักสูตร">หลักสูตร</option>
                    <option value="วิจัย">วิจัย</option>
                    <option value="วิชาการ">วิชาการ</option>
                    <option value="พัฒนาวิชาชีพ">พัฒนาวิชาชีพ</option>
                  </select>
                </div>
              </div>

              {/* Field 2: Description */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">คำอธิบายสั้น (Tooltip สำหรับครูผู้ส่ง)</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="คำอธิบายเกณฑ์และรายละเอียดเอกสาร"
                  className="w-full text-xs bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 outline-hidden"
                />
              </div>

              {/* Field 3: Steps Count (1-5) */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">
                  จำนวนขั้นตอนอนุมัติ (1-5 ขั้น) <span className="text-red-600">*</span>
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setFormData({ ...formData, stepsCount: num })}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        formData.stepsCount === num 
                          ? 'bg-red-700 text-white border-red-700 shadow-2xs' 
                          : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {num} ขั้น
                    </button>
                  ))}
                </div>
              </div>

              {/* Field 5: Schedule Mode */}
              <div className="space-y-2 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                <label className="block text-xs font-bold text-gray-800">
                  กำหนดเวลารับงาน <span className="text-red-600">*</span>
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
                    <input
                      type="radio"
                      name="scheduleMode"
                      checked={formData.scheduleMode === 'school_calendar'}
                      onChange={() => setFormData({ ...formData, scheduleMode: 'school_calendar' })}
                      className="text-red-700 focus:ring-red-600"
                    />
                    <span>ใช้ตามปฏิทินกลางของโรงเรียน (ภาคเรียนที่ 1/2569)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
                    <input
                      type="radio"
                      name="scheduleMode"
                      checked={formData.scheduleMode === 'custom'}
                      onChange={() => setFormData({ ...formData, scheduleMode: 'custom' })}
                      className="text-red-700 focus:ring-red-600"
                    />
                    <span>กำหนดเองเฉพาะประเภทนี้</span>
                  </label>
                </div>

                {/* Custom Dates Picker */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-gray-600">วันเปิดรับ</label>
                    <input
                      type="date"
                      value={formData.openDate}
                      onChange={(e) => setFormData({ ...formData, openDate: e.target.value })}
                      className="w-full text-xs bg-white border border-gray-300 rounded-lg p-2 outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-gray-600">วันปิดรับ</label>
                    <input
                      type="date"
                      value={formData.closeDate}
                      onChange={(e) => setFormData({ ...formData, closeDate: e.target.value })}
                      className="w-full text-xs bg-white border border-gray-300 rounded-lg p-2 outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Toggles: Allow Late Submission & Active Status */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 cursor-pointer bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                  <input
                    type="checkbox"
                    checked={formData.allowLateSubmission}
                    onChange={(e) => setFormData({ ...formData, allowLateSubmission: e.target.checked })}
                    className="rounded text-red-700 focus:ring-red-600"
                  />
                  <span className="text-xs text-gray-700 font-semibold">อนุญาตให้ส่งย้อนหลัง</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded text-red-700 focus:ring-red-600"
                  />
                  <span className="text-xs text-gray-700 font-semibold">เปิดใช้งานในระบบ</span>
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-red-700 hover:bg-red-800 text-white rounded-xl shadow-2xs transition-colors"
                >
                  บันทึกข้อมูลประเภทงาน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Delete Confirm Modal */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-gray-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 text-rose-600 border-b border-gray-100 pb-3">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gray-900 text-base">ยืนยันการลบประเภทงาน</h3>
                <p className="text-xs text-gray-500">{deleteConfirmTarget.name}</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              การลบประเภทงานนี้จะไม่ลบงานที่เคยส่งไปแล้วในระบบ แต่จะทำให้ครูไม่สามารถเลือกประเภทนี้เพื่อส่งงานใหม่ได้อีก ยืนยันการลบหรือไม่?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-2xs transition-colors"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
