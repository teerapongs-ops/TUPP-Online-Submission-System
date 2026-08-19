import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserProfile, 
  Submission, 
  AuditLog, 
  ActiveTab, 
  UserRole, 
  AccountStatus, 
  SubjectGroupId, 
  DocumentTypeItem, 
  DocumentNumberFormat, 
  PrintedDocumentRecord 
} from '../types';
import { 
  INITIAL_USERS, 
  INITIAL_SUBMISSIONS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_DOCUMENT_TYPES, 
  INITIAL_NUMBER_FORMATS, 
  INITIAL_PRINTED_DOCUMENTS, 
  getRoleLabel,
  formatDocumentNumberPattern,
  getThaiDateString
} from '../data/initialData';

interface ToastInfo {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AppContextType {
  currentUser: UserProfile;
  users: UserProfile[];
  submissions: Submission[];
  auditLogs: AuditLog[];
  documentTypes: DocumentTypeItem[];
  documentNumberFormats: DocumentNumberFormat[];
  printedDocuments: PrintedDocumentRecord[];
  selectedSubmissionForPrint: string | null;
  activeTab: ActiveTab;
  toasts: ToastInfo[];
  isAuthenticated: boolean;
  allowedDomain: string;
  sessionToken: string | null;
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedSubmissionForPrint: (id: string | null) => void;
  setCurrentUserByUid: (uid: string) => void;
  switchSimulatedUser: (user: UserProfile) => void;
  loginWithGoogle: (email: string, displayName?: string) => Promise<{ success: boolean; error?: string; isFirstTime?: boolean; user?: UserProfile }>;
  logout: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  
  // User Management actions
  updateUserProfile: (uid: string, data: Partial<UserProfile>, actor?: UserProfile) => boolean;
  changeUserRole: (uid: string, newRole: UserRole, actor?: UserProfile) => boolean;
  toggleUserAccountStatus: (uid: string, newStatus: AccountStatus, actor?: UserProfile) => boolean;
  resetUserProfileStatus: (uid: string, actor?: UserProfile) => boolean;
  deleteUser: (uid: string, actor?: UserProfile) => boolean;
  addUser: (userData: Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt' | 'lastLoginAt'>) => UserProfile;
  
  // Submissions actions
  createSubmission: (data: Omit<Submission, 'id' | 'submittedAt' | 'currentStep' | 'totalSteps' | 'status' | 'approverHistory' | 'memoNumber'>) => Submission;
  approveSubmission: (submissionId: string, comment?: string, approver?: UserProfile) => void;
  rejectSubmission: (submissionId: string, feedback: string, approver?: UserProfile) => void;
  
  // Document Types actions (2.6)
  addDocumentType: (typeData: Omit<DocumentTypeItem, 'id' | 'sortOrder' | 'submittedCount' | 'createdAt' | 'updatedAt'>) => DocumentTypeItem;
  updateDocumentType: (id: string, updates: Partial<DocumentTypeItem>) => boolean;
  deleteDocumentType: (id: string) => boolean;
  toggleDocumentTypeActive: (id: string) => boolean;
  reorderDocumentTypes: (newOrder: DocumentTypeItem[]) => void;

  // Document Number Format actions (2.7)
  updateDocumentNumberFormat: (formatId: string, updates: Partial<DocumentNumberFormat>) => boolean;
  resetRunningNumber: (formatId: string, customInitial?: number, reason?: string) => boolean;
  getNextDocumentNumber: (templateType: string, subjectGroup?: SubjectGroupId) => { formattedNumber: string; runningNumber: number; format: DocumentNumberFormat };
  
  // Printed Documents actions (2.5 & 2.7)
  savePrintedDocument: (docData: Omit<PrintedDocumentRecord, 'id' | 'createdAt'>) => PrintedDocumentRecord;
  updatePrintedDocumentNumber: (docId: string, newNumber: string, reason: string) => boolean;

  // System reset
  resetAllDataToDefault: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_USERS_KEY = 'tupp_academic_users_v1';
const STORAGE_SUBS_KEY = 'tupp_academic_submissions_v1';
const STORAGE_LOGS_KEY = 'tupp_academic_logs_v1';
const STORAGE_CURRENT_USER_KEY = 'tupp_academic_curr_user_v1';
const STORAGE_AUTH_KEY = 'tupp_academic_auth_v1';
const STORAGE_SESSION_KEY = 'tupp_academic_session_v1';
const STORAGE_DOC_TYPES_KEY = 'tupp_academic_doc_types_v1';
const STORAGE_NUM_FORMATS_KEY = 'tupp_academic_num_formats_v1';
const STORAGE_PRINTED_DOCS_KEY = 'tupp_academic_printed_docs_v1';


export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const allowedDomain = 'tupp.ac.th';

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUTH_KEY);
      if (saved !== null) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading auth status:', e);
    }
    return true; // Default logged in for smooth preview, with ability to log out and view login screen
  });

  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [users, setUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading users:', e);
    }
    return INITIAL_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
      if (saved && INITIAL_USERS.some(u => u.uid === saved)) return saved;
    } catch (e) {
      console.error('Error loading current user id:', e);
    }
    return 'USR-001'; // Default to admin Teerapong
  });

  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SUBS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading submissions:', e);
    }
    return INITIAL_SUBMISSIONS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading audit logs:', e);
    }
    return INITIAL_AUDIT_LOGS;
  });

  const [documentTypes, setDocumentTypes] = useState<DocumentTypeItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DOC_TYPES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading document types:', e);
    }
    return INITIAL_DOCUMENT_TYPES;
  });

  const [documentNumberFormats, setDocumentNumberFormats] = useState<DocumentNumberFormat[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NUM_FORMATS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading document number formats:', e);
    }
    return INITIAL_NUMBER_FORMATS;
  });

  const [printedDocuments, setPrintedDocuments] = useState<PrintedDocumentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PRINTED_DOCS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading printed documents:', e);
    }
    return INITIAL_PRINTED_DOCUMENTS;
  });

  const [selectedSubmissionForPrint, setSelectedSubmissionForPrint] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SUBS_KEY, JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_DOC_TYPES_KEY, JSON.stringify(documentTypes));
  }, [documentTypes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_NUM_FORMATS_KEY, JSON.stringify(documentNumberFormats));
  }, [documentNumberFormats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_PRINTED_DOCS_KEY, JSON.stringify(printedDocuments));
  }, [printedDocuments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CURRENT_USER_KEY, currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    if (sessionToken) {
      localStorage.setItem(STORAGE_SESSION_KEY, sessionToken);
    } else {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    }
  }, [sessionToken]);

  const currentUser = users.find(u => u.uid === currentUserId) || users[0] || INITIAL_USERS[0];

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const switchSimulatedUser = (user: UserProfile) => {
    setCurrentUserId(user.uid);
    setIsAuthenticated(true);
    showToast(`สลับบัญชีผู้ใช้เป็น: ${user.displayName} (${getRoleLabel(user.role)})`, 'info');
    if (!user.profileCompleted) {
      setActiveTab('profile');
    }
  };

  const setCurrentUserByUid = (uid: string) => {
    const target = users.find(u => u.uid === uid);
    if (target) {
      setCurrentUserId(uid);
      setIsAuthenticated(true);
      showToast(`สลับบัญชีเป็น: ${target.displayName} (${getRoleLabel(target.role)})`, 'info');
      // If user profile is not completed, navigate to profile
      if (!target.profileCompleted) {
        setActiveTab('profile');
      }
    }
  };

  const loginWithGoogle = async (
    email: string,
    displayName?: string
  ): Promise<{ success: boolean; error?: string; isFirstTime?: boolean; user?: UserProfile }> => {
    const cleanEmail = email.trim().toLowerCase();
    const domainPart = cleanEmail.split('@')[1];

    // Step 2 Domain Verification
    if (domainPart !== allowedDomain.toLowerCase()) {
      // Record log in audit logs
      const failLog: AuditLog = {
        id: 'LOG-FAIL-' + Date.now(),
        actorEmail: cleanEmail,
        actorRole: 'บุคคลภายนอก',
        targetUid: '-',
        targetName: displayName || cleanEmail,
        action: 'พยายามเข้าสู่ระบบด้วยอีเมลนอกโดเมน',
        oldValue: '-',
        newValue: `โดเมนไม่ถูกต้อง: @${domainPart || 'unknown'} (ต้องการ @${allowedDomain})`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      };
      setAuditLogs(prev => [failLog, ...prev]);

      return {
        success: false,
        error: `ไม่สามารถเข้าสู่ระบบได้ กรุณาใช้อีเมล Google Workspace ของโรงเรียนเท่านั้น (@${allowedDomain})`,
      };
    }

    // Domain is valid -> check existing user
    let matchedUser = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (matchedUser) {
      // Check if user is suspended
      if (matchedUser.accountStatus === 'inactive') {
        return {
          success: false,
          error: 'บัญชีของท่านถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ',
        };
      }

      // Generate session token (e.g. 8 hours)
      const token = 'JWT_' + Math.random().toString(36).substring(2) + '_' + Date.now();
      setSessionToken(token);
      setIsAuthenticated(true);
      setCurrentUserId(matchedUser.uid);

      // Update last login
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      updateUserProfile(matchedUser.uid, { lastLoginAt: now });

      const isFirst = !matchedUser.profileCompleted;
      if (isFirst) {
        setActiveTab('profile');
      } else {
        setActiveTab('overview');
      }

      showToast(`ยินดีต้อนรับ ${matchedUser.displayName}`, 'success');
      return {
        success: true,
        isFirstTime: isFirst,
        user: matchedUser,
      };
    } else {
      // New user first-time registration!
      const defaultName = displayName || cleanEmail.split('@')[0].replace('.', ' ').replace(/(^\w|\s\w)/g, m => m.toUpperCase());
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const newUid = 'USR-' + String(users.length + 1).padStart(3, '0');

      const newUser: UserProfile = {
        uid: newUid,
        email: cleanEmail,
        displayName: defaultName,
        subjectGroup: '',
        role: 'teacher',
        accountStatus: 'pending_setup',
        profileCompleted: false,
        hasSignature: false,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
      };

      setUsers(prev => [newUser, ...prev]);
      setCurrentUserId(newUid);
      setIsAuthenticated(true);
      const token = 'JWT_' + Math.random().toString(36).substring(2) + '_' + Date.now();
      setSessionToken(token);
      setActiveTab('profile');

      showToast('ลงทะเบียนครั้งแรก: กรุณาระบุข้อมูลส่วนตัวให้ครบถ้วน', 'warning');

      return {
        success: true,
        isFirstTime: true,
        user: newUser,
      };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setSessionToken(null);
    localStorage.removeItem(STORAGE_SESSION_KEY);
    showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
  };

  const updateUserProfile = (uid: string, data: Partial<UserProfile>, actor: UserProfile = currentUser): boolean => {
    const targetIndex = users.findIndex(u => u.uid === uid);
    if (targetIndex === -1) return false;

    const oldUser = users[targetIndex];
    const updatedUser: UserProfile = {
      ...oldUser,
      ...data,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setUsers(prev => {
      const copy = [...prev];
      copy[targetIndex] = updatedUser;
      return copy;
    });

    // Record audit log if modified by admin or another user
    if (actor.uid !== uid || (data.role && data.role !== oldUser.role)) {
      const newLog: AuditLog = {
        id: 'LOG-' + Date.now(),
        actorEmail: actor.email,
        actorRole: getRoleLabel(actor.role),
        targetUid: uid,
        targetName: updatedUser.displayName,
        action: 'แก้ไขข้อมูลผู้ใช้งาน',
        oldValue: `กลุ่มสาระ: ${oldUser.subjectGroup || '-'}, บทบาท: ${getRoleLabel(oldUser.role)}`,
        newValue: `กลุ่มสาระ: ${updatedUser.subjectGroup || '-'}, บทบาท: ${getRoleLabel(updatedUser.role)}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      };
      setAuditLogs(prev => [newLog, ...prev]);
    }

    return true;
  };

  const changeUserRole = (uid: string, newRole: UserRole, actor: UserProfile = currentUser): boolean => {
    const targetIndex = users.findIndex(u => u.uid === uid);
    if (targetIndex === -1) return false;

    const oldUser = users[targetIndex];
    if (oldUser.role === newRole) return true;

    const updatedUser: UserProfile = {
      ...oldUser,
      role: newRole,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setUsers(prev => {
      const copy = [...prev];
      copy[targetIndex] = updatedUser;
      return copy;
    });

    const newLog: AuditLog = {
      id: 'LOG-' + Date.now(),
      actorEmail: actor.email,
      actorRole: getRoleLabel(actor.role),
      targetUid: uid,
      targetName: oldUser.displayName,
      action: 'เปลี่ยนบทบาท',
      oldValue: getRoleLabel(oldUser.role),
      newValue: getRoleLabel(newRole),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAuditLogs(prev => [newLog, ...prev]);

    return true;
  };

  const toggleUserAccountStatus = (uid: string, newStatus: AccountStatus, actor: UserProfile = currentUser): boolean => {
    const targetIndex = users.findIndex(u => u.uid === uid);
    if (targetIndex === -1) return false;

    const oldUser = users[targetIndex];
    const updatedUser: UserProfile = {
      ...oldUser,
      accountStatus: newStatus,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setUsers(prev => {
      const copy = [...prev];
      copy[targetIndex] = updatedUser;
      return copy;
    });

    const newLog: AuditLog = {
      id: 'LOG-' + Date.now(),
      actorEmail: actor.email,
      actorRole: getRoleLabel(actor.role),
      targetUid: uid,
      targetName: oldUser.displayName,
      action: newStatus === 'active' ? 'เปิดใช้งานบัญชี' : 'ปิดการใช้งานบัญชี',
      oldValue: oldUser.accountStatus,
      newValue: newStatus,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAuditLogs(prev => [newLog, ...prev]);

    return true;
  };

  const resetUserProfileStatus = (uid: string, actor: UserProfile = currentUser): boolean => {
    const targetIndex = users.findIndex(u => u.uid === uid);
    if (targetIndex === -1) return false;

    const oldUser = users[targetIndex];
    const updatedUser: UserProfile = {
      ...oldUser,
      profileCompleted: false,
      accountStatus: 'pending_setup',
      subjectGroup: '',
      hasSignature: false,
      signatureBase64: undefined,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setUsers(prev => {
      const copy = [...prev];
      copy[targetIndex] = updatedUser;
      return copy;
    });

    const newLog: AuditLog = {
      id: 'LOG-' + Date.now(),
      actorEmail: actor.email,
      actorRole: getRoleLabel(actor.role),
      targetUid: uid,
      targetName: oldUser.displayName,
      action: 'รีเซ็ตสถานะโปรไฟล์',
      oldValue: 'โปรไฟล์สมบูรณ์',
      newValue: 'รอตั้งค่าโปรไฟล์',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAuditLogs(prev => [newLog, ...prev]);

    return true;
  };

  const deleteUser = (uid: string, actor: UserProfile = currentUser): boolean => {
    const target = users.find(u => u.uid === uid);
    if (!target) return false;

    setUsers(prev => prev.filter(u => u.uid !== uid));

    const newLog: AuditLog = {
      id: 'LOG-' + Date.now(),
      actorEmail: actor.email,
      actorRole: getRoleLabel(actor.role),
      targetUid: uid,
      targetName: target.displayName,
      action: 'ลบผู้ใช้งานออกจากระบบ',
      oldValue: target.email,
      newValue: 'ลบแล้ว',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAuditLogs(prev => [newLog, ...prev]);

    return true;
  };

  const addUser = (userData: Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt' | 'lastLoginAt'>): UserProfile => {
    const newUid = 'USR-' + String(users.length + 1).padStart(3, '0');
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newUser: UserProfile = {
      ...userData,
      uid: newUid,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    setUsers(prev => [newUser, ...prev]);

    const newLog: AuditLog = {
      id: 'LOG-' + Date.now(),
      actorEmail: currentUser.email,
      actorRole: getRoleLabel(currentUser.role),
      targetUid: newUid,
      targetName: newUser.displayName,
      action: 'เพิ่มผู้ใช้งานใหม่',
      oldValue: '-',
      newValue: `${newUser.displayName} (${getRoleLabel(newUser.role)})`,
      timestamp: now,
    };
    setAuditLogs(prev => [newLog, ...prev]);

    return newUser;
  };

  const createSubmission = (data: Omit<Submission, 'id' | 'submittedAt' | 'currentStep' | 'totalSteps' | 'status' | 'approverHistory' | 'memoNumber'>): Submission => {
    const subCount = submissions.length + 1;
    const memoNum = `วช ${String(subCount + 100).padStart(3, '0')}/2569`;
    const newId = `SUB-2569-${String(subCount).padStart(3, '0')}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newSub: Submission = {
      ...data,
      id: newId,
      submittedAt: now,
      currentStep: 2,
      totalSteps: 4,
      status: 'pending_head',
      memoNumber: memoNum,
      signatureBase64: currentUser.signatureBase64,
      approverHistory: [
        {
          step: 1,
          roleName: 'ครูผู้ส่งงาน',
          approverName: currentUser.displayName,
          approverEmail: currentUser.email,
          status: 'approved',
          date: now,
          comment: 'ส่งเอกสารทางระบบออนไลน์'
        },
        {
          step: 2,
          roleName: 'ระบบตรวจสอบความถูกต้อง',
          approverName: 'ระบบอัตโนมัติ',
          status: 'approved',
          date: now,
          comment: 'ตรวจสอบรูปแบบและลิงก์ Google Drive สำเร็จ'
        },
        {
          step: 3,
          roleName: 'หัวหน้ากลุ่มสาระฯ',
          status: 'pending'
        },
        {
          step: 4,
          roleName: 'รองผู้อำนวยการกลุ่มบริหารวิชาการ',
          status: 'pending'
        }
      ]
    };

    setSubmissions(prev => [newSub, ...prev]);
    return newSub;
  };

  const approveSubmission = (submissionId: string, comment: string = 'เห็นควรอนุมัติ', approver: UserProfile = currentUser) => {
    setSubmissions(prev => prev.map(sub => {
      if (sub.id !== submissionId) return sub;

      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const isHead = approver.role === 'department_head' || (approver.role === 'admin' && sub.status === 'pending_head');
      
      let nextStatus: Submission['status'] = 'approved';
      let nextStep = sub.totalSteps;

      if (isHead && sub.status === 'pending_head') {
        nextStatus = 'pending_deputy';
        nextStep = 4;
      }

      const updatedHistory = sub.approverHistory.map(step => {
        if (isHead && step.step === 3) {
          return {
            ...step,
            status: 'approved' as const,
            approverName: approver.displayName,
            approverEmail: approver.email,
            date: now,
            comment,
            signatureBase64: approver.signatureBase64
          };
        }
        if (!isHead && step.step === 4) {
          return {
            ...step,
            status: 'approved' as const,
            approverName: approver.displayName,
            approverEmail: approver.email,
            date: now,
            comment,
            signatureBase64: approver.signatureBase64
          };
        }
        return step;
      });

      return {
        ...sub,
        status: nextStatus,
        currentStep: nextStep,
        approverHistory: updatedHistory,
        feedback: undefined,
      };
    }));
  };

  const rejectSubmission = (submissionId: string, feedback: string, approver: UserProfile = currentUser) => {
    setSubmissions(prev => prev.map(sub => {
      if (sub.id !== submissionId) return sub;

      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const updatedHistory = sub.approverHistory.map(step => {
        if ((sub.status === 'pending_head' && step.step === 3) || (sub.status === 'pending_deputy' && step.step === 4)) {
          return {
            ...step,
            status: 'rejected' as const,
            approverName: approver.displayName,
            approverEmail: approver.email,
            date: now,
            comment: feedback,
          };
        }
        return step;
      });

      return {
        ...sub,
        status: 'rejected',
        feedback,
        approverHistory: updatedHistory,
      };
    }));
  };

  // Document Types Actions
  const addDocumentType = (typeData: Omit<DocumentTypeItem, 'id' | 'sortOrder' | 'submittedCount' | 'createdAt' | 'updatedAt'>): DocumentTypeItem => {
    const newId = `doc-type-${Date.now()}`;
    const maxSort = documentTypes.reduce((max, t) => Math.max(max, t.sortOrder || 0), 0);
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newType: DocumentTypeItem = {
      ...typeData,
      id: newId,
      sortOrder: maxSort + 1,
      submittedCount: 0,
      createdBy: currentUser.email,
      updatedBy: currentUser.email,
      updatedAt: now
    };

    setDocumentTypes(prev => [...prev, newType]);

    // Audit log
    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: newId,
      targetName: newType.name,
      action: 'เพิ่มประเภทงานวิชาการใหม่',
      oldValue: '-',
      newValue: `${newType.name} (${newType.code})`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(`เพิ่มประเภทงาน "${newType.name}" สำเร็จ`, 'success');
    return newType;
  };

  const updateDocumentType = (id: string, updates: Partial<DocumentTypeItem>): boolean => {
    const existing = documentTypes.find(t => t.id === id);
    if (!existing) return false;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setDocumentTypes(prev => prev.map(t => (t.id === id ? { ...t, ...updates, updatedBy: currentUser.email, updatedAt: now } : t)));

    // Audit log
    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: id,
      targetName: updates.name || existing.name,
      action: 'แก้ไขประเภทงานวิชาการ',
      oldValue: `${existing.name} (เปิด: ${existing.openDate} ปิด: ${existing.closeDate})`,
      newValue: `${updates.name || existing.name} (เปิด: ${updates.openDate || existing.openDate} ปิด: ${updates.closeDate || existing.closeDate})`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(`อัปเดตข้อมูลประเภทงาน "${existing.name}" เรียบร้อย`, 'success');
    return true;
  };

  const deleteDocumentType = (id: string): boolean => {
    const target = documentTypes.find(t => t.id === id);
    if (!target) return false;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setDocumentTypes(prev => prev.filter(t => t.id !== id));

    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: id,
      targetName: target.name,
      action: 'ลบประเภทงานวิชาการ',
      oldValue: target.name,
      newValue: 'ถูกลบออกจากระบบ (งานที่เคยส่งยังคงอยู่)',
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(`ลบประเภทงาน "${target.name}" เรียบร้อย`, 'info');
    return true;
  };

  const toggleDocumentTypeActive = (id: string): boolean => {
    const target = documentTypes.find(t => t.id === id);
    if (!target) return false;

    const newStatus = !target.isActive;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setDocumentTypes(prev => prev.map(t => (t.id === id ? { ...t, isActive: newStatus, updatedBy: currentUser.email, updatedAt: now } : t)));

    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: id,
      targetName: target.name,
      action: newStatus ? 'เปิดใช้งานประเภทงาน' : 'ปิดใช้งานประเภทงานชั่วคราว',
      oldValue: target.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
      newValue: newStatus ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(`${newStatus ? 'เปิดใช้งาน' : 'ปิดใช้งานชั่วคราว'}ประเภทงาน "${target.name}" เรียบร้อย`, 'info');
    return true;
  };

  const reorderDocumentTypes = (newOrder: DocumentTypeItem[]) => {
    const updated = newOrder.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    setDocumentTypes(updated);
  };

  // Document Number Format Actions (2.7)
  const updateDocumentNumberFormat = (formatId: string, updates: Partial<DocumentNumberFormat>): boolean => {
    const existing = documentNumberFormats.find(f => f.id === formatId);
    if (!existing) return false;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setDocumentNumberFormats(prev => prev.map(f => (f.id === formatId ? { ...f, ...updates, lastUpdatedBy: currentUser.email, lastUpdatedAt: now } : f)));

    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: formatId,
      targetName: existing.templateName,
      action: 'แก้ไขรูปแบบเลขที่เอกสาร',
      oldValue: `${existing.pattern} (หลัก: ${existing.paddingDigits}, รีเซ็ต: ${existing.resetCycle})`,
      newValue: `${updates.pattern || existing.pattern} (หลัก: ${updates.paddingDigits || existing.paddingDigits}, รีเซ็ต: ${updates.resetCycle || existing.resetCycle})`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(`บันทึกรูปแบบเลขที่สำหรับ "${existing.templateName}" สำเร็จ`, 'success');
    return true;
  };

  const resetRunningNumber = (formatId: string, customInitial?: number, reason: string = 'รีเซ็ตเลขวิ่งกลางตามคำสั่ง'): boolean => {
    const target = documentNumberFormats.find(f => f.id === formatId);
    if (!target) return false;

    const newStart = customInitial !== undefined ? customInitial : target.initialNumber;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    setDocumentNumberFormats(prev => prev.map(f => (f.id === formatId ? {
      ...f,
      currentRunning: newStart,
      lastUpdatedBy: currentUser.email,
      lastUpdatedAt: now
    } : f)));

    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: formatId,
      targetName: target.templateName,
      action: 'รีเซ็ตเลขวิ่งเอกสาร',
      oldValue: `เลขวิ่งเดิม: ${target.currentRunning}`,
      newValue: `เลขวิ่งใหม่: ${newStart} (เหตุผล: ${reason})`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(`รีเซ็ตเลขวิ่ง "${target.templateName}" กลับเป็น ${newStart} สำเร็จ`, 'success');
    return true;
  };

  const getNextDocumentNumber = (templateType: string, subjectGroup?: SubjectGroupId) => {
    const format = documentNumberFormats.find(f => f.templateType === templateType) || documentNumberFormats[0];
    const running = (format?.currentRunning || 0) + 1;
    const formatted = formatDocumentNumberPattern(
      format?.pattern || 'ศธ 04245.02/{running}/{ปีพศ}',
      running,
      format?.paddingDigits || 3,
      subjectGroup || currentUser.subjectGroup
    );
    return {
      formattedNumber: formatted,
      runningNumber: running,
      format
    };
  };

  // Printed Documents Actions (2.5 & 2.7)
  const savePrintedDocument = (docData: Omit<PrintedDocumentRecord, 'id' | 'createdAt'>): PrintedDocumentRecord => {
    const newId = `DOC-REC-${Date.now()}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    const newDoc: PrintedDocumentRecord = {
      ...docData,
      id: newId,
      createdAt: now
    };

    setPrintedDocuments(prev => [newDoc, ...prev]);

    // Advance running number if this was an auto number and issued
    if (!docData.isManualOverride && docData.status === 'issued') {
      setDocumentNumberFormats(prev => prev.map(f => {
        if (f.templateType === docData.templateType) {
          return {
            ...f,
            currentRunning: f.currentRunning + 1,
            lastUpdatedAt: now
          };
        }
        return f;
      }));
    }

    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: newId,
      targetName: newDoc.documentTitle,
      action: docData.status === 'draft' ? 'บันทึกฉบับร่างเอกสารราชการ' : 'ออกเอกสารราชการ/พิมพ์บันทึกข้อความ',
      oldValue: '-',
      newValue: `เลขที่: ${newDoc.documentNumber} (${docData.isManualOverride ? 'ระบุเลขเอง' : 'เลขวิ่งอัตโนมัติ'})`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast(docData.status === 'draft' ? 'บันทึกฉบับร่างสำเร็จ' : 'ออกเอกสารและบันทึกเลขที่สำเร็จ', 'success');
    return newDoc;
  };

  const updatePrintedDocumentNumber = (docId: string, newNumber: string, reason: string): boolean => {
    const doc = printedDocuments.find(d => d.id === docId);
    if (!doc) return false;

    const oldNumber = doc.documentNumber;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    setPrintedDocuments(prev => prev.map(d => {
      if (d.id === docId) {
        return {
          ...d,
          documentNumber: newNumber,
          isManualOverride: true,
          overriddenBy: `${currentUser.displayName} (${getRoleLabel(currentUser.role)})`,
          overrideReason: reason
        };
      }
      return d;
    }));

    const log: AuditLog = {
      id: `LOG-${Date.now()}`,
      actorEmail: currentUser.email,
      actorRole: currentUser.role,
      targetUid: docId,
      targetName: doc.documentTitle,
      action: 'แก้ไขเลขที่เอกสารเฉพาะฉบับด้วยตนเอง',
      oldValue: oldNumber,
      newValue: `${newNumber} (เหตุผล: ${reason})`,
      timestamp: now
    };
    setAuditLogs(prev => [log, ...prev]);
    showToast('ปรับปรุงเลขที่เอกสารและบันทึก Audit Log สำเร็จ', 'success');
    return true;
  };

  const resetAllDataToDefault = () => {
    setUsers(INITIAL_USERS);
    setSubmissions(INITIAL_SUBMISSIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setDocumentTypes(INITIAL_DOCUMENT_TYPES);
    setDocumentNumberFormats(INITIAL_NUMBER_FORMATS);
    setPrintedDocuments(INITIAL_PRINTED_DOCUMENTS);
    setCurrentUserId('USR-001');
    localStorage.removeItem(STORAGE_USERS_KEY);
    localStorage.removeItem(STORAGE_SUBS_KEY);
    localStorage.removeItem(STORAGE_LOGS_KEY);
    localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
    localStorage.removeItem(STORAGE_DOC_TYPES_KEY);
    localStorage.removeItem(STORAGE_NUM_FORMATS_KEY);
    localStorage.removeItem(STORAGE_PRINTED_DOCS_KEY);
    showToast('รีเซ็ตข้อมูลทั้งหมดเป็นค่าเริ่มต้นสำเร็จ', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        submissions,
        auditLogs,
        documentTypes,
        documentNumberFormats,
        printedDocuments,
        selectedSubmissionForPrint,
        activeTab,
        toasts,
        isAuthenticated,
        allowedDomain,
        sessionToken,
        setActiveTab,
        setSelectedSubmissionForPrint,
        setCurrentUserByUid,
        switchSimulatedUser,
        loginWithGoogle,
        logout,
        showToast,
        removeToast,
        updateUserProfile,
        changeUserRole,
        toggleUserAccountStatus,
        resetUserProfileStatus,
        deleteUser,
        addUser,
        createSubmission,
        approveSubmission,
        rejectSubmission,
        addDocumentType,
        updateDocumentType,
        deleteDocumentType,
        toggleDocumentTypeActive,
        reorderDocumentTypes,
        updateDocumentNumberFormat,
        resetRunningNumber,
        getNextDocumentNumber,
        savePrintedDocument,
        updatePrintedDocumentNumber,
        resetAllDataToDefault,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
