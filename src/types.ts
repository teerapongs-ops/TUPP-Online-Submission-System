export type UserRole = 'teacher' | 'department_head' | 'deputy_director' | 'admin';

export type SubjectGroupId =
  | 'thai'
  | 'math'
  | 'science'
  | 'social'
  | 'health'
  | 'art'
  | 'career'
  | 'foreign';

export type AccountStatus = 'active' | 'inactive' | 'pending_setup' | 'pending_approval';

export interface SubjectGroup {
  id: SubjectGroupId;
  name: string;
  shortName: string;
  code: string;
  color: string;
  headName?: string;
  headEmail?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  subjectGroup: SubjectGroupId | '';
  role: UserRole;
  accountStatus: AccountStatus;
  profileCompleted: boolean;
  hasSignature: boolean;
  signatureBase64?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
  positionTitle?: string;
  avatarUrl?: string;
  phoneNumber?: string;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  actorRole: string;
  targetUid: string;
  targetName: string;
  action: string;
  oldValue: string;
  newValue: string;
  timestamp: string;
}

export type SubmissionStatus = 'pending_head' | 'pending_deputy' | 'approved' | 'rejected';

export interface ApproverStep {
  step: number;
  roleName: string;
  approverName?: string;
  approverEmail?: string;
  status: 'approved' | 'rejected' | 'pending';
  date?: string;
  comment?: string;
  signatureBase64?: string;
}

export interface Submission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subjectGroup: SubjectGroupId;
  documentType: string;
  documentName: string;
  driveLink: string;
  submittedAt: string;
  currentStep: number;
  totalSteps: number;
  status: SubmissionStatus;
  approverHistory: ApproverStep[];
  memoNumber: string;
  feedback?: string;
  academicYear: string;
  semester: string;
  signatureBase64?: string;
}

export interface DocumentTypeItem {
  id: string;
  name: string;
  code: string;
  category: string;
  description: string;
  stepsCount: number; // 1-5
  approverRoles: UserRole[]; // e.g. ['department_head', 'deputy_director']
  scheduleMode: 'school_calendar' | 'custom';
  openDate: string; // YYYY-MM-DD or Thai date string
  closeDate: string; // YYYY-MM-DD
  allowLateSubmission: boolean;
  lateReasonRequired?: boolean;
  isActive: boolean; // toggle: open vs suspended by admin
  sortOrder: number;
  submittedCount?: number;
  createdBy?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export type NumberResetCycle = 'never' | 'academic_year' | 'calendar_year';

export interface DocumentNumberFormat {
  id: string;
  templateType: string; // e.g. 'memo_plan_permission'
  templateName: string;
  pattern: string; // e.g. 'ศธ 04245.02/{running}/{ปีพศ}'
  initialNumber: number;
  currentRunning: number;
  paddingDigits: number; // e.g. 3 => 015
  resetCycle: NumberResetCycle;
  samplePrefix?: string;
  lastUpdatedBy?: string;
  lastUpdatedAt?: string;
}

export interface PrintedDocumentRecord {
  id: string;
  submissionId?: string;
  templateType: string;
  documentNumber: string;
  originalNumber: string;
  isManualOverride: boolean;
  overriddenBy?: string;
  overrideReason?: string;
  documentTitle: string;
  subjectName: string;
  recipientTitle: string;
  issuerUid: string;
  issuerName: string;
  issuerEmail: string;
  subjectGroup: SubjectGroupId;
  issueDate: string;
  content: string;
  status: 'draft' | 'issued';
  pdfUrl?: string;
  createdAt: string;
}

export interface SystemSettings {
  academicYear: string;
  semester: string;
  submissionStartDateTime: string; // e.g. "2026-04-01T08:00"
  submissionEndDateTime: string; // e.g. "2026-09-16T16:30"
  schoolName: string;
  allowLateGlobal: boolean;
  updatedAt: string;
  updatedBy: string;
}

export type ActiveTab =
  | 'overview'
  | 'profile'
  | 'submit'
  | 'history'
  | 'approvals'
  | 'checklist'
  | 'users'
  | 'settings'
  | 'print'
  | 'doc-types'
  | 'doc-numbers';


