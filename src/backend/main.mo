import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Text "mo:base/Text";
import Array "mo:base/Array";
import Nat "mo:base/Nat";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // ---- Types ----
  public type Student = {
    id: Nat;
    name: Text;
    email: Text;
    grade: Text;
    classSection: Text;
    profileImageId: ?Text;
  };

  public type Teacher = {
    id: Nat;
    name: Text;
    email: Text;
    subject: Text;
    profileImageId: ?Text;
  };

  public type Book = {
    id: Nat;
    title: Text;
    author: Text;
    isbn: Text;
    totalCopies: Nat;
    availableCopies: Nat;
  };

  public type BorrowRecord = {
    borrowId: Nat;
    studentId: Nat;
    bookId: Nat;
    borrowDate: Text;
    returnDate: Text;
    returned: Bool;
  };

  public type AttendanceRecord = {
    attendanceId: Nat;
    studentId: Nat;
    classDate: Text;
    status: Text;
  };

  public type Course = {
    courseId: Nat;
    title: Text;
    description: Text;
    teacherId: Nat;
  };

  public type Assignment = {
    assignmentId: Nat;
    courseId: Nat;
    title: Text;
    description: Text;
    dueDate: Text;
  };

  public type Announcement = {
    announcementId: Nat;
    courseId: Nat;
    title: Text;
    content: Text;
    createdAt: Text;
  };

  // ---- State ----
  var students: [Student] = [];
  var teachers: [Teacher] = [];
  var books: [Book] = [];
  var borrowRecords: [BorrowRecord] = [];
  var attendanceRecords: [AttendanceRecord] = [];
  var courses: [Course] = [];
  var assignments: [Assignment] = [];
  var announcements: [Announcement] = [];
  var enrollments: [(Nat, Nat)] = [];

  var nextStudentId: Nat = 1;
  var nextTeacherId: Nat = 1;
  var nextBookId: Nat = 1;
  var nextBorrowId: Nat = 1;
  var nextAttendanceId: Nat = 1;
  var nextCourseId: Nat = 1;
  var nextAssignmentId: Nat = 1;
  var nextAnnouncementId: Nat = 1;

  // ---- Students ----
  public func addStudent(name: Text, email: Text, grade: Text, classSection: Text) : async Nat {
    let id = nextStudentId;
    nextStudentId += 1;
    let s: Student = { id; name; email; grade; classSection; profileImageId = null };
    students := Array.append(students, [s]);
    id
  };

  public query func getStudents() : async [Student] {
    students
  };

  public query func getStudent(id: Nat) : async ?Student {
    Array.find(students, func(s: Student) : Bool { s.id == id })
  };

  public func updateStudent(id: Nat, name: Text, email: Text, grade: Text, classSection: Text) : async Bool {
    let updated = Array.map(students, func(s: Student) : Student {
      if (s.id == id) { { id; name; email; grade; classSection; profileImageId = s.profileImageId } }
      else { s }
    });
    let changed = Array.find(students, func(s: Student) : Bool { s.id == id });
    students := updated;
    changed != null
  };

  public func deleteStudent(id: Nat) : async Bool {
    let before = students.size();
    students := Array.filter(students, func(s: Student) : Bool { s.id != id });
    students.size() < before
  };

  // ---- Teachers ----
  public func addTeacher(name: Text, email: Text, subject: Text) : async Nat {
    let id = nextTeacherId;
    nextTeacherId += 1;
    let t: Teacher = { id; name; email; subject; profileImageId = null };
    teachers := Array.append(teachers, [t]);
    id
  };

  public query func getTeachers() : async [Teacher] {
    teachers
  };

  public query func getTeacher(id: Nat) : async ?Teacher {
    Array.find(teachers, func(t: Teacher) : Bool { t.id == id })
  };

  public func updateTeacher(id: Nat, name: Text, email: Text, subject: Text) : async Bool {
    let updated = Array.map(teachers, func(t: Teacher) : Teacher {
      if (t.id == id) { { id; name; email; subject; profileImageId = t.profileImageId } }
      else { t }
    });
    teachers := updated;
    true
  };

  public func deleteTeacher(id: Nat) : async Bool {
    let before = teachers.size();
    teachers := Array.filter(teachers, func(t: Teacher) : Bool { t.id != id });
    teachers.size() < before
  };

  // ---- Books ----
  public func addBook(title: Text, author: Text, isbn: Text, totalCopies: Nat) : async Nat {
    let id = nextBookId;
    nextBookId += 1;
    let b: Book = { id; title; author; isbn; totalCopies; availableCopies = totalCopies };
    books := Array.append(books, [b]);
    id
  };

  public query func getBooks() : async [Book] {
    books
  };

  public func deleteBook(id: Nat) : async Bool {
    let before = books.size();
    books := Array.filter(books, func(b: Book) : Bool { b.id != id });
    books.size() < before
  };

  public func borrowBook(studentId: Nat, bookId: Nat, borrowDate: Text, returnDate: Text) : async ?Nat {
    let book = Array.find(books, func(b: Book) : Bool { b.id == bookId });
    switch (book) {
      case null { null };
      case (?b) {
        if (b.availableCopies == 0) { null }
        else {
          books := Array.map(books, func(bk: Book) : Book {
            if (bk.id == bookId) { { bk with availableCopies = bk.availableCopies - 1 } }
            else { bk }
          });
          let bid = nextBorrowId;
          nextBorrowId += 1;
          let rec: BorrowRecord = { borrowId = bid; studentId; bookId; borrowDate; returnDate; returned = false };
          borrowRecords := Array.append(borrowRecords, [rec]);
          ?bid
        }
      }
    }
  };

  public func returnBook(borrowId: Nat) : async Bool {
    let rec = Array.find(borrowRecords, func(r: BorrowRecord) : Bool { r.borrowId == borrowId });
    switch (rec) {
      case null { false };
      case (?r) {
        if (r.returned) { false }
        else {
          books := Array.map(books, func(b: Book) : Book {
            if (b.id == r.bookId) { { b with availableCopies = b.availableCopies + 1 } }
            else { b }
          });
          borrowRecords := Array.map(borrowRecords, func(br: BorrowRecord) : BorrowRecord {
            if (br.borrowId == borrowId) { { br with returned = true } }
            else { br }
          });
          true
        }
      }
    }
  };

  public query func getBorrowRecords() : async [BorrowRecord] {
    borrowRecords
  };

  public query func getStudentBorrows(studentId: Nat) : async [BorrowRecord] {
    Array.filter(borrowRecords, func(r: BorrowRecord) : Bool { r.studentId == studentId })
  };

  // ---- Attendance ----
  public func markAttendance(studentId: Nat, classDate: Text, status: Text) : async Nat {
    let id = nextAttendanceId;
    nextAttendanceId += 1;
    let rec: AttendanceRecord = { attendanceId = id; studentId; classDate; status };
    attendanceRecords := Array.append(attendanceRecords, [rec]);
    id
  };

  public query func getAttendance() : async [AttendanceRecord] {
    attendanceRecords
  };

  public query func getStudentAttendance(studentId: Nat) : async [AttendanceRecord] {
    Array.filter(attendanceRecords, func(r: AttendanceRecord) : Bool { r.studentId == studentId })
  };

  // ---- Courses ----
  public func addCourse(title: Text, description: Text, teacherId: Nat) : async Nat {
    let id = nextCourseId;
    nextCourseId += 1;
    let c: Course = { courseId = id; title; description; teacherId };
    courses := Array.append(courses, [c]);
    id
  };

  public query func getCourses() : async [Course] {
    courses
  };

  public func deleteCourse(id: Nat) : async Bool {
    let before = courses.size();
    courses := Array.filter(courses, func(c: Course) : Bool { c.courseId != id });
    courses.size() < before
  };

  // ---- Assignments ----
  public func addAssignment(courseId: Nat, title: Text, description: Text, dueDate: Text) : async Nat {
    let id = nextAssignmentId;
    nextAssignmentId += 1;
    let a: Assignment = { assignmentId = id; courseId; title; description; dueDate };
    assignments := Array.append(assignments, [a]);
    id
  };

  public query func getAssignments() : async [Assignment] {
    assignments
  };

  public query func getCourseAssignments(courseId: Nat) : async [Assignment] {
    Array.filter(assignments, func(a: Assignment) : Bool { a.courseId == courseId })
  };

  // ---- Announcements ----
  public func addAnnouncement(courseId: Nat, title: Text, content: Text, createdAt: Text) : async Nat {
    let id = nextAnnouncementId;
    nextAnnouncementId += 1;
    let ann: Announcement = { announcementId = id; courseId; title; content; createdAt };
    announcements := Array.append(announcements, [ann]);
    id
  };

  public query func getAnnouncements() : async [Announcement] {
    announcements
  };

  // ---- Enrollments ----
  public func enrollStudent(studentId: Nat, courseId: Nat) : async Bool {
    let exists = Array.find(enrollments, func(e: (Nat, Nat)) : Bool { e.0 == studentId and e.1 == courseId });
    if (exists != null) { false }
    else {
      enrollments := Array.append(enrollments, [(studentId, courseId)]);
      true
    }
  };

  public query func getStudentCourses(studentId: Nat) : async [Course] {
    let courseIds = Array.map(
      Array.filter(enrollments, func(e: (Nat, Nat)) : Bool { e.0 == studentId }),
      func(e: (Nat, Nat)) : Nat { e.1 }
    );
    Array.filter(courses, func(c: Course) : Bool {
      Array.find(courseIds, func(cid: Nat) : Bool { cid == c.courseId }) != null
    })
  };

  public query func getCourseStudents(courseId: Nat) : async [Student] {
    let studentIds = Array.map(
      Array.filter(enrollments, func(e: (Nat, Nat)) : Bool { e.1 == courseId }),
      func(e: (Nat, Nat)) : Nat { e.0 }
    );
    Array.filter(students, func(s: Student) : Bool {
      Array.find(studentIds, func(sid: Nat) : Bool { sid == s.id }) != null
    })
  };

  // ---- Stats ----
  public query func getDashboardStats() : async {
    totalStudents: Nat;
    totalTeachers: Nat;
    totalBooks: Nat;
    totalCourses: Nat;
    activeBorrows: Nat;
  } {
    let activeBorrows = Array.filter(borrowRecords, func(r: BorrowRecord) : Bool { not r.returned }).size();
    {
      totalStudents = students.size();
      totalTeachers = teachers.size();
      totalBooks = books.size();
      totalCourses = courses.size();
      activeBorrows;
    }
  };
};
