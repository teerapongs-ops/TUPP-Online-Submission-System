import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SchoolLogo } from '../layout/SchoolLogo';
import { 
  AlertCircle, 
  ArrowRight, 
  CheckCircle2, 
  HelpCircle, 
  Lock, 
  Mail, 
  Phone, 
  RefreshCw, 
  Shield, 
  Sparkles, 
  UserCheck, 
  X, 
  ExternalLink,
  MessageCircle
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { loginWithGoogle, allowedDomain, users } = useApp();

  // Login UI states
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [customEmail, setCustomEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'domain' | 'suspended' | null>(null);

  // Suggested accounts for easy preview testing
  const demoAccounts = [
    {
      name: 'นายธีรพงศ์ สอนสุข',
      email: 'teerapong.s@tupp.ac.th',
      role: 'ผู้ดูแลระบบ (Admin)',
      badge: 'Admin',
      badgeColor: 'bg-red-100 text-red-800',
    },
    {
      name: 'นายสมชาย ใจดี',
      email: 'somchai.j@tupp.ac.th',
      role: 'หัวหน้ากลุ่มสาระฯ วิทยาศาสตร์',
      badge: 'Head',
      badgeColor: 'bg-blue-100 text-blue-800',
    },
    {
      name: 'นายปรีชา ขยันยิ่ง',
      email: 'preecha.k@tupp.ac.th',
      role: 'ครูผู้สอน (ส่งงานแล้ว)',
      badge: 'Teacher',
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      name: 'นางสาวพิมพ์ใจ รักเรียน (บัญชีใหม่)',
      email: 'pimjai.r@tupp.ac.th',
      role: 'ครูใหม่ (ทดสอบโหมด A ลงทะเบียนแรกเข้า)',
      badge: 'New User',
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      name: 'นายอนุชิต เสี่ยงภัย (บัญชีถูกระงับ)',
      email: 'anuchit.s@tupp.ac.th',
      role: 'ถูกระงับการใช้งานโดยผู้ดูแล',
      badge: 'Suspended',
      badgeColor: 'bg-gray-200 text-gray-700',
    },
    {
      name: 'นายสมศักดิ์ นอกองค์กร (@gmail.com)',
      email: 'somsak.personal@gmail.com',
      role: 'อีเมลส่วนตัว (ทดสอบ Step 2 เช็คโดเมน)',
      badge: 'Non-School',
      badgeColor: 'bg-rose-100 text-rose-800',
    },
  ];

  const handleStartOAuth = () => {
    setErrorMessage(null);
    setErrorType(null);
    setIsPopupOpen(true);
  };

  const handleSelectAccount = async (email: string, displayName?: string) => {
    setIsPopupOpen(false);
    setIsLoading(true);
    setErrorMessage(null);
    setErrorType(null);

    // Simulate realistic Google OAuth roundtrip latency (600ms)
    setTimeout(async () => {
      const result = await loginWithGoogle(email, displayName);
      setIsLoading(false);

      if (!result.success) {
        setErrorMessage(result.error || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
        if (result.error?.includes('โดเมน') || result.error?.includes('Google Workspace')) {
          setErrorType('domain');
        } else if (result.error?.includes('ระงับการใช้งาน')) {
          setErrorType('suspended');
        }
      }
    }, 650);
  };

  const handleCustomEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim()) return;
    handleSelectAccount(customEmail.trim());
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6 text-gray-800 relative">
      {/* Background Subtle Geometry Accents */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-100 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-pink-100 rounded-full blur-3xl"></div>
      </div>

      {/* Main Login Card (Max width ~450px) */}
      <div className="w-full max-w-[450px] bg-white rounded-3xl border border-gray-200 shadow-xl p-7 sm:p-8 relative z-10 space-y-6">
        {/* Top Header: Logo + System Title + School Name */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-20 h-20 rounded-full bg-red-50 border-2 border-red-200 p-2 flex items-center justify-center shadow-xs overflow-hidden">
            <SchoolLogo size="lg" showText={false} className="w-full h-full object-contain" />
          </div>

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              ระบบส่งงานวิชาการ
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ (ต.อ.พ.ภ.)
            </p>
          </div>
        </div>

        {/* Step 2 Error State: Domain mismatch or Account suspended */}
        {errorMessage && (
          <div 
            id="login-error-card"
            className="p-4 sm:p-5 bg-red-50 border-2 border-red-300 rounded-2xl text-left space-y-3 animate-in fade-in slide-in-from-top-2 duration-300"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-600 text-white rounded-xl flex-shrink-0 mt-0.5 shadow-xs">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1 flex-1">
                <h3 className="text-sm font-bold text-red-900">
                  {errorType === 'domain' ? 'โดเมนอีเมลไม่ถูกต้อง' : 'ไม่สามารถเข้าสู่ระบบได้'}
                </h3>
                <p className="text-xs text-red-800 leading-relaxed font-medium">
                  {errorMessage}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-red-200/80 flex items-center justify-between">
              <span className="text-[11px] text-red-600">
                {errorType === 'domain' ? `ต้องการ @${allowedDomain}` : 'ติดต่อฝ่ายสารสนเทศ'}
              </span>
              <button
                type="button"
                onClick={handleStartOAuth}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                ลองอีกครั้ง
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Login with Google Workspace Button */}
        <div className="space-y-3 text-center">
          <button
            type="button"
            id="google-login-button"
            onClick={handleStartOAuth}
            disabled={isLoading}
            className={`w-full py-3.5 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-sm shadow-xs flex items-center justify-center gap-3 transition-all active:scale-[0.99] hover:shadow-md ${
              isLoading ? 'opacity-80 cursor-wait' : ''
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                <span className="text-gray-700 font-medium">กำลังตรวจสอบบัญชี...</span>
              </>
            ) : (
              <>
                {/* Official Google G Logo SVG */}
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>เข้าสู่ระบบด้วย Google Workspace</span>
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
            <Lock className="w-3.5 h-3.5 text-gray-400" />
            รองรับเฉพาะอีเมลโรงเรียน <strong className="text-gray-700 font-semibold">@{allowedDomain}</strong> เท่านั้น
          </p>
        </div>

        {/* Quick Demo Switcher / Guidance Box */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs space-y-2.5">
          <div className="flex items-center justify-between text-slate-700 font-semibold">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              ทดสอบบัญชีสาธิต (Quick Test Accounts)
            </span>
            <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              คลิกเพื่อล็อกอิน
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {demoAccounts.slice(0, 3).map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => handleSelectAccount(acc.email, acc.name)}
                className="w-full text-left px-3 py-2 bg-white hover:bg-blue-50/60 border border-slate-200 rounded-xl transition-all flex items-center justify-between group"
              >
                <div className="truncate pr-2">
                  <div className="font-semibold text-slate-800 text-[11px] group-hover:text-blue-700">{acc.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{acc.email}</div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-medium whitespace-nowrap ${acc.badgeColor}`}>
                  {acc.badge}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleStartOAuth}
            className="w-full py-1.5 text-center text-blue-600 hover:text-blue-800 font-medium text-[11px] hover:underline"
          >
            ดูบัญชีทั้งหมด / ทดสอบบัญชีใหม่ & นอกโดเมน →
          </button>
        </div>

        {/* Card Footer: Help Contact */}
        <div className="pt-2 border-t border-gray-100 text-center">
          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            className="text-xs text-gray-500 hover:text-red-700 transition-colors inline-flex items-center gap-1 font-medium hover:underline"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            พบปัญหาการเข้าใช้งาน? ติดต่อฝ่ายวิชาการ
          </button>
        </div>
      </div>

      {/* Security & Version info */}
      <div className="mt-6 text-center text-xs text-gray-400 space-y-1">
        <p>ระบบส่งงานวิชาการออนไลน์ • โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ</p>
        <p className="text-[11px]">เซสชันหมดอายุอัตโนมัติ 8 ชั่วโมงเพื่อความปลอดภัยตามมาตรฐาน PDPA</p>
      </div>

      {/* Google OAuth Popup Simulator Modal */}
      {isPopupOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden space-y-0">
            {/* Google Pop Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span className="font-semibold text-gray-800 text-sm">ลงชื่อเข้าใช้ด้วย Google</span>
              </div>
              <button
                onClick={() => setIsPopupOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Account Chooser Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="text-center space-y-1 pb-2">
                <h2 className="text-lg font-bold text-gray-900">เลือกบัญชี Google</h2>
                <p className="text-xs text-gray-500">เพื่อดำเนินการต่อไปยัง ระบบส่งงานวิชาการ โรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ</p>
              </div>

              {/* Account List */}
              <div className="space-y-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => handleSelectAccount(account.email, account.name)}
                    className="w-full p-3.5 bg-gray-50 hover:bg-blue-50/70 border border-gray-200 rounded-2xl text-left transition-all flex items-center justify-between group hover:border-blue-300"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        {account.name.substring(0, 1)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-800 group-hover:text-blue-700">
                          {account.name}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">
                          {account.email}
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${account.badgeColor}`}>
                      {account.badge}
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom Email Input */}
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <label className="text-xs font-semibold text-gray-700 block">
                  หรือระบุอีเมลอื่นเพื่อทดสอบ:
                </label>
                <form onSubmit={handleCustomEmailSubmit} className="flex gap-2">
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="เช่น teacher@tupp.ac.th หรือ someone@gmail.com"
                    className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs"
                  >
                    <span>เลือก</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 text-center text-[11px] text-gray-400">
              ระบบตรวจสอบความปลอดภัย Single Sign-On (SSO) สำหรับสถานศึกษา
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-red-700" />
                <h3 className="font-bold text-gray-900 text-base">ติดต่อฝ่ายบริหารวิชาการ</h3>
              </div>
              <button
                onClick={() => setIsHelpOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-gray-600">
              <p>หากพบปัญหาไม่สามารถเข้าสู่ระบบ หรือบัญชีถูกระงับ กรุณาติดต่อ:</p>

              <div className="space-y-2 bg-gray-50 p-4 rounded-2xl border border-gray-200">
                <div className="flex items-center gap-2.5 text-gray-800 font-medium">
                  <Phone className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span>โทรศัพท์: 02-123-4567 ต่อ 104 (กลุ่มบริหารวิชาการ)</span>
                </div>
                <div className="flex items-center gap-2.5 text-gray-800 font-medium">
                  <MessageCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>LINE Official: @tupp-academic</span>
                </div>
                <div className="flex items-center gap-2.5 text-gray-800 font-medium">
                  <Mail className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>อีเมล: academic@tupp.ac.th</span>
                </div>
              </div>

              <div className="text-[11px] text-gray-500 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                <strong>เวลาทำการ:</strong> วันจันทร์ - วันศุกร์ เวลา 08.00 - 16.30 น. (เว้นวันหยุดราชการ)
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-xs font-semibold hover:bg-gray-800 transition-colors"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
