import { 
  SubjectGroup, 
  UserProfile, 
  Submission, 
  DocumentTypeItem, 
  DocumentNumberFormat, 
  PrintedDocumentRecord, 
  AuditLog, 
  SubjectGroupId 
} from '../types';

export const SUBJECT_GROUPS: SubjectGroup[] = [
  { id: 'thai', name: 'กลุ่มสาระการเรียนรู้ภาษาไทย', shortName: 'ภาษาไทย', code: 'THAI', color: '#dc2626', headName: 'นางสาววิไลลักษณ์ สุขเกษม', headEmail: 'wilailak.s@tupp.ac.th' },
  { id: 'math', name: 'กลุ่มสาระการเรียนรู้คณิตศาสตร์', shortName: 'คณิตศาสตร์', code: 'MATH', color: '#2563eb', headName: 'นายณัฐพงษ์ วัฒนศิลป์', headEmail: 'nattapong.w@tupp.ac.th' },
  { id: 'science', name: 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี', shortName: 'วิทยาศาสตร์และเทคโนโลยี', code: 'SCI', color: '#059669', headName: 'ดร.สมชาย ใจดี', headEmail: 'somchai.j@tupp.ac.th' },
  { id: 'social', name: 'กลุ่มสาระการเรียนรู้สังคมศึกษา ศาสนา และวัฒนธรรม', shortName: 'สังคมศึกษาฯ', code: 'SOC', color: '#d97706', headName: 'นายประเสริฐ ชัยมงคล', headEmail: 'prasert.c@tupp.ac.th' },
  { id: 'health', name: 'กลุ่มสาระการเรียนรู้สุขศึกษาและพลศึกษา', shortName: 'สุขศึกษาและพลศึกษา', code: 'HPE', color: '#ea580c', headName: 'นายสุรชัย พละดี', headEmail: 'surachai.p@tupp.ac.th' },
  { id: 'art', name: 'กลุ่มสาระการเรียนรู้ศิลปะ', shortName: 'ศิลปะ', code: 'ART', color: '#9333ea', headName: 'นางกนกวรรณ วิจิตรศิลป์', headEmail: 'kanokwan.v@tupp.ac.th' },
  { id: 'career', name: 'กลุ่มสาระการเรียนรู้การงานอาชีพ', shortName: 'การงานอาชีพ', code: 'CAR', color: '#0d9488', headName: 'นายธนาธิป การงานดี', headEmail: 'thanatip.k@tupp.ac.th' },
  { id: 'foreign', name: 'กลุ่มสาระการเรียนรู้ภาษาต่างประเทศ', shortName: 'ภาษาต่างประเทศ', code: 'ENG', color: '#4f46e5', headName: 'นางมาลี สมิธ', headEmail: 'malee.s@tupp.ac.th' },
];

export const INITIAL_DOCUMENT_TYPES: DocumentTypeItem[] = [
  {
    id: 'course_syllabus',
    name: 'กำหนดการเรียนรู้และเกณฑ์การวัดผล',
    code: 'DOC-01',
    category: 'หลักสูตร',
    description: 'กำหนดการสอน รายสัปดาห์ และเกณฑ์การประเมินผลการเรียนรู้',
    stepsCount: 4,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'school_calendar',
    openDate: '2026-05-15',
    closeDate: '2026-09-30',
    allowLateSubmission: true,
    lateReasonRequired: true,
    isActive: true,
    sortOrder: 1,
    submittedCount: 28,
    createdBy: 'admin',
    updatedAt: '2026-08-10 10:00:00'
  },
  {
    id: 'lesson_plan',
    name: 'แผนการจัดการเรียนรู้',
    code: 'DOC-02',
    category: 'การสอน',
    description: 'แผนการจัดการเรียนรู้เชิงรุก (Active Learning) และบันทึกหลังสอน',
    stepsCount: 5,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'school_calendar',
    openDate: '2026-05-15',
    closeDate: '2026-08-25', // Closing soon in 7 days
    allowLateSubmission: false,
    isActive: true,
    sortOrder: 2,
    submittedCount: 45,
    createdBy: 'admin',
    updatedAt: '2026-08-12 14:30:00'
  },
  {
    id: 'learning_unit',
    name: 'หน่วยการเรียนรู้',
    code: 'DOC-03',
    category: 'หลักสูตร',
    description: 'โครงสร้างหน่วยการเรียนรู้และมาตรฐานตัวชี้วัด',
    stepsCount: 4,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'school_calendar',
    openDate: '2026-05-15',
    closeDate: '2026-09-30',
    allowLateSubmission: true,
    isActive: true,
    sortOrder: 3,
    submittedCount: 22,
    createdBy: 'admin',
    updatedAt: '2026-08-01 09:00:00'
  },
  {
    id: 'student_analysis',
    name: 'วิเคราะห์ผู้เรียนรายบุคคล',
    code: 'DOC-04',
    category: 'การสอน',
    description: 'แบบวิเคราะห์ผู้เรียนรายบุคคลและแนวทางช่วยเหลือเด็กกลุ่มเสี่ยง/กลุ่มเก่ง',
    stepsCount: 4,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'custom',
    openDate: '2026-05-15',
    closeDate: '2026-06-30', // Already closed
    allowLateSubmission: false,
    isActive: true,
    sortOrder: 4,
    submittedCount: 36,
    createdBy: 'admin',
    updatedAt: '2026-07-01 08:30:00'
  },
  {
    id: 'classroom_research',
    name: 'การวิจัยในชั้นเรียน (Classroom Action Research)',
    code: 'DOC-05',
    category: 'วิจัย',
    description: 'งานวิจัยเพื่อแก้ปัญหาและพัฒนาการเรียนรู้ของผู้เรียน',
    stepsCount: 5,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'school_calendar',
    openDate: '2026-06-01',
    closeDate: '2026-10-15',
    allowLateSubmission: true,
    isActive: true,
    sortOrder: 5,
    submittedCount: 14,
    createdBy: 'admin',
    updatedAt: '2026-08-05 11:20:00'
  },
  {
    id: 'open_class',
    name: 'รายงานการเปิดชั้นเรียน (Open Class)',
    code: 'DOC-06',
    category: 'พัฒนาวิชาชีพ',
    description: 'บันทึกการสังเกตการสอนและสะท้อนคิดร่วมกับคู่บัดดี้',
    stepsCount: 4,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'custom',
    openDate: '2026-07-01',
    closeDate: '2026-09-15',
    allowLateSubmission: true,
    isActive: true,
    sortOrder: 6,
    submittedCount: 19,
    createdBy: 'admin',
    updatedAt: '2026-08-08 15:45:00'
  },
  {
    id: 'plc_report',
    name: 'รายงานชุมชนแห่งการเรียนรู้ทางวิชาชีพ (PLC)',
    code: 'DOC-07',
    category: 'พัฒนาวิชาชีพ',
    description: 'บันทึกผลการดำเนินงานกลุ่ม PLC ประจำภาคเรียน',
    stepsCount: 5,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'school_calendar',
    openDate: '2026-06-01',
    closeDate: '2026-10-10',
    allowLateSubmission: true,
    isActive: true,
    sortOrder: 7,
    submittedCount: 12,
    createdBy: 'admin',
    updatedAt: '2026-08-02 16:10:00'
  },
  {
    id: 'best_practices',
    name: 'วิธีปฏิบัติที่เป็นเลิศ (Best Practices)',
    code: 'DOC-08',
    category: 'วิชาการ',
    description: 'นวัตกรรมหรือผลงานที่เป็นเลิศในการจัดการเรียนรู้',
    stepsCount: 5,
    approverRoles: ['department_head', 'deputy_director'],
    scheduleMode: 'custom',
    openDate: '2026-08-01',
    closeDate: '2026-10-30',
    allowLateSubmission: false,
    isActive: false, // Temporarily suspended by admin
    sortOrder: 8,
    submittedCount: 5,
    createdBy: 'admin',
    updatedAt: '2026-08-16 13:00:00'
  },
];

// Alias for backwards compatibility
export const DOCUMENT_TYPES = INITIAL_DOCUMENT_TYPES;

export const INITIAL_NUMBER_FORMATS: DocumentNumberFormat[] = [
  {
    id: 'FMT-001',
    templateType: 'memo_plan_permission',
    templateName: 'บันทึกข้อความขออนุญาตใช้แผนการจัดการเรียนรู้',
    pattern: 'ศธ 04245.02/{running}/{ปีพศ}',
    initialNumber: 1,
    currentRunning: 18,
    paddingDigits: 3,
    resetCycle: 'academic_year',
    lastUpdatedBy: 'teerapong.s@tupp.ac.th',
    lastUpdatedAt: '2026-08-15 09:30:00',
  },
  {
    id: 'FMT-002',
    templateType: 'memo_official_travel',
    templateName: 'บันทึกขออนุญาตไปราชการ / อบรมสัมมนา',
    pattern: 'ตอพภ.วช/{กลุ่มสาระย่อ}/{running}/{ปีพศสั้น}',
    initialNumber: 1,
    currentRunning: 7,
    paddingDigits: 3,
    resetCycle: 'calendar_year',
    lastUpdatedBy: 'teerapong.s@tupp.ac.th',
    lastUpdatedAt: '2026-08-10 14:00:00',
  },
  {
    id: 'FMT-003',
    templateType: 'memo_activity_report',
    templateName: 'บันทึกรายงานผลการดำเนินงานโครงการ / กิจกรรม',
    pattern: 'ศธ 04245.02/ว.{running}/{ปีพศ}',
    initialNumber: 1,
    currentRunning: 12,
    paddingDigits: 4,
    resetCycle: 'academic_year',
    lastUpdatedBy: 'somchai.j@tupp.ac.th',
    lastUpdatedAt: '2026-08-01 11:15:00',
  },
];

export const INITIAL_PRINTED_DOCUMENTS: PrintedDocumentRecord[] = [
  {
    id: 'DOC-REC-001',
    submissionId: 'SUB-001',
    templateType: 'memo_plan_permission',
    documentNumber: 'ศธ 04245.02/015/2569',
    originalNumber: 'ศธ 04245.02/015/2569',
    isManualOverride: false,
    documentTitle: 'ขออนุญาตใช้แผนการจัดการเรียนรู้ วิชา ว31101 วิทยาการคำนวณ 1',
    subjectName: 'ว31101 วิทยาการคำนวณ 1',
    recipientTitle: 'ผู้อำนวยการโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ',
    issuerUid: 'USR-001',
    issuerName: 'นายธีรพงษ์ สุวรรณรัตน์',
    issuerEmail: 'teerapong.s@tupp.ac.th',
    subjectGroup: 'science',
    issueDate: '15 สิงหาคม 2569',
    content: 'ด้วยข้าพเจ้า นายธีรพงษ์ สุวรรณรัตน์ ตำแหน่ง ครู กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี ได้จัดทำแผนการจัดการเรียนรู้ รายวิชา ว31101 วิทยาการคำนวณ 1 ชั้นมัธยมศึกษาปีที่ 4 ภาคเรียนที่ 1 ปีการศึกษา 2569 เรียบร้อยแล้ว จึงขออนุญาตนำไปใช้ในการจัดการเรียนการสอนต่อไป',
    status: 'issued',
    createdAt: '2026-08-15 10:20:00',
  },
  {
    id: 'DOC-REC-002',
    submissionId: 'SUB-002',
    templateType: 'memo_plan_permission',
    documentNumber: 'ศธ 04245.02/016/2569 (สบ.พิเศษ)',
    originalNumber: 'ศธ 04245.02/016/2569',
    isManualOverride: true,
    overriddenBy: 'teerapong.s@tupp.ac.th (ผู้ดูแลระบบ)',
    overrideReason: 'ปรับเลขที่ให้ตรงกับสมุดสารบรรณกลางห้องบริหารวิชาการ',
    documentTitle: 'ขออนุญาตใช้แผนการจัดการเรียนรู้ วิชา ว32101 การออกแบบและเทคโนโลยี 2',
    subjectName: 'ว32101 การออกแบบและเทคโนโลยี 2',
    recipientTitle: 'ผู้อำนวยการโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ',
    issuerUid: 'USR-001',
    issuerName: 'นายธีรพงษ์ สุวรรณรัตน์',
    issuerEmail: 'teerapong.s@tupp.ac.th',
    subjectGroup: 'science',
    issueDate: '16 สิงหาคม 2569',
    content: 'ด้วยข้าพเจ้า นายธีรพงษ์ สุวรรณรัตน์ ตำแหน่ง ครู กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี ได้จัดทำแผนการจัดการเรียนรู้ รายวิชา ว32101 การออกแบบและเทคโนโลยี 2 ชั้นมัธยมศึกษาปีที่ 5 ภาคเรียนที่ 1 ปีการศึกษา 2569 เรียบร้อยแล้ว จึงขออนุญาตนำไปใช้ในการจัดการเรียนการสอนต่อไป',
    status: 'issued',
    createdAt: '2026-08-16 11:45:00',
  },
  {
    id: 'DOC-REC-003',
    submissionId: 'SUB-003',
    templateType: 'memo_plan_permission',
    documentNumber: 'ศธ 04245.02/017/2569',
    originalNumber: 'ศธ 04245.02/017/2569',
    isManualOverride: false,
    documentTitle: 'ขออนุญาตใช้แผนการจัดการเรียนรู้ วิชา ท21101 ภาษาไทยพื้นฐาน 1',
    subjectName: 'ท21101 ภาษาไทยพื้นฐาน 1',
    recipientTitle: 'ผู้อำนวยการโรงเรียนเตรียมอุดมศึกษาสุวรรณภูมิ',
    issuerUid: 'USR-003',
    issuerName: 'นางสาววิไลลักษณ์ สุขเกษม',
    issuerEmail: 'wilailak.s@tupp.ac.th',
    subjectGroup: 'thai',
    issueDate: '17 สิงหาคม 2569',
    content: 'ด้วยข้าพเจ้า นางสาววิไลลักษณ์ สุขเกษม ตำแหน่ง ครู กลุ่มสาระการเรียนรู้ภาษาไทย ได้จัดทำแผนการจัดการเรียนรู้ รายวิชา ท21101 ภาษาไทยพื้นฐาน 1 ชั้นมัธยมศึกษาปีที่ 1 ภาคเรียนที่ 1 ปีการศึกษา 2569 เรียบร้อยแล้ว จึงขออนุญาตนำไปใช้ในการจัดการเรียนการสอนต่อไป',
    status: 'issued',
    createdAt: '2026-08-17 14:05:00',
  },
];

// Sample default transparent PNG signature base64 (stylized vector signature)
export const SAMPLE_SIGNATURE_BASE64 = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="70" viewBox="0 0 220 70"><path d="M15,45 Q40,10 65,38 T115,28 T165,48 T205,32 M70,55 Q110,62 175,45" fill="none" stroke="%231e3a8a" stroke-width="3" stroke-linecap="round"/></svg>';

export const SAMPLE_SIGNATURE_2 = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="70" viewBox="0 0 220 70"><path d="M20,35 Q60,15 90,45 T140,25 T190,40 M30,55 L190,52" fill="none" stroke="%230f172a" stroke-width="2.5" stroke-linecap="round"/></svg>';

export const INITIAL_USERS: UserProfile[] = [
  {
    uid: 'USR-001',
    email: 'teerapong.s@tupp.ac.th',
    displayName: 'นายธีรพงษ์ สุวรรณรัตน์',
    subjectGroup: 'science',
    role: 'admin',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-01 08:30:00',
    updatedAt: '2026-08-18 10:15:00',
    lastLoginAt: '2026-08-18 14:11:42',
    positionTitle: 'ครู ชำนาญการพิเศษ / ผู้ดูแลระบบ',
    phoneNumber: '081-234-5678',
  },
  {
    uid: 'USR-002',
    email: 'somchai.j@tupp.ac.th',
    displayName: 'ดร.สมชาย ใจดี',
    subjectGroup: 'science',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_2,
    createdAt: '2026-05-10 09:00:00',
    updatedAt: '2026-08-15 11:20:00',
    lastLoginAt: '2026-08-18 09:30:15',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ วิทยาศาสตร์และเทคโนโลยี',
    phoneNumber: '089-876-5432',
  },
  {
    uid: 'USR-003',
    email: 'wilailak.s@tupp.ac.th',
    displayName: 'นางสาววิไลลักษณ์ สุขเกษม',
    subjectGroup: 'thai',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-10 09:15:00',
    updatedAt: '2026-08-12 14:40:00',
    lastLoginAt: '2026-08-17 16:45:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ ภาษาไทย',
  },
  {
    uid: 'USR-004',
    email: 'chatchai.d@tupp.ac.th',
    displayName: 'นายชาติชาย ดีเลิศ',
    subjectGroup: '',
    role: 'deputy_director',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_2,
    createdAt: '2026-04-20 10:00:00',
    updatedAt: '2026-08-10 08:20:00',
    lastLoginAt: '2026-08-18 11:05:00',
    positionTitle: 'รองผู้อำนวยการกลุ่มบริหารวิชาการ',
    phoneNumber: '085-111-2233',
  },
  {
    uid: 'USR-005',
    email: 'preecha.k@tupp.ac.th',
    displayName: 'นายปรีชา ขยันยิ่ง',
    subjectGroup: 'math',
    role: 'teacher',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-15 13:00:00',
    updatedAt: '2026-08-14 16:10:00',
    lastLoginAt: '2026-08-18 13:20:00',
    positionTitle: 'ครูผู้สอน',
  },
  {
    uid: 'USR-006',
    email: 'ratchanee.p@tupp.ac.th',
    displayName: 'นางรัชนี พัฒนกิจ',
    subjectGroup: 'foreign',
    role: 'teacher',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: false,
    createdAt: '2026-05-16 11:00:00',
    updatedAt: '2026-08-11 15:30:00',
    lastLoginAt: '2026-08-18 08:12:00',
    positionTitle: 'ครู ค.ศ. 2',
  },
  {
    uid: 'USR-007',
    email: 'newteacher.w@tupp.ac.th',
    displayName: 'นายวรรณชัย สดใส',
    subjectGroup: '',
    role: 'teacher',
    accountStatus: 'pending_setup',
    profileCompleted: false,
    hasSignature: false,
    createdAt: '2026-08-18 07:00:00',
    updatedAt: '2026-08-18 07:00:00',
    lastLoginAt: '2026-08-18 07:00:00',
    positionTitle: 'ครูผู้ช่วย (ผู้ใช้ใหม่)',
  },
  {
    uid: 'USR-008',
    email: 'nattapong.w@tupp.ac.th',
    displayName: 'นายณัฐพงษ์ วัฒนศิลป์',
    subjectGroup: 'math',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_2,
    createdAt: '2026-05-12 10:20:00',
    updatedAt: '2026-08-15 17:00:00',
    lastLoginAt: '2026-08-17 19:40:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ คณิตศาสตร์',
  },
  {
    uid: 'USR-009',
    email: 'prasert.c@tupp.ac.th',
    displayName: 'นายประเสริฐ ชัยมงคล',
    subjectGroup: 'social',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-12 10:20:00',
    updatedAt: '2026-08-15 17:00:00',
    lastLoginAt: '2026-08-16 11:20:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ สังคมศึกษาฯ',
  },
  {
    uid: 'USR-010',
    email: 'anuchit.s@tupp.ac.th',
    displayName: 'นายอนุชิต สายสมร',
    subjectGroup: 'social',
    role: 'teacher',
    accountStatus: 'inactive',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_2,
    createdAt: '2026-05-02 09:00:00',
    updatedAt: '2026-07-20 10:00:00',
    lastLoginAt: '2026-07-19 14:15:00',
    positionTitle: 'ครูผู้สอน (ลาศึกษาต่อ)',
  },
  {
    uid: 'USR-011',
    email: 'siriporn.t@tupp.ac.th',
    displayName: 'นางสาวศิริพร ทิพย์โอสถ',
    subjectGroup: 'science',
    role: 'teacher',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-18 14:00:00',
    updatedAt: '2026-08-14 10:30:00',
    lastLoginAt: '2026-08-18 10:00:00',
    positionTitle: 'ครูผู้สอนกลุ่มสาระฯ วิทยาศาสตร์',
  },
  {
    uid: 'USR-012',
    email: 'kanokwan.v@tupp.ac.th',
    displayName: 'นางกนกวรรณ วิจิตรศิลป์',
    subjectGroup: 'art',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_2,
    createdAt: '2026-05-12 11:00:00',
    updatedAt: '2026-08-16 13:00:00',
    lastLoginAt: '2026-08-18 12:40:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ ศิลปะ',
  },
  {
    uid: 'USR-013',
    email: 'surachai.p@tupp.ac.th',
    displayName: 'นายสุรชัย พละดี',
    subjectGroup: 'health',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-12 11:30:00',
    updatedAt: '2026-08-15 15:30:00',
    lastLoginAt: '2026-08-17 14:20:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ สุขศึกษาและพลศึกษา',
  },
  {
    uid: 'USR-014',
    email: 'thanatip.k@tupp.ac.th',
    displayName: 'นายธนาธิป การงานดี',
    subjectGroup: 'career',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_2,
    createdAt: '2026-05-12 12:00:00',
    updatedAt: '2026-08-14 18:00:00',
    lastLoginAt: '2026-08-18 09:10:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ การงานอาชีพ',
  },
  {
    uid: 'USR-015',
    email: 'malee.s@tupp.ac.th',
    displayName: 'นางมาลี สมิธ',
    subjectGroup: 'foreign',
    role: 'department_head',
    accountStatus: 'active',
    profileCompleted: true,
    hasSignature: true,
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    createdAt: '2026-05-12 12:30:00',
    updatedAt: '2026-08-16 16:40:00',
    lastLoginAt: '2026-08-18 11:50:00',
    positionTitle: 'หัวหน้ากลุ่มสาระฯ ภาษาต่างประเทศ',
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'LOG-001',
    actorEmail: 'teerapong.s@tupp.ac.th',
    actorRole: 'ผู้ดูแลระบบ',
    targetUid: 'USR-002',
    targetName: 'ดร.สมชาย ใจดี',
    action: 'เปลี่ยนบทบาท',
    oldValue: 'ครูผู้สอน',
    newValue: 'หัวหน้ากลุ่มสาระ',
    timestamp: '2026-08-18 10:15:00',
  },
  {
    id: 'LOG-002',
    actorEmail: 'teerapong.s@tupp.ac.th',
    actorRole: 'ผู้ดูแลระบบ',
    targetUid: 'USR-010',
    targetName: 'นายอนุชิต สายสมร',
    action: 'ปิดการใช้งานบัญชี',
    oldValue: 'ใช้งานอยู่',
    newValue: 'ปิดการใช้งาน',
    timestamp: '2026-07-20 10:00:00',
  },
  {
    id: 'LOG-003',
    actorEmail: 'teerapong.s@tupp.ac.th',
    actorRole: 'ผู้ดูแลระบบ',
    targetUid: 'USR-004',
    targetName: 'นายชาติชาย ดีเลิศ',
    action: 'เปลี่ยนบทบาท',
    oldValue: 'ครูผู้สอน',
    newValue: 'รองผู้อำนวยการ',
    timestamp: '2026-06-01 09:30:00',
  }
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: 'SUB-2569-001',
    userId: 'USR-001',
    userName: 'นายธีรพงษ์ สุวรรณรัตน์',
    userEmail: 'teerapong.s@tupp.ac.th',
    subjectGroup: 'science',
    documentType: 'แผนการจัดการเรียนรู้',
    documentName: 'แผนการจัดการเรียนรู้ วิทยาการคำนวณ ม.4 ภาคเรียนที่ 1/2569',
    driveLink: 'https://drive.google.com/file/d/1A2B3C4D5E6F7G8H9I0J/view?usp=sharing',
    submittedAt: '2026-08-10 09:30:00',
    currentStep: 4,
    totalSteps: 5,
    status: 'pending_deputy',
    memoNumber: 'วช 104/2569',
    academicYear: '2569',
    semester: '1',
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    approverHistory: [
      { step: 1, roleName: 'ครูผู้ส่งงาน', approverName: 'นายธีรพงษ์ สุวรรณรัตน์', approverEmail: 'teerapong.s@tupp.ac.th', status: 'approved', date: '2026-08-10 09:30:00', comment: 'ส่งเอกสารครบถ้วนสมบูรณ์' },
      { step: 2, roleName: 'ระบบตรวจสอบความถูกต้อง', approverName: 'ระบบอัตโนมัติ', status: 'approved', date: '2026-08-10 09:31:00', comment: 'ตรวจสอบลิงก์ Google Drive สำเร็จ' },
      { step: 3, roleName: 'หัวหน้ากลุ่มสาระฯ', approverName: 'ดร.สมชาย ใจดี', approverEmail: 'somchai.j@tupp.ac.th', status: 'approved', date: '2026-08-12 14:20:00', comment: 'แผนการสอนมีกิจกรรม Active Learning ชัดเจน เห็นควรอนุมัติ' },
      { step: 4, roleName: 'รองผู้อำนวยการกลุ่มบริหารวิชาการ', approverName: 'นายชาติชาย ดีเลิศ', approverEmail: 'chatchai.d@tupp.ac.th', status: 'pending', comment: 'กำลังพิจารณา' },
      { step: 5, roleName: 'จัดเก็บเข้าคลังวิชาการ', approverName: 'งานวิชาการ', status: 'pending' },
    ]
  },
  {
    id: 'SUB-2569-002',
    userId: 'USR-005',
    userName: 'นายปรีชา ขยันยิ่ง',
    userEmail: 'preecha.k@tupp.ac.th',
    subjectGroup: 'math',
    documentType: 'กำหนดการเรียนรู้และเกณฑ์การวัดผล',
    documentName: 'กำหนดการจัดการเรียนรู้ รายวิชาคณิตศาสตร์พื้นฐาน ม.2',
    driveLink: 'https://drive.google.com/file/d/2B3C4D5E6F7G8H9I0J1K/view?usp=sharing',
    submittedAt: '2026-08-14 11:15:00',
    currentStep: 3,
    totalSteps: 4,
    status: 'pending_head',
    memoNumber: 'วช 118/2569',
    academicYear: '2569',
    semester: '1',
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    approverHistory: [
      { step: 1, roleName: 'ครูผู้ส่งงาน', approverName: 'นายปรีชา ขยันยิ่ง', approverEmail: 'preecha.k@tupp.ac.th', status: 'approved', date: '2026-08-14 11:15:00' },
      { step: 2, roleName: 'ระบบตรวจสอบความถูกต้อง', approverName: 'ระบบอัตโนมัติ', status: 'approved', date: '2026-08-14 11:16:00' },
      { step: 3, roleName: 'หัวหน้ากลุ่มสาระฯ', approverName: 'นายณัฐพงษ์ วัฒนศิลป์', approverEmail: 'nattapong.w@tupp.ac.th', status: 'pending' },
      { step: 4, roleName: 'รองผู้อำนวยการกลุ่มบริหารวิชาการ', approverName: 'นายชาติชาย ดีเลิศ', status: 'pending' },
    ]
  },
  {
    id: 'SUB-2569-003',
    userId: 'USR-001',
    userName: 'นายธีรพงษ์ สุวรรณรัตน์',
    userEmail: 'teerapong.s@tupp.ac.th',
    subjectGroup: 'science',
    documentType: 'วิเคราะห์ผู้เรียนรายบุคคล',
    documentName: 'แบบวิเคราะห์ผู้เรียนรายบุคคล ม.4/1 และ ม.4/2 ประจำปี 2569',
    driveLink: 'https://drive.google.com/file/d/3C4D5E6F7G8H9I0J1K2L/view?usp=sharing',
    submittedAt: '2026-08-05 15:40:00',
    currentStep: 4,
    totalSteps: 4,
    status: 'approved',
    memoNumber: 'วช 085/2569',
    academicYear: '2569',
    semester: '1',
    signatureBase64: SAMPLE_SIGNATURE_BASE64,
    approverHistory: [
      { step: 1, roleName: 'ครูผู้ส่งงาน', approverName: 'นายธีรพงษ์ สุวรรณรัตน์', status: 'approved', date: '2026-08-05 15:40:00' },
      { step: 2, roleName: 'ระบบตรวจสอบ', status: 'approved', date: '2026-08-05 15:41:00' },
      { step: 3, roleName: 'หัวหน้ากลุ่มสาระฯ', approverName: 'ดร.สมชาย ใจดี', status: 'approved', date: '2026-08-07 10:00:00', comment: 'จัดกลุ่มผู้เรียนได้ชัดเจน' },
      { step: 4, roleName: 'รองผู้อำนวยการกลุ่มบริหารวิชาการ', approverName: 'นายชาติชาย ดีเลิศ', status: 'approved', date: '2026-08-08 14:30:00', comment: 'อนุมัติเรียบร้อย' },
    ]
  },
  {
    id: 'SUB-2569-004',
    userId: 'USR-006',
    userName: 'นางรัชนี พัฒนกิจ',
    userEmail: 'ratchanee.p@tupp.ac.th',
    subjectGroup: 'foreign',
    documentType: 'การวิจัยในชั้นเรียน (Classroom Action Research)',
    documentName: 'การพัฒนาทักษะการฟังภาษาอังกฤษโดยใช้คลิปสั้น สำหรับนักเรียน ม.5',
    driveLink: 'https://drive.google.com/file/d/4D5E6F7G8H9I0J1K2L3M/view?usp=sharing',
    submittedAt: '2026-08-11 13:20:00',
    currentStep: 3,
    totalSteps: 5,
    status: 'rejected',
    memoNumber: 'วช 110/2569',
    academicYear: '2569',
    semester: '1',
    feedback: 'กรุณาเพิ่มเติมเครื่องมือวัดผลสัมฤทธิ์ก่อนเรียน-หลังเรียน และตารางวิเคราะห์สถิติให้สมบูรณ์',
    approverHistory: [
      { step: 1, roleName: 'ครูผู้ส่งงาน', approverName: 'นางรัชนี พัฒนกิจ', status: 'approved', date: '2026-08-11 13:20:00' },
      { step: 2, roleName: 'ระบบตรวจสอบ', status: 'approved', date: '2026-08-11 13:21:00' },
      { step: 3, roleName: 'หัวหน้ากลุ่มสาระฯ', approverName: 'นางมาลี สมิธ', status: 'rejected', date: '2026-08-13 09:15:00', comment: 'ส่งกลับแก้ไข: เพิ่มเติมเครื่องมือวัดผลสัมฤทธิ์ก่อนเรียน-หลังเรียน' },
    ]
  }
];

// Helper functions for Thai date and formatting
export function formatThaiDate(dateStr: string | Date | undefined): string {
  if (!dateStr) return '-';
  const d = typeof dateStr === 'string' ? new Date(dateStr.replace(' ', 'T')) : dateStr;
  if (isNaN(d.getTime())) return String(dateStr);
  
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  
  const day = d.getDate();
  const month = thaiMonths[d.getMonth()];
  const thaiYear = d.getFullYear() > 2400 ? d.getFullYear() : d.getFullYear() + 543;
  return `${day} ${month} ${thaiYear}`;
}

export function formatThaiDateTime(dateStr: string | Date | undefined): string {
  if (!dateStr) return '-';
  const d = typeof dateStr === 'string' ? new Date(dateStr.replace(' ', 'T')) : dateStr;
  if (isNaN(d.getTime())) return String(dateStr);
  
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  
  const day = d.getDate();
  const month = thaiMonths[d.getMonth()];
  const thaiYear = d.getFullYear() > 2400 ? d.getFullYear() : d.getFullYear() + 543;
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  
  return `${day} ${month} ${thaiYear} ${hours}:${minutes} น.`;
}

export const MOCK_USERS = INITIAL_USERS;

export function getRoleBadge(role: string): { label: string; bg: string; color: string } {
  const cls = getRoleBadgeClass(role);
  return {
    label: getRoleLabel(role),
    bg: cls.bg,
    color: `${cls.text} ${cls.border}`,
  };
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case 'admin':
      return 'ผู้ดูแลระบบ';
    case 'deputy_director':
      return 'รองผู้อำนวยการ';
    case 'department_head':
      return 'หัวหน้ากลุ่มสาระ';
    case 'teacher':
    default:
      return 'ครูผู้สอน';
  }
}

export function getRoleBadgeClass(role: string): { bg: string; text: string; border: string } {
  switch (role) {
    case 'admin':
      return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' };
    case 'deputy_director':
      return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' };
    case 'department_head':
      return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
    case 'teacher':
    default:
      return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
  }
}

export function getStatusBadgeClass(status: string): { label: string; bg: string; text: string; dot: string } {
  switch (status) {
    case 'active':
      return { label: 'ใช้งานอยู่', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' };
    case 'inactive':
      return { label: 'ปิดการใช้งาน', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' };
    case 'pending_setup':
      return { label: 'รอตั้งค่า', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' };
    case 'pending_approval':
      return { label: 'รออนุมัติ', bg: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-500' };
    default:
      return { label: status, bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-400' };
  }
}

export function getSubmissionStatusBadge(status: string): { label: string; color: string; bg: string } {
  switch (status) {
    case 'approved':
      return { label: 'อนุมัติแล้ว', color: 'text-emerald-700', bg: 'bg-emerald-100 border-emerald-300' };
    case 'rejected':
      return { label: 'ส่งกลับแก้ไข', color: 'text-rose-700', bg: 'bg-rose-100 border-rose-300' };
    case 'pending_deputy':
      return { label: 'รอรองผู้อำนวยการอนุมัติ', color: 'text-purple-700', bg: 'bg-purple-100 border-purple-300' };
    case 'pending_head':
    default:
      return { label: 'รอหัวหน้ากลุ่มสาระตรวจ', color: 'text-amber-700', bg: 'bg-amber-100 border-amber-300' };
  }
}

export function getSubjectGroupShortCode(id?: SubjectGroupId | string): string {
  switch (id) {
    case 'thai': return 'ทย';
    case 'math': return 'คณ';
    case 'science': return 'วช';
    case 'social': return 'สค';
    case 'health': return 'สพ';
    case 'art': return 'ศล';
    case 'career': return 'กอ';
    case 'foreign': return 'ตป';
    default: return 'วก';
  }
}

export function formatDocumentNumberPattern(
  pattern: string,
  running: number,
  paddingDigits: number = 3,
  subjectGroupId?: SubjectGroupId | string,
  yearBE: number = 2569
): string {
  const paddedRunning = String(running).padStart(paddingDigits, '0');
  const yearStr = String(yearBE);
  const yearShort = yearStr.slice(-2);
  const shortCode = getSubjectGroupShortCode(subjectGroupId);
  const monthNames = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  const currentMonth = monthNames[new Date().getMonth()] || 'ส.ค.';

  return pattern
    .replace(/\{running\}/g, paddedRunning)
    .replace(/\{ปีพศ\}/g, yearStr)
    .replace(/\{ปีพศสั้น\}/g, yearShort)
    .replace(/\{เดือน\}/g, currentMonth)
    .replace(/\{กลุ่มสาระย่อ\}/g, shortCode);
}

export function getThaiDateString(dateInput?: string | Date): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return '18 สิงหาคม 2569';
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const day = d.getDate();
  const month = thaiMonths[d.getMonth()];
  const year = d.getFullYear() + 543;
  return `${day} ${month} ${year}`;
}

