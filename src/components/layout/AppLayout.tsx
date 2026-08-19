import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  UserCircle, 
  Send, 
  History, 
  Clock, 
  CheckSquare, 
  Users, 
  Settings, 
  Menu, 
  X, 
  ChevronDown, 
  AlertCircle, 
  LogOut, 
  Sparkles, 
  Building2, 
  GraduationCap,
  Printer,
  Layers,
  Hash
} from 'lucide-react';
import { getRoleBadge, getRoleLabel, MOCK_USERS } from '../../data/initialData';
import { SchoolLogo } from './SchoolLogo';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { 
    currentUser, 
    activeTab, 
    setActiveTab, 
    switchSimulatedUser, 
    submissions,
    logout
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [roleSwitchModalOpen, setRoleSwitchModalOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
      const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      const dayName = thaiDays[d.getDay()];
      const day = d.getDate();
      const month = thaiMonths[d.getMonth()];
      const year = d.getFullYear() + 543;
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      setCurrentDateTime(`${dayName}ที่ ${day} ${month} ${year} | ${hours}:${minutes} น.`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const isTeacher = currentUser.role === 'teacher';
  const isHead = currentUser.role === 'department_head';
  const isDeputy = currentUser.role === 'deputy_director';
  const isAdmin = currentUser.role === 'admin';

  // Count pending approvals for current role
  const pendingCount = submissions.filter(sub => {
    if (isHead) return sub.status === 'pending_head' && sub.subjectGroup === currentUser.subjectGroup;
    if (isDeputy) return sub.status === 'pending_deputy';
    if (isAdmin) return sub.status.startsWith('pending');
    return false;
  }).length;

  const roleBadge = getRoleBadge(currentUser.role);

  const navItems = [
    {
      id: 'overview',
      label: 'ภาพรวมระบบ',
      icon: LayoutDashboard,
      roles: ['teacher', 'department_head', 'deputy_director', 'admin'],
    },
    {
      id: 'profile',
      label: 'โปรไฟล์ส่วนตัว',
      icon: UserCircle,
      roles: ['teacher', 'department_head', 'deputy_director', 'admin'],
      alert: !currentUser.profileCompleted,
    },
    {
      id: 'submit',
      label: 'ส่งงานวิชาการ',
      icon: Send,
      roles: ['teacher', 'department_head', 'deputy_director', 'admin'],
    },
    {
      id: 'history',
      label: 'ประวัติการส่งงาน',
      icon: History,
      roles: ['teacher', 'department_head', 'deputy_director', 'admin'],
    },
    {
      id: 'print',
      label: 'พิมพ์เอกสารราชการ',
      icon: Printer,
      roles: ['teacher', 'department_head', 'deputy_director', 'admin'],
    },
  ];

  const adminNavItems = [
    {
      id: 'approvals',
      label: 'รายการรออนุมัติ',
      icon: Clock,
      roles: ['department_head', 'deputy_director', 'admin'],
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      id: 'checklist',
      label: 'Checklist การส่งงาน',
      icon: CheckSquare,
      roles: ['department_head', 'deputy_director', 'admin'],
    },
    {
      id: 'doc-types',
      label: 'จัดการประเภทงาน & เวลา',
      icon: Layers,
      roles: ['department_head', 'deputy_director', 'admin'],
    },
    {
      id: 'doc-numbers',
      label: 'ตั้งค่าเลขที่เอกสาร',
      icon: Hash,
      roles: ['department_head', 'deputy_director', 'admin'],
    },
    {
      id: 'users',
      label: 'จัดการผู้ใช้งาน',
      icon: Users,
      roles: ['admin'],
    },
    {
      id: 'settings',
      label: 'ตั้งค่าระบบ',
      icon: Settings,
      roles: ['admin', 'deputy_director'],
    },
  ];

  // Header Title mapping
  const getHeaderMeta = () => {
    switch (activeTab) {
      case 'overview':
        return {
          title: 'ภาพรวมระบบวิชาการ',
          subtitle: 'ติดตามสถานะการส่งงานและสถิติภาพรวมประจำภาคเรียนที่ 1/2569',
        };
      case 'profile':
        return {
          title: currentUser.profileCompleted ? 'โปรไฟล์ส่วนตัว' : 'ลงทะเบียนและตั้งค่าโปรไฟล์',
          subtitle: 'จัดการข้อมูลส่วนบุคคล ลายเซ็นอิเล็กทรอนิกส์ และกลุ่มสาระการเรียนรู้',
        };
      case 'submit':
        return {
          title: 'ส่งงานวิชาการออนไลน์',
          subtitle: 'แบบฟอร์มนำส่งแผนการจัดการเรียนรู้และเอกสารวิชาการประจำภาคเรียน',
        };
      case 'history':
        return {
          title: isTeacher ? 'ประวัติการส่งงานวิชาการ' : 'ประวัติการส่งงานทั้งหมด',
          subtitle: 'ตรวจสอบสถานะการพิจารณา ข้อเสนอแนะ และพิมพ์ใบบันทึกข้อความ',
        };
      case 'print':
        return {
          title: 'พิมพ์เอกสารราชการ (Document Generator)',
          subtitle: 'สร้างใบบันทึกข้อความขออนุญาตใช้แผนการจัดการเรียนรู้ตามระเบียบงานสารบรรณ',
        };
      case 'doc-types':
        return {
          title: 'จัดการประเภทงานวิชาการและกำหนดเวลาส่ง',
          subtitle: 'กำหนดขั้นตอนอนุมัติ ช่วงเวลาเปิด-ปิดรับงาน และเงื่อนไขการส่งย้อนหลัง',
        };
      case 'doc-numbers':
        return {
          title: 'ตั้งค่าเลขที่เอกสารสารบรรณ',
          subtitle: 'กำหนดรูปแบบเลขวิ่งอัตโนมัติ รอบการรีเซ็ตเลข และตรวจสอบประวัติเลขที่',
        };
      case 'approvals':
        return {
          title: 'รายการรอตรวจและอนุมัติ',
          subtitle: 'ตรวจสอบเนื้อหาเอกสารและลงนามอนุมัติตามสายงานบังคับบัญชา',
        };
      case 'checklist':
        return {
          title: 'Checklist การส่งงานวิชาการ',
          subtitle: 'ตารางกำกับติดตามการส่งเอกสารของครูรายบุคคลทั้ง 8 กลุ่มสาระ',
        };
      case 'users':
        return {
          title: 'จัดการผู้ใช้งาน',
          subtitle: 'จัดการบัญชี สิทธิ์ และข้อมูลบุคลากรในระบบส่งงานวิชาการ',
        };
      case 'settings':
        return {
          title: 'ตั้งค่าระบบ',
          subtitle: 'กำหนดปีการศึกษา ภาคเรียน และช่วงเวลากำหนดส่งเอกสาร',
        };
      default:
        return {
          title: 'ระบบส่งงานวิชาการออนไลน์',
          subtitle: 'โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ',
        };
    }
  };

  const headerMeta = getHeaderMeta();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans antialiased text-gray-900 selection:bg-red-100 selection:text-red-900">
      {/* Top Warning Banner for First-Time Setup */}
      {!currentUser.profileCompleted && (
        <div className="bg-orange-500 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-xs z-30">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <AlertCircle className="w-4 h-4 text-white flex-shrink-0 animate-bounce" />
            <span>
              <strong>ลงทะเบียนครั้งแรก:</strong> กรุณาระบุข้อมูลส่วนตัว คำนำหน้า ตำแหน่ง กลุ่มสาระ และลายเซ็นให้ครบถ้วนเพื่อเปิดใช้งานเต็มรูปแบบ
            </span>
            <button
              onClick={() => setActiveTab('profile')}
              className="ml-auto px-3 py-1 bg-white text-orange-900 rounded-lg hover:bg-orange-50 font-bold text-[11px] flex-shrink-0 transition-colors shadow-xs"
            >
              กรอกโปรไฟล์ทันที →
            </button>
          </div>
        </div>
      )}

      {/* Main Framework Container */}
      <div className="flex-1 flex flex-row overflow-hidden min-h-[calc(100vh-2.5rem)]">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex lg:flex-col w-64 bg-red-800 text-white flex-shrink-0 shadow-lg border-r border-red-700">
          {/* Brand Box with School Logo */}
          <div className="p-4 border-b border-red-700/80 bg-red-850/40">
            <SchoolLogo size="md" light={true} showText={true} />
          </div>

          {/* Navigation Links */}
          <nav className="mt-4 flex-1 px-4 space-y-1 overflow-y-auto">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-red-200/70">
              เมนูหลัก
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-red-900 text-white font-semibold shadow-inner'
                      : 'opacity-70 hover:opacity-100 hover:bg-red-700 text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>

                  {item.alert && (
                    <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
                  )}
                </button>
              );
            })}

            {/* Management Section (Only if applicable) */}
            {(isHead || isDeputy || isAdmin) && (
              <div className="pt-4 space-y-1">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-red-200/70">
                  สำหรับผู้บริหาร/หัวหน้า
                </div>
                {adminNavItems
                  .filter((item) => item.roles.includes(currentUser.role))
                  .map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-red-900 text-white font-semibold shadow-inner'
                            : 'opacity-70 hover:opacity-100 hover:bg-red-700 text-white'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>

                        {item.badge !== undefined && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-red-800">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            )}
          </nav>

          {/* Role Switch Simulator Widget in Sidebar */}
          <div className="px-4 py-3 bg-red-900/60 border-t border-red-700/60">
            <button
              onClick={() => setRoleSwitchModalOpen(true)}
              className="w-full py-2 px-3 bg-white/10 hover:bg-white/20 border border-white/15 rounded-lg text-white text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>จำลองสลับบทบาท</span>
              </div>
              <span className="text-[10px] text-red-200 underline">เปลี่ยน</span>
            </button>
          </div>

          {/* User Profile Card at Sidebar Bottom */}
          <div className="p-4 border-t border-red-700 flex items-center justify-between bg-red-850">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-red-400/90 text-white flex items-center justify-center font-bold text-sm shadow-xs flex-shrink-0">
                {currentUser.displayName.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate leading-tight">
                  {currentUser.displayName}
                </p>
                <p className="text-[10px] opacity-70 text-red-100 truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                switchSimulatedUser(MOCK_USERS[4]);
                setActiveTab('profile');
              }}
              title="จำลองล็อกอินเป็นผู้ใช้ใหม่ (First-time)"
              className="p-1.5 hover:bg-red-700 text-red-200 hover:text-white rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Geometric Balance Top Header */}
          <header className="h-16 bg-white border-b border-gray-200 px-6 sm:px-8 flex items-center justify-between flex-shrink-0 sticky top-0 z-20 shadow-xs">
            {/* Left: Dynamic Page Title & Subtitle */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-800 leading-tight">
                  {headerMeta.title}
                </h1>
                <p className="text-xs text-gray-500 hidden sm:block">
                  {headerMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Right: Date, Term Badge & Role Pill */}
            <div className="flex items-center space-x-4">
              <div className="hidden md:block text-xs text-right">
                <p className="text-gray-400">{currentDateTime.split('|')[0] || 'พุธที่ 18 ส.ค. 2569'}</p>
                <p className="text-gray-800 font-semibold">{currentDateTime.split('|')[1] || '20:45 น.'}</p>
              </div>

              <div className="h-7 w-px bg-gray-200 hidden md:block"></div>

              {/* Role Indicator Dropdown Button */}
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2.5 p-1.5 sm:px-3 sm:py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-red-800 text-white flex items-center justify-center font-bold text-xs">
                    {currentUser.displayName.charAt(0)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-gray-800 leading-none">
                      {currentUser.displayName}
                    </p>
                    <span className="text-[10px] text-gray-500 font-medium">
                      {getRoleLabel(currentUser.role)}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-30 text-xs">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-bold text-gray-900">{currentUser.displayName}</p>
                      <p className="text-[11px] text-gray-500 font-mono">{currentUser.email}</p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab('profile');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-2 text-gray-700"
                    >
                      <UserCircle className="w-4 h-4 text-red-700" />
                      แก้ไขโปรไฟล์ส่วนตัว
                    </button>

                    <button
                      onClick={() => {
                        setRoleSwitchModalOpen(true);
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center gap-2 text-gray-700"
                    >
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      จำลองบทบาทผู้ใช้
                    </button>

                    <div className="border-t border-gray-100 my-1"></div>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-rose-50 flex items-center gap-2 text-rose-700 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      ออกจากระบบ (Google Sign Out)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-red-800 text-white p-4 space-y-4 border-b border-red-700">
              <div className="pb-3 border-b border-red-700/80">
                <SchoolLogo size="sm" light={true} showText={true} />
              </div>
              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-red-900 text-white font-bold' : 'opacity-80 hover:bg-red-700 text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {(isHead || isDeputy || isAdmin) && (
                <div className="space-y-1 pt-2 border-t border-red-700">
                  <div className="text-[10px] text-red-200 font-bold px-3 uppercase">สำหรับผู้บริหาร/หัวหน้า</div>
                  {adminNavItems
                    .filter((item) => item.roles.includes(currentUser.role))
                    .map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium ${
                            isActive ? 'bg-red-900 text-white font-bold' : 'opacity-80 hover:bg-red-700 text-white'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge !== undefined && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-white text-red-800 font-bold">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* Main Body View */}
          <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
            {children}
          </main>
        </div>
      </div>

      {/* MODAL: Switch Simulated Role */}
      {roleSwitchModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-gray-900 text-base">
                  สลับบทบาทผู้ใช้จำลอง (Role Simulator)
                </h3>
              </div>
              <button
                onClick={() => setRoleSwitchModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600">
              เลือกบทบาทที่ต้องการทดสอบเพื่อดูสิทธิ์การเข้าถึงหน้า และแบบฟอร์มตามเงื่อนไข:
            </p>

            <div className="space-y-2">
              {MOCK_USERS.map((user) => {
                const isSelected = currentUser.uid === user.uid;
                const badge = getRoleBadge(user.role);

                return (
                  <button
                    key={user.uid}
                    onClick={() => {
                      switchSimulatedUser(user);
                      setRoleSwitchModalOpen(false);
                    }}
                    className={`w-full p-3 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-red-600 bg-red-50/50 shadow-xs ring-1 ring-red-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-900 text-xs">{user.displayName}</span>
                        {!user.profileCompleted && (
                          <span className="text-[10px] bg-orange-100 text-orange-900 font-bold px-1.5 rounded">
                            โหมด A (ผู้ใช้ใหม่)
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 font-mono">{user.email}</p>
                    </div>

                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badge.bg} ${badge.color}`}>
                      {badge.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => setRoleSwitchModalOpen(false)}
                className="text-xs text-gray-500 hover:underline cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
