import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SUBJECT_GROUPS, formatThaiDate, formatThaiDateTime, getRoleLabel, getRoleBadgeClass, getStatusBadgeClass } from '../../data/initialData';
import { UserProfile, UserRole, AccountStatus, SubjectGroupId } from '../../types';
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  Shield, 
  Search, 
  RotateCcw, 
  MoreVertical, 
  Eye, 
  Edit3, 
  UserCog, 
  Lock, 
  Unlock, 
  History, 
  AlertTriangle, 
  X, 
  Check, 
  PenTool, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export const UserManagementView: React.FC = () => {
  const { 
    currentUser, 
    users, 
    auditLogs, 
    updateUserProfile, 
    changeUserRole, 
    toggleUserAccountStatus, 
    resetUserProfileStatus, 
    deleteUser,
    addUser,
    showToast,
    setActiveTab
  } = useApp();

  const isAdmin = currentUser.role === 'admin';

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Active Modals / Drawers State
  const [viewingUser, setViewingUser] = useState<UserProfile | null>(null);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [changingRoleUser, setChangingRoleUser] = useState<UserProfile | null>(null);
  const [newRoleSelection, setNewRoleSelection] = useState<UserRole>('teacher');
  const [confirmStatusModal, setConfirmStatusModal] = useState<{ user: UserProfile; targetStatus: AccountStatus } | null>(null);
  const [confirmResetModal, setConfirmResetModal] = useState<UserProfile | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAuditLogsDrawer, setShowAuditLogsDrawer] = useState(false);
  const [activeActionMenuUid, setActiveActionMenuUid] = useState<string | null>(null);

  // New User Form State
  const [newUserForm, setNewUserForm] = useState({
    displayName: '',
    email: '',
    subjectGroup: '' as SubjectGroupId | '',
    role: 'teacher' as UserRole,
    accountStatus: 'pending_setup' as AccountStatus,
    profileCompleted: false,
    hasSignature: false,
    positionTitle: 'ครูผู้ช่วย',
  });

  // Calculate Summary Statistics
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.accountStatus === 'active').length;
    const pendingSetup = users.filter(u => !u.profileCompleted || u.accountStatus === 'pending_setup').length;
    const admins = users.filter(u => u.role === 'admin').length;
    return { total, active, pendingSetup, admins };
  }, [users]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchName = user.displayName.toLowerCase().includes(query);
        const matchEmail = user.email.toLowerCase().includes(query);
        const matchUid = user.uid.toLowerCase().includes(query);
        if (!matchName && !matchEmail && !matchUid) return false;
      }

      if (selectedGroup !== 'all' && user.subjectGroup !== selectedGroup) return false;
      if (selectedRole !== 'all' && user.role !== selectedRole) return false;
      if (selectedStatus !== 'all' && user.accountStatus !== selectedStatus) return false;

      return true;
    });
  }, [users, searchTerm, selectedGroup, selectedRole, selectedStatus]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGroup('all');
    setSelectedRole('all');
    setSelectedStatus('all');
    setCurrentPage(1);
    showToast('ล้างตัวกรองทั้งหมดแล้ว', 'info');
  };

  // If non-admin
  if (!isAdmin) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center max-w-xl mx-auto my-12 space-y-4 shadow-sm">
        <div className="w-16 h-16 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">ไม่มีสิทธิ์เข้าถึงหน้านี้ (Access Denied)</h2>
        <p className="text-sm text-gray-600 leading-relaxed">
          หน้า <strong>จัดการผู้ใช้งาน</strong> สงวนสิทธิ์เฉพาะผู้มีบทบาท <strong>ผู้ดูแลระบบ (Admin)</strong> เท่านั้น บัญชีของคุณคือ "{currentUser.displayName}" ({getRoleLabel(currentUser.role)})
        </p>
        <div className="pt-3">
          <button
            onClick={() => setActiveTab('overview')}
            className="px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white rounded-lg font-semibold text-sm shadow-md transition-colors cursor-pointer"
          >
            กลับสู่หน้าภาพรวมระบบ
          </button>
        </div>
      </div>
    );
  }

  // Handle Edit User Submit
  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    updateUserProfile(editingUser.uid, {
      displayName: editingUser.displayName,
      subjectGroup: editingUser.subjectGroup,
      role: editingUser.role,
      accountStatus: editingUser.accountStatus,
      positionTitle: editingUser.positionTitle,
    });

    showToast(`บันทึกข้อมูลผู้ใช้งาน "${editingUser.displayName}" สำเร็จ`, 'success');
    setEditingUser(null);
  };

  // Handle Role Change Confirm
  const handleConfirmRoleChange = () => {
    if (!changingRoleUser) return;
    changeUserRole(changingRoleUser.uid, newRoleSelection);
    showToast(`เปลี่ยนบทบาทของ "${changingRoleUser.displayName}" เป็น "${getRoleLabel(newRoleSelection)}" สำเร็จ`, 'success');
    setChangingRoleUser(null);
  };

  // Handle Account Status Confirm
  const handleConfirmStatusChange = () => {
    if (!confirmStatusModal) return;
    const { user, targetStatus } = confirmStatusModal;
    toggleUserAccountStatus(user.uid, targetStatus);
    showToast(
      targetStatus === 'active' 
        ? `เปิดใช้งานบัญชี "${user.displayName}" สำเร็จ` 
        : `ปิดการใช้งานบัญชี "${user.displayName}" สำเร็จ`,
      'success'
    );
    setConfirmStatusModal(null);
  };

  // Handle Reset Profile Status
  const handleConfirmResetProfile = () => {
    if (!confirmResetModal) return;
    resetUserProfileStatus(confirmResetModal.uid);
    showToast(`รีเซ็ตสถานะโปรไฟล์ของ "${confirmResetModal.displayName}" เป็น "รอตั้งค่า" เรียบร้อยแล้ว`, 'info');
    setConfirmResetModal(null);
  };

  // Handle Add New User
  const handleCreateNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.displayName || !newUserForm.email) {
      showToast('กรุณากรอกชื่อ-นามสกุล และอีเมลให้ครบถ้วน', 'warning');
      return;
    }

    if (!newUserForm.email.endsWith('@tupp.ac.th') && !newUserForm.email.includes('@')) {
      showToast('กรุณาใช้อีเมล Google Workspace ของโรงเรียน', 'warning');
      return;
    }

    addUser(newUserForm);
    showToast(`เพิ่มผู้ใช้งาน "${newUserForm.displayName}" สำเร็จ`, 'success');
    setShowAddUserModal(false);
    setNewUserForm({
      displayName: '',
      email: '',
      subjectGroup: '',
      role: 'teacher',
      accountStatus: 'pending_setup',
      profileCompleted: false,
      hasSignature: false,
      positionTitle: 'ครูผู้ช่วย',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">จัดการผู้ใช้งานระบบ</h2>
          <p className="text-xs text-gray-500">จัดการบัญชี สิทธิ์ และข้อมูลบุคลากรในระบบส่งงานวิชาการ</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAuditLogsDrawer(true)}
            className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <History className="w-4 h-4 text-gray-500" />
            ประวัติการเปลี่ยนแปลง (Audit Log)
          </button>

          <button
            onClick={() => setShowAddUserModal(true)}
            className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            เพิ่มผู้ใช้งานใหม่
          </button>
        </div>
      </div>

      {/* Geometric Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: All Users */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">ผู้ใช้งานทั้งหมด</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold text-gray-800">{stats.total}</h3>
            <span className="text-blue-500 text-sm font-medium">👤 รายการ</span>
          </div>
        </div>

        {/* Card 2: Active */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">ใช้งานอยู่</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold text-green-600">{stats.active}</h3>
            <span className="text-green-500 text-sm font-medium">● ปกติ</span>
          </div>
        </div>

        {/* Card 3: Waiting Setup */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">รอตั้งค่าโปรไฟล์</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold text-orange-500">{stats.pendingSetup}</h3>
            <span className="text-orange-500 text-sm font-medium">⚠ รอดำเนินการ</span>
          </div>
        </div>

        {/* Card 4: Admins */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">ผู้ดูแลระบบ</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold text-red-700">{stats.admins}</h3>
            <span className="text-red-500 text-sm font-medium">🛡️ สิทธิ์สูง</span>
          </div>
        </div>
      </div>

      {/* Geometric Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col lg:flex-row items-center gap-3">
        <div className="flex-1 relative w-full">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            id="user-search-input"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="ค้นหาชื่อ อีเมล หรือรหัสผู้ใช้..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-red-500 focus:bg-white transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto">
          <select
            id="filter-subject-group"
            value={selectedGroup}
            onChange={(e) => {
              setSelectedGroup(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="all">ทุกกลุ่มสาระ</option>
            {SUBJECT_GROUPS.map(g => (
              <option key={g.id} value={g.id}>{g.shortName}</option>
            ))}
          </select>

          <select
            id="filter-role"
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="all">ทุกบทบาท</option>
            <option value="teacher">ครูผู้สอน</option>
            <option value="department_head">หัวหน้ากลุ่มสาระ</option>
            <option value="deputy_director">รองผู้อำนวยการ</option>
            <option value="admin">ผู้ดูแลระบบ</option>
          </select>

          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="all">ทุกสถานะ</option>
            <option value="active">ใช้งานอยู่</option>
            <option value="inactive">ปิดการใช้งาน</option>
            <option value="pending_setup">รอตั้งค่า</option>
          </select>

          <button
            onClick={handleResetFilters}
            className="px-4 py-2 text-red-700 text-sm font-semibold hover:bg-red-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            ล้างตัวกรอง
          </button>
        </div>
      </div>

      {/* Geometric Table Card Container */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        {filteredUsers.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <div className="w-14 h-14 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-800">ไม่พบผู้ใช้งาน</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองแล้วลองค้นหาใหม่อีกครั้ง
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              ล้างตัวกรอง
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">ผู้ใช้งาน</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">กลุ่มสาระ</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">บทบาท</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">สถานะโปรไฟล์</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">สถานะบัญชี</th>
                    <th className="px-6 py-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedUsers.map((user) => {
                    const roleBadge = getRoleBadgeClass(user.role);
                    const statusBadge = getStatusBadgeClass(user.accountStatus);
                    const groupMeta = SUBJECT_GROUPS.find(g => g.id === user.subjectGroup);

                    let initialBg = 'bg-red-100 text-red-700';
                    if (user.role === 'department_head') initialBg = 'bg-purple-100 text-purple-700';
                    if (user.role === 'admin') initialBg = 'bg-rose-100 text-rose-700';
                    if (!user.profileCompleted) initialBg = 'bg-orange-100 text-orange-700';

                    return (
                      <tr key={user.uid} className="hover:bg-gray-50 transition-colors">
                        {/* 1. User info */}
                        <td className="px-6 py-3.5">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full ${initialBg} flex items-center justify-center font-bold text-xs flex-shrink-0`}>
                              {user.displayName ? user.displayName.charAt(0) : 'ค'}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-800 truncate">
                                {user.displayName}
                              </p>
                              <p className="text-xs text-gray-400 font-mono truncate">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Group */}
                        <td className="px-6 py-3.5 text-sm text-gray-600">
                          {groupMeta?.shortName || '- ยังไม่ระบุ -'}
                        </td>

                        {/* 3. Role */}
                        <td className="px-6 py-3.5">
                          <span className={`px-2 py-1 ${roleBadge.bg} ${roleBadge.text} text-[10px] font-bold rounded-md uppercase tracking-wide border ${roleBadge.border}`}>
                            {getRoleLabel(user.role)}
                          </span>
                        </td>

                        {/* 4. Profile Status */}
                        <td className="px-6 py-3.5">
                          {user.profileCompleted ? (
                            <span className="text-xs text-green-600 flex items-center gap-1 font-medium">
                              ✅ ครบถ้วน
                            </span>
                          ) : (
                            <span className="text-xs text-orange-600 flex items-center gap-1 font-medium">
                              ⚠️ ไม่มีลายเซ็น
                            </span>
                          )}
                        </td>

                        {/* 5. Account Status */}
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            user.accountStatus === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : user.accountStatus === 'inactive' 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-orange-100 text-orange-800'
                          }`}>
                            ● {statusBadge.label}
                          </span>
                        </td>

                        {/* 6. Action Button */}
                        <td className="px-6 py-3.5 text-right relative">
                          <div className="relative inline-block text-left">
                            <button
                              id={`user-action-btn-${user.uid}`}
                              onClick={() => setActiveActionMenuUid(activeActionMenuUid === user.uid ? null : user.uid)}
                              className="text-gray-400 hover:text-gray-600 font-bold p-1 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {activeActionMenuUid === user.uid && (
                              <div 
                                className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-150"
                                onMouseLeave={() => setActiveActionMenuUid(null)}
                              >
                                <button
                                  onClick={() => {
                                    setViewingUser(user);
                                    setActiveActionMenuUid(null);
                                  }}
                                  className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-blue-600" /> ดูโปรไฟล์
                                </button>

                                <button
                                  onClick={() => {
                                    setEditingUser({ ...user });
                                    setActiveActionMenuUid(null);
                                  }}
                                  className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-red-700" /> แก้ไขข้อมูล
                                </button>

                                <button
                                  onClick={() => {
                                    setChangingRoleUser(user);
                                    setNewRoleSelection(user.role);
                                    setActiveActionMenuUid(null);
                                  }}
                                  className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <UserCog className="w-3.5 h-3.5 text-purple-600" /> เปลี่ยนบทบาท (Role)
                                </button>

                                <button
                                  onClick={() => {
                                    setConfirmResetModal(user);
                                    setActiveActionMenuUid(null);
                                  }}
                                  className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5 text-amber-600" /> รีเซ็ตสถานะโปรไฟล์
                                </button>

                                <div className="border-t border-gray-100 my-1"></div>

                                <button
                                  onClick={() => {
                                    setConfirmStatusModal({
                                      user,
                                      targetStatus: user.accountStatus === 'active' ? 'inactive' : 'active'
                                    });
                                    setActiveActionMenuUid(null);
                                  }}
                                  className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 cursor-pointer ${
                                    user.accountStatus === 'active' ? 'text-red-700 hover:bg-red-50' : 'text-emerald-700 hover:bg-emerald-50'
                                  }`}
                                >
                                  {user.accountStatus === 'active' ? (
                                    <>
                                      <Lock className="w-3.5 h-3.5" /> ปิดการใช้งานบัญชี
                                    </>
                                  ) : (
                                    <>
                                      <Unlock className="w-3.5 h-3.5" /> เปิดใช้งานบัญชี
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Geometric Balance Pagination Footer */}
            <div className="mt-auto p-4 border-t border-gray-100 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                แสดง {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, filteredUsers.length)} จาก {filteredUsers.length} รายการ
              </p>
              <div className="flex items-center space-x-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1 border border-gray-200 rounded text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  ‹ ก่อนหน้า
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
                      currentPage === pageNum
                        ? 'bg-red-700 text-white shadow-xs'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="px-3 py-1 border border-gray-200 rounded text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  ถัดไป ›
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Geometric Side Drawer for Viewing User Details */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-end animate-in fade-in duration-200">
          <div 
            id="view-user-drawer"
            className="h-full w-85 max-w-full bg-white border-l border-gray-200 shadow-2xl z-20 flex flex-col animate-in slide-in-from-right duration-300"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-800 text-base">ข้อมูลผู้ใช้งาน</h2>
              <button 
                onClick={() => setViewingUser(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer text-base"
              >
                ✕
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-red-700 text-2xl font-bold">
                  {viewingUser.displayName ? viewingUser.displayName.charAt(0) : 'ค'}
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800">{viewingUser.displayName}</h3>
                  <p className="text-xs text-gray-500 font-mono">{viewingUser.email}</p>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">กลุ่มสาระ</p>
                  <p className="text-sm text-gray-800 font-semibold mt-1">
                    {SUBJECT_GROUPS.find(g => g.id === viewingUser.subjectGroup)?.name || 'ยังไม่ระบุ'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ตำแหน่ง/บทบาท</p>
                  <p className="text-sm text-gray-800 font-semibold mt-1">
                    {getRoleLabel(viewingUser.role)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">สถานะบัญชี</p>
                  <p className={`text-sm font-bold mt-1 ${viewingUser.accountStatus === 'active' ? 'text-green-600' : 'text-orange-500'}`}>
                    ● {getStatusBadgeClass(viewingUser.accountStatus).label}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ลายเซ็นอิเล็กทรอนิกส์</p>
                  <div className="mt-2 border-2 border-dashed border-gray-200 rounded-lg h-24 flex items-center justify-center bg-gray-50 overflow-hidden p-4">
                    {viewingUser.signatureBase64 ? (
                      <img src={viewingUser.signatureBase64} alt="ลายเซ็น" className="max-h-16 object-contain" />
                    ) : (
                      <div className="text-gray-300 transform -rotate-6 italic font-serif text-xl opacity-60">
                        {viewingUser.displayName}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-2">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">การเข้าใช้งานล่าสุด</p>
                  <p className="text-xs text-gray-600 mt-1">{formatThaiDateTime(viewingUser.lastLoginAt)}</p>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 bg-gray-50 border-t border-gray-200 flex flex-col space-y-2">
              <button
                onClick={() => {
                  const target = viewingUser;
                  setViewingUser(null);
                  setEditingUser({ ...target });
                }}
                className="w-full py-2.5 bg-red-700 text-white rounded-lg text-sm font-bold shadow-md hover:bg-red-800 transition-colors cursor-pointer"
              >
                แก้ไขข้อมูลผู้ใช้
              </button>
              <button
                onClick={() => {
                  const target = viewingUser;
                  setViewingUser(null);
                  setChangingRoleUser(target);
                  setNewRoleSelection(target.role);
                }}
                className="w-full py-2.5 border border-red-700 text-red-700 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors cursor-pointer"
              >
                เปลี่ยนบทบาท
              </button>
              <button
                onClick={() => {
                  const target = viewingUser;
                  setViewingUser(null);
                  setConfirmStatusModal({
                    user: target,
                    targetStatus: target.accountStatus === 'active' ? 'inactive' : 'active'
                  });
                }}
                className="w-full py-2 text-gray-500 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                {viewingUser.accountStatus === 'active' ? 'ระงับการใช้งานชั่วคราว' : 'เปิดใช้งานบัญชี'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 space-y-5 border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-red-700" />
                แก้ไขข้อมูลผู้ใช้งาน
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-700">อีเมล (Google Workspace)</label>
                <input
                  type="text"
                  value={editingUser.email}
                  disabled
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 font-mono cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  required
                  value={editingUser.displayName}
                  onChange={(e) => setEditingUser({ ...editingUser, displayName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700">กลุ่มสาระการเรียนรู้</label>
                <select
                  value={editingUser.subjectGroup}
                  onChange={(e) => setEditingUser({ ...editingUser, subjectGroup: e.target.value as SubjectGroupId })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm focus:outline-none"
                >
                  <option value="">- เลือกกลุ่มสาระ -</option>
                  {SUBJECT_GROUPS.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700">ตำแหน่ง/วิทยฐานะ</label>
                <input
                  type="text"
                  value={editingUser.positionTitle || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, positionTitle: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Change Modal */}
      {changingRoleUser && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <UserCog className="w-5 h-5 text-purple-600" />
              เปลี่ยนบทบาทผู้ใช้งาน (Role)
            </h3>

            <p className="text-xs text-gray-600">
              กำลังเปลี่ยนบทบาทสำหรับ: <strong>{changingRoleUser.displayName}</strong>
            </p>

            <div className="space-y-2 text-xs">
              {[
                { role: 'teacher' as UserRole, label: 'ครูผู้สอน', desc: 'สามารถสร้างและส่งเอกสารวิชาการ ติดตามสถานะ' },
                { role: 'department_head' as UserRole, label: 'หัวหน้ากลุ่มสาระ', desc: 'สามารถตรวจและอนุมัติเอกสารในกลุ่มสาระของตน' },
                { role: 'deputy_director' as UserRole, label: 'รองผู้อำนวยการ', desc: 'สามารถตรวจอนุมัติขั้นสุดท้าย และดูรายงานภาพรวม' },
                { role: 'admin' as UserRole, label: 'ผู้ดูแลระบบ (Admin)', desc: 'สิทธิ์สูงสุด จัดการผู้ใช้งานและตั้งค่าระบบทั้งหมด' },
              ].map(item => (
                <label
                  key={item.role}
                  className={`p-3 rounded-lg border flex items-start gap-3 cursor-pointer transition-colors ${
                    newRoleSelection === item.role
                      ? 'border-red-600 bg-red-50/60 shadow-xs'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    checked={newRoleSelection === item.role}
                    onChange={() => setNewRoleSelection(item.role)}
                    className="mt-0.5 text-red-700 focus:ring-red-500"
                  />
                  <div>
                    <span className="font-bold text-gray-900 block">{item.label}</span>
                    <span className="text-[11px] text-gray-500">{item.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setChangingRoleUser(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleConfirmRoleChange}
                className="px-5 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg font-bold shadow-md cursor-pointer"
              >
                ยืนยันเปลี่ยนบทบาท
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Status Modal */}
      {confirmStatusModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              {confirmStatusModal.targetStatus === 'active' ? (
                <Unlock className="w-5 h-5 text-emerald-600" />
              ) : (
                <Lock className="w-5 h-5 text-rose-600" />
              )}
              {confirmStatusModal.targetStatus === 'active' ? 'เปิดใช้งานบัญชี' : 'ระงับการใช้งานบัญชี'}
            </h3>

            <p className="text-xs text-gray-600 leading-relaxed">
              ท่านต้องการ{confirmStatusModal.targetStatus === 'active' ? 'เปิดใช้งาน' : 'ระงับการใช้งาน'}บัญชีของ{' '}
              <strong>"{confirmStatusModal.user.displayName}"</strong> ใช่หรือไม่?
            </p>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setConfirmStatusModal(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleConfirmStatusChange}
                className={`px-5 py-2 text-white rounded-lg font-bold shadow-md cursor-pointer ${
                  confirmStatusModal.targetStatus === 'active'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-700 hover:bg-red-800'
                }`}
              >
                ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Profile Modal */}
      {confirmResetModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-gray-200">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-600" />
              รีเซ็ตสถานะโปรไฟล์
            </h3>

            <p className="text-xs text-gray-600 leading-relaxed">
              การรีเซ็ตจะทำให้ผู้ใช้ <strong>"{confirmResetModal.displayName}"</strong> กลับสู่หน้าจอ "ลงทะเบียนครั้งแรก (โหมด A)" เพื่อกรอกข้อมูลใหม่
            </p>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setConfirmResetModal(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleConfirmResetProfile}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shadow-md cursor-pointer"
              >
                รีเซ็ตสถานะ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 space-y-5 border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-red-700" />
                เพิ่มผู้ใช้งานใหม่เข้าสู่ระบบ
              </h3>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewUser} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-700">อีเมล Google Workspace *</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="เช่น firstname.l@tupp.ac.th"
                  className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm font-mono focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-700">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  required
                  value={newUserForm.displayName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, displayName: e.target.value })}
                  placeholder="เช่น นายมานพ มีชัย"
                  className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">กลุ่มสาระการเรียนรู้</label>
                  <select
                    value={newUserForm.subjectGroup}
                    onChange={(e) => setNewUserForm({ ...newUserForm, subjectGroup: e.target.value as SubjectGroupId })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm focus:outline-none"
                  >
                    <option value="">- เลือกกลุ่มสาระ -</option>
                    {SUBJECT_GROUPS.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-700">บทบาทเริ่มต้น</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 focus:border-red-600 rounded-lg text-gray-800 text-sm focus:outline-none"
                  >
                    <option value="teacher">ครูผู้สอน</option>
                    <option value="department_head">หัวหน้ากลุ่มสาระ</option>
                    <option value="deputy_director">รองผู้อำนวยการ</option>
                    <option value="admin">ผู้ดูแลระบบ</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-700 hover:bg-red-800 text-white rounded-lg font-bold shadow-md cursor-pointer"
                >
                  เพิ่มผู้ใช้งาน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit Logs Drawer */}
      {showAuditLogsDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-end animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <History className="w-5 h-5 text-red-700" />
                  บันทึกประวัติการเปลี่ยนแปลง (Audit Logs)
                </h3>
                <button
                  onClick={() => setShowAuditLogsDrawer(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="divide-y divide-gray-100 space-y-3 text-xs">
                {auditLogs.map((log) => (
                  <div key={log.id} className="pt-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-800">{log.action}</span>
                      <span className="text-[10px] text-gray-400">{formatThaiDateTime(log.timestamp)}</span>
                    </div>
                    <p className="text-gray-600">{log.details}</p>
                    <p className="text-[10px] text-gray-400">ผู้ดำเนินการ: {log.performedByName}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 text-right">
              <button
                onClick={() => setShowAuditLogsDrawer(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer"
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
