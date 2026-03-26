import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface Student {
    id: bigint;
    name: string;
    email: string;
    grade: string;
    classSection: string;
    profileImageId: Option<string>;
}
export interface Teacher {
    id: bigint;
    name: string;
    email: string;
    subject: string;
    profileImageId: Option<string>;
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
export interface DashboardStats {
    totalStudents: bigint;
    totalTeachers: bigint;
    totalBooks: bigint;
    totalCourses: bigint;
    activeBorrows: bigint;
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    isCallerAdmin(): Promise<boolean>;
    addStudent(name: string, email: string, grade: string, classSection: string): Promise<bigint>;
    getStudents(): Promise<Student[]>;
    getStudent(id: bigint): Promise<Option<Student>>;
    updateStudent(id: bigint, name: string, email: string, grade: string, classSection: string): Promise<boolean>;
    deleteStudent(id: bigint): Promise<boolean>;
    addTeacher(name: string, email: string, subject: string): Promise<bigint>;
    getTeachers(): Promise<Teacher[]>;
    getTeacher(id: bigint): Promise<Option<Teacher>>;
    updateTeacher(id: bigint, name: string, email: string, subject: string): Promise<boolean>;
    deleteTeacher(id: bigint): Promise<boolean>;
    addBook(title: string, author: string, isbn: string, totalCopies: bigint): Promise<bigint>;
    getBooks(): Promise<Book[]>;
    deleteBook(id: bigint): Promise<boolean>;
    borrowBook(studentId: bigint, bookId: bigint, borrowDate: string, returnDate: string): Promise<Option<bigint>>;
    returnBook(borrowId: bigint): Promise<boolean>;
    getBorrowRecords(): Promise<BorrowRecord[]>;
    getStudentBorrows(studentId: bigint): Promise<BorrowRecord[]>;
    markAttendance(studentId: bigint, classDate: string, status: string): Promise<bigint>;
    getAttendance(): Promise<AttendanceRecord[]>;
    getStudentAttendance(studentId: bigint): Promise<AttendanceRecord[]>;
    addCourse(title: string, description: string, teacherId: bigint): Promise<bigint>;
    getCourses(): Promise<Course[]>;
    deleteCourse(id: bigint): Promise<boolean>;
    addAssignment(courseId: bigint, title: string, description: string, dueDate: string): Promise<bigint>;
    getAssignments(): Promise<Assignment[]>;
    getCourseAssignments(courseId: bigint): Promise<Assignment[]>;
    addAnnouncement(courseId: bigint, title: string, content: string, createdAt: string): Promise<bigint>;
    getAnnouncements(): Promise<Announcement[]>;
    enrollStudent(studentId: bigint, courseId: bigint): Promise<boolean>;
    getStudentCourses(studentId: bigint): Promise<Course[]>;
    getCourseStudents(courseId: bigint): Promise<Student[]>;
    getDashboardStats(): Promise<DashboardStats>;
}
