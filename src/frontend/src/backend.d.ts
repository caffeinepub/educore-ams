import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SchoolEvent {
    id: bigint;
    title: string;
    createdAt: bigint;
    description: string;
    eventDate: bigint;
    eventType: Variant_exam_meeting_holiday_activity;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface PublicSchoolSettings {
    primaryColor: string;
    razorpayKeyId: string;
    termStartDate: bigint;
    accentColor: string;
    termEndDate: bigint;
    academicYear: string;
    logoUrl: string;
    currentTerm: string;
    stripePublishableKey: string;
    address: string;
    principalName: string;
    phone: string;
    schoolName: string;
}
export interface SchoolSettings {
    primaryColor: string;
    razorpayKeyId: string;
    razorpayKeySecret: string;
    termStartDate: bigint;
    accentColor: string;
    stripeSecretKey: string;
    termEndDate: bigint;
    academicYear: string;
    logoUrl: string;
    currentTerm: string;
    stripePublishableKey: string;
    address: string;
    principalName: string;
    phone: string;
    schoolName: string;
}
export interface TimetableEntry {
    startTime: string;
    endTime: string;
    dayOfWeek: string;
    room: string;
    entryId: bigint;
    teacherId: bigint;
    courseId: bigint;
}
export interface Teacher {
    id: bigint;
    profileImageId?: string;
    subject: string;
    name: string;
    email: string;
}
export interface WebRTCCallRequest {
    id: bigint;
    status: string;
    studentId: bigint;
    offer: string;
    createdAt: bigint;
    answer: string;
    teacherId: bigint;
}
export interface Grade {
    studentId: bigint;
    gradedAt: string;
    gradeId: bigint;
    score: number;
    courseId: bigint;
    letterGrade: string;
    remarks: string;
}
export interface Course {
    title: string;
    description: string;
    teacherId: bigint;
    courseId: bigint;
}
export interface DisciplinaryRecord {
    id: bigint;
    studentId: bigint;
    description: string;
    recordedAt: bigint;
    recordedBy: string;
    actionTaken: string;
    incidentDate: bigint;
    incidentType: Variant_warning_counseling_expulsion_suspension;
}
export interface AdminProfile {
    profileImageId?: string;
    name: string;
    role: string;
    email: string;
}
export interface Reminder {
    id: bigint;
    title: string;
    isRead: boolean;
    sentAt: bigint;
    sentBy: string;
    reminderType: string;
    message: string;
    targetRole: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface StudyMaterial {
    id: bigint;
    title: string;
    description: string;
    resourceType: Variant_pdf_video_link_document;
    resourceUrl: string;
    courseId: bigint;
    uploadedAt: bigint;
    uploadedBy: bigint;
}
export interface Exam {
    totalMarks: bigint;
    title: string;
    examPaperType: string;
    venue: string;
    examPaperFileId?: string;
    examId: bigint;
    examDate: string;
    courseId: bigint;
}
export interface BorrowRecord {
    studentId: bigint;
    borrowDate: string;
    bookId: bigint;
    borrowId: bigint;
    returnDate: string;
    returned: boolean;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface ExamResult {
    id: bigint;
    studentId: bigint;
    maxScore: number;
    recordedAt: bigint;
    score: number;
    examId: bigint;
    remarks: string;
}
export interface AttendanceRecord {
    status: string;
    studentId: bigint;
    classDate: string;
    attendanceId: bigint;
}
export interface Assignment {
    title: string;
    dueDate: string;
    description: string;
    assignmentId: bigint;
    courseId: bigint;
}
export interface PaymentConfig {
    razorpayKeyId: string;
    razorpayKeySecret: string;
    stripeSecretKey: string;
    stripePublishableKey: string;
}
export interface Student {
    id: bigint;
    profileImageId?: string;
    classSection: string;
    name: string;
    email: string;
    grade: string;
}
export interface BrandingSettings {
    primaryColor: string;
    accentColor: string;
    logoUrl: string;
}
export interface Announcement {
    title: string;
    content: string;
    createdAt: string;
    courseId: bigint;
    announcementId: bigint;
}
export interface Fee {
    status: string;
    studentId: bigint;
    feeType: string;
    dueDate: string;
    paidDate?: string;
    amount: number;
    feeId: bigint;
}
export interface Book {
    id: bigint;
    title: string;
    availableCopies: bigint;
    isbn: string;
    author: string;
    totalCopies: bigint;
}
export interface AssignmentSubmission {
    content: string;
    studentId: bigint;
    submittedAt: bigint;
    fileType: string;
    fileId?: string;
    assignmentId: bigint;
    submissionId: bigint;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface BackupData {
    grades: Array<Grade>;
    students: Array<Student>;
    fees: Array<Fee>;
    borrowRecords: Array<BorrowRecord>;
    teachers: Array<Teacher>;
    exportedAt: bigint;
    attendanceRecords: Array<AttendanceRecord>;
    examResults: Array<ExamResult>;
    books: Array<Book>;
    parents: Array<Parent>;
}
export interface Notification {
    title: string;
    createdAt: string;
    message: string;
    targetRole: string;
    notificationId: bigint;
}
export interface Message {
    id: bigint;
    subject: string;
    body: string;
    isRead: boolean;
    sentAt: bigint;
    toRole: string;
    fromRole: string;
}
export interface Parent {
    id: bigint;
    profileImageId?: string;
    studentId: bigint;
    name: string;
    email: string;
    phone: string;
}
export interface UserProfile {
    linkedId?: bigint;
    name: string;
    role: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_exam_meeting_holiday_activity {
    exam = "exam",
    meeting = "meeting",
    holiday = "holiday",
    activity = "activity"
}
export enum Variant_pdf_video_link_document {
    pdf = "pdf",
    video = "video",
    link = "link",
    document_ = "document"
}
export enum Variant_warning_counseling_expulsion_suspension {
    warning = "warning",
    counseling = "counseling",
    expulsion = "expulsion",
    suspension = "suspension"
}
export interface backendInterface {
    addAnnouncement(courseId: bigint, title: string, content: string, createdAt: string): Promise<bigint>;
    addAssignment(courseId: bigint, title: string, description: string, dueDate: string): Promise<bigint>;
    addBook(title: string, author: string, isbn: string, totalCopies: bigint): Promise<bigint>;
    addCallRequest(studentId: bigint, teacherId: bigint, offer: string): Promise<bigint>;
    addCourse(title: string, description: string, teacherId: bigint): Promise<bigint>;
    addDisciplinaryRecord(studentId: bigint, incidentDate: bigint, incidentType: Variant_warning_counseling_expulsion_suspension, description: string, actionTaken: string, recordedBy: string): Promise<bigint>;
    addEvent(title: string, description: string, eventDate: bigint, eventType: Variant_exam_meeting_holiday_activity): Promise<bigint>;
    addExam(courseId: bigint, title: string, examDate: string, totalMarks: bigint, venue: string): Promise<bigint>;
    addExamResult(examId: bigint, studentId: bigint, score: number, maxScore: number, remarks: string): Promise<bigint>;
    addFee(studentId: bigint, amount: number, feeType: string, status: string, dueDate: string): Promise<bigint>;
    addGrade(studentId: bigint, courseId: bigint, score: number, letterGrade: string, remarks: string, gradedAt: string): Promise<bigint>;
    addNotification(targetRole: string, title: string, message: string, createdAt: string): Promise<bigint>;
    addParent(name: string, email: string, phone: string, studentId: bigint): Promise<bigint>;
    addReminder(title: string, message: string, reminderType: string, targetRole: string): Promise<bigint>;
    addStudent(name: string, email: string, grade: string, classSection: string): Promise<bigint>;
    addStudyMaterial(courseId: bigint, title: string, description: string, resourceUrl: string, resourceType: Variant_pdf_video_link_document, uploadedBy: bigint): Promise<bigint>;
    addTeacher(name: string, email: string, subject: string): Promise<bigint>;
    addTimetableEntry(courseId: bigint, teacherId: bigint, dayOfWeek: string, startTime: string, endTime: string, room: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    borrowBook(studentId: bigint, bookId: bigint, borrowDate: string, returnDate: string): Promise<bigint | null>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createCredential(username: string, hashedPassword: string, role: string, principalId: string): Promise<boolean>;
    deleteBook(id: bigint): Promise<boolean>;
    deleteCourse(id: bigint): Promise<boolean>;
    deleteCredential(username: string): Promise<boolean>;
    deleteDisciplinaryRecord(id: bigint): Promise<boolean>;
    deleteEvent(id: bigint): Promise<boolean>;
    deleteExam(examId: bigint): Promise<boolean>;
    deleteFee(feeId: bigint): Promise<boolean>;
    deleteGrade(gradeId: bigint): Promise<boolean>;
    deleteMessage(id: bigint): Promise<boolean>;
    deleteParent(id: bigint): Promise<boolean>;
    deleteStudent(id: bigint): Promise<boolean>;
    deleteStudyMaterial(id: bigint): Promise<boolean>;
    deleteTeacher(id: bigint): Promise<boolean>;
    deleteTimetableEntry(entryId: bigint): Promise<boolean>;
    editAttendanceRecord(attendanceId: bigint, newStatus: string, teacherId: bigint, date: string): Promise<boolean>;
    enrollStudentInCourse(studentId: bigint, courseId: bigint): Promise<boolean>;
    getAdminProfile(): Promise<AdminProfile | null>;
    getAnnouncements(): Promise<Array<Announcement>>;
    getAssignmentSubmissions(assignmentId: bigint): Promise<Array<AssignmentSubmission>>;
    getAssignments(): Promise<Array<Assignment>>;
    getAttendance(): Promise<Array<AttendanceRecord>>;
    getBackupData(): Promise<BackupData>;
    getBooks(): Promise<Array<Book>>;
    getBorrowRecords(): Promise<Array<BorrowRecord>>;
    getCallRequests(): Promise<Array<WebRTCCallRequest>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCourseAssignments(courseId: bigint): Promise<Array<Assignment>>;
    getCourseExams(courseId: bigint): Promise<Array<Exam>>;
    getCourseGrades(courseId: bigint): Promise<Array<Grade>>;
    getCourseStudents(courseId: bigint): Promise<Array<Student>>;
    getCourseStudyMaterials(courseId: bigint): Promise<Array<StudyMaterial>>;
    getCourseTimetable(courseId: bigint): Promise<Array<TimetableEntry>>;
    getCourses(): Promise<Array<Course>>;
    getCredential(username: string, hashedPassword: string): Promise<{
        role: string;
        principalId: string;
    } | null>;
    getDashboardStats(): Promise<{
        totalStudents: bigint;
        totalTeachers: bigint;
        totalBooks: bigint;
        totalCourses: bigint;
        activeBorrows: bigint;
    }>;
    getDisciplinaryRecords(): Promise<Array<DisciplinaryRecord>>;
    getEvents(): Promise<Array<SchoolEvent>>;
    getExamResults(): Promise<Array<ExamResult>>;
    getExams(): Promise<Array<Exam>>;
    getFees(): Promise<Array<Fee>>;
    getGrades(): Promise<Array<Grade>>;
    getMessages(): Promise<Array<Message>>;
    getMessagesByRole(role: string): Promise<Array<Message>>;
    getNotifications(): Promise<Array<Notification>>;
    getNotificationsByRole(role: string): Promise<Array<Notification>>;
    getParentById(id: bigint): Promise<Parent | null>;
    getParents(): Promise<Array<Parent>>;
    getReminders(): Promise<Array<Reminder>>;
    getSchoolSettings(): Promise<PublicSchoolSettings | null>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getStudent(id: bigint): Promise<Student | null>;
    getStudentAttendance(studentId: bigint): Promise<Array<AttendanceRecord>>;
    getStudentBorrows(studentId: bigint): Promise<Array<BorrowRecord>>;
    getStudentCourses(studentId: bigint): Promise<Array<Course>>;
    getStudentDisciplinaryRecords(studentId: bigint): Promise<Array<DisciplinaryRecord>>;
    getStudentExamResults(studentId: bigint): Promise<Array<ExamResult>>;
    getStudentFees(studentId: bigint): Promise<Array<Fee>>;
    getStudentGrades(studentId: bigint): Promise<Array<Grade>>;
    getStudentSubmissions(studentId: bigint): Promise<Array<AssignmentSubmission>>;
    getStudents(): Promise<Array<Student>>;
    getStudyMaterials(): Promise<Array<StudyMaterial>>;
    getSubmissions(): Promise<Array<AssignmentSubmission>>;
    getTeacher(id: bigint): Promise<Teacher | null>;
    getTeacherAttendanceEditCount(teacherId: bigint, date: string): Promise<bigint>;
    getTeachers(): Promise<Array<Teacher>>;
    getTimetable(): Promise<Array<TimetableEntry>>;
    getUnreadReminderCount(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listCredentials(): Promise<Array<{
        username: string;
        role: string;
    }>>;
    markAllRemindersRead(): Promise<void>;
    markAttendance(studentId: bigint, classDate: string, status: string): Promise<bigint>;
    markFeePaid(feeId: bigint, paidDate: string): Promise<boolean>;
    markMessageRead(id: bigint): Promise<boolean>;
    markReminderRead(id: bigint): Promise<boolean>;
    returnBook(borrowId: bigint): Promise<boolean>;
    saveAdminProfile(name: string, email: string, role: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    savePaymentConfig(config: PaymentConfig): Promise<void>;
    saveSchoolBranding(branding: BrandingSettings): Promise<void>;
    saveSchoolSettings(settings: SchoolSettings): Promise<void>;
    sendMessage(fromRole: string, toRole: string, subject: string, body: string): Promise<bigint>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    submitAssignment(assignmentId: bigint, studentId: bigint, content: string, fileId: string | null, fileType: string): Promise<bigint>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateAdminProfileImage(imageId: string): Promise<void>;
    updateCallRequest(id: bigint, answer: string, status: string): Promise<boolean>;
    updateCredentialPassword(username: string, newHashedPassword: string): Promise<boolean>;
    updateGrade(gradeId: bigint, studentId: bigint, courseId: bigint, score: number, letterGrade: string, remarks: string, gradedAt: string): Promise<boolean>;
    updateParent(id: bigint, name: string, email: string, phone: string, studentId: bigint): Promise<boolean>;
    updateParentProfileImage(id: bigint, imageId: string): Promise<boolean>;
    updateStudent(id: bigint, name: string, email: string, grade: string, classSection: string): Promise<boolean>;
    updateStudentProfileImage(id: bigint, imageId: string): Promise<boolean>;
    updateTeacher(id: bigint, name: string, email: string, subject: string): Promise<boolean>;
    updateTeacherProfileImage(id: bigint, imageId: string): Promise<boolean>;
}
