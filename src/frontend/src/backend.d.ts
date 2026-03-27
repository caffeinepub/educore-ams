import type { Principal } from "@icp-sdk/core/principal";

export interface Student {
    id: bigint;
    name: string;
    email: string;
    grade: string;
    classSection: string;
    profileImageId?: string;
}
export interface Teacher {
    id: bigint;
    name: string;
    email: string;
    subject: string;
    profileImageId?: string;
}
export interface Book {
    id: bigint;
    title: string;
    author: string;
    isbn: string;
    totalCopies: bigint;
    availableCopies: bigint;
}
export interface BorrowRecord {
    borrowId: bigint;
    studentId: bigint;
    bookId: bigint;
    borrowDate: string;
    returnDate: string;
    returned: boolean;
}
export interface AttendanceRecord {
    attendanceId: bigint;
    studentId: bigint;
    classDate: string;
    status: string;
}
export interface Course {
    courseId: bigint;
    title: string;
    description: string;
    teacherId: bigint;
}
export interface Assignment {
    assignmentId: bigint;
    courseId: bigint;
    title: string;
    description: string;
    dueDate: string;
}
export interface Announcement {
    announcementId: bigint;
    courseId: bigint;
    title: string;
    content: string;
    createdAt: string;
}
export interface Grade {
    gradeId: bigint;
    studentId: bigint;
    courseId: bigint;
    score: number;
    letterGrade: string;
    remarks: string;
    gradedAt: string;
}
export interface Exam {
    examId: bigint;
    courseId: bigint;
    title: string;
    examDate: string;
    totalMarks: bigint;
    venue: string;
}
export interface Fee {
    feeId: bigint;
    studentId: bigint;
    amount: number;
    feeType: string;
    status: string;
    dueDate: string;
    paidDate?: string;
}
export interface TimetableEntry {
    entryId: bigint;
    courseId: bigint;
    teacherId: bigint;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    room: string;
}
export interface Notification {
    notificationId: bigint;
    targetRole: string;
    title: string;
    message: string;
    createdAt: string;
}
export interface AssignmentSubmission {
    submissionId: bigint;
    assignmentId: bigint;
    studentId: bigint;
    submittedAt: string;
    note: string;
}
export interface UserProfile {
    name: string;
    role: string;
    linkedId?: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface DashboardStats {
    totalStudents: bigint;
    totalTeachers: bigint;
    totalBooks: bigint;
    totalCourses: bigint;
    activeBorrows: bigint;
}
export interface backendInterface {
    // Auth (from MixinAuthorization)
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    isCallerAdmin(): Promise<boolean>;
    // User Profiles
    getCallerUserProfile(): Promise<UserProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    // Students
    addStudent(name: string, email: string, grade: string, classSection: string): Promise<bigint>;
    getStudents(): Promise<Student[]>;
    getStudent(id: bigint): Promise<Student | null>;
    updateStudent(id: bigint, name: string, email: string, grade: string, classSection: string): Promise<boolean>;
    deleteStudent(id: bigint): Promise<boolean>;
    // Teachers
    addTeacher(name: string, email: string, subject: string): Promise<bigint>;
    getTeachers(): Promise<Teacher[]>;
    getTeacher(id: bigint): Promise<Teacher | null>;
    updateTeacher(id: bigint, name: string, email: string, subject: string): Promise<boolean>;
    deleteTeacher(id: bigint): Promise<boolean>;
    // Books
    addBook(title: string, author: string, isbn: string, totalCopies: bigint): Promise<bigint>;
    getBooks(): Promise<Book[]>;
    deleteBook(id: bigint): Promise<boolean>;
    borrowBook(studentId: bigint, bookId: bigint, borrowDate: string, returnDate: string): Promise<bigint | null>;
    returnBook(borrowId: bigint): Promise<boolean>;
    getBorrowRecords(): Promise<BorrowRecord[]>;
    getStudentBorrows(studentId: bigint): Promise<BorrowRecord[]>;
    // Attendance
    markAttendance(studentId: bigint, classDate: string, status: string): Promise<bigint>;
    getAttendance(): Promise<AttendanceRecord[]>;
    getStudentAttendance(studentId: bigint): Promise<AttendanceRecord[]>;
    // Courses
    addCourse(title: string, description: string, teacherId: bigint): Promise<bigint>;
    getCourses(): Promise<Course[]>;
    deleteCourse(id: bigint): Promise<boolean>;
    enrollStudentInCourse(studentId: bigint, courseId: bigint): Promise<boolean>;
    getStudentCourses(studentId: bigint): Promise<Course[]>;
    getCourseStudents(courseId: bigint): Promise<Student[]>;
    // Assignments
    addAssignment(courseId: bigint, title: string, description: string, dueDate: string): Promise<bigint>;
    getAssignments(): Promise<Assignment[]>;
    getCourseAssignments(courseId: bigint): Promise<Assignment[]>;
    // Announcements
    addAnnouncement(courseId: bigint, title: string, content: string, createdAt: string): Promise<bigint>;
    getAnnouncements(): Promise<Announcement[]>;
    // Stats
    getDashboardStats(): Promise<DashboardStats>;
    // Grades
    addGrade(studentId: bigint, courseId: bigint, score: number, letterGrade: string, remarks: string, gradedAt: string): Promise<bigint>;
    getGrades(): Promise<Grade[]>;
    getStudentGrades(studentId: bigint): Promise<Grade[]>;
    getCourseGrades(courseId: bigint): Promise<Grade[]>;
    updateGrade(gradeId: bigint, studentId: bigint, courseId: bigint, score: number, letterGrade: string, remarks: string, gradedAt: string): Promise<boolean>;
    deleteGrade(gradeId: bigint): Promise<boolean>;
    // Exams
    addExam(courseId: bigint, title: string, examDate: string, totalMarks: bigint, venue: string): Promise<bigint>;
    getExams(): Promise<Exam[]>;
    getCourseExams(courseId: bigint): Promise<Exam[]>;
    deleteExam(examId: bigint): Promise<boolean>;
    // Fees
    addFee(studentId: bigint, amount: number, feeType: string, status: string, dueDate: string): Promise<bigint>;
    getFees(): Promise<Fee[]>;
    getStudentFees(studentId: bigint): Promise<Fee[]>;
    markFeePaid(feeId: bigint, paidDate: string): Promise<boolean>;
    deleteFee(feeId: bigint): Promise<boolean>;
    // Timetable
    addTimetableEntry(courseId: bigint, teacherId: bigint, dayOfWeek: string, startTime: string, endTime: string, room: string): Promise<bigint>;
    getTimetable(): Promise<TimetableEntry[]>;
    getCourseTimetable(courseId: bigint): Promise<TimetableEntry[]>;
    deleteTimetableEntry(entryId: bigint): Promise<boolean>;
    // Notifications
    addNotification(targetRole: string, title: string, message: string, createdAt: string): Promise<bigint>;
    getNotifications(): Promise<Notification[]>;
    getNotificationsByRole(role: string): Promise<Notification[]>;
    // Submissions
    submitAssignment(assignmentId: bigint, studentId: bigint, submittedAt: string, note: string): Promise<bigint>;
    getSubmissions(): Promise<AssignmentSubmission[]>;
    getAssignmentSubmissions(assignmentId: bigint): Promise<AssignmentSubmission[]>;
    getStudentSubmissions(studentId: bigint): Promise<AssignmentSubmission[]>;
}
