import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Text "mo:base/Text";
import Array "mo:base/Array";
import Nat "mo:base/Nat";
import Principal "mo:base/Principal";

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

  public type Grade = {
    gradeId: Nat;
    studentId: Nat;
    courseId: Nat;
    score: Float;
    letterGrade: Text;
    remarks: Text;
    gradedAt: Text;
  };

  public type Exam = {
    examId: Nat;
    courseId: Nat;
    title: Text;
    examDate: Text;
    totalMarks: Nat;
    venue: Text;
  };

  public type Fee = {
    feeId: Nat;
    studentId: Nat;
    amount: Float;
    feeType: Text;
    status: Text;
    dueDate: Text;
    paidDate: ?Text;
  };

  public type TimetableEntry = {
    entryId: Nat;
    courseId: Nat;
    teacherId: Nat;
    dayOfWeek: Text;
    startTime: Text;
    endTime: Text;
    room: Text;
  };

  public type Notification = {
    notificationId: Nat;
    targetRole: Text;
    title: Text;
    message: Text;
    createdAt: Text;
  };

  public type AssignmentSubmission = {
    submissionId: Nat;
    assignmentId: Nat;
    studentId: Nat;
    submittedAt: Text;
    note: Text;
  };

  public type UserProfile = {
    name: Text;
    role: Text;
    linkedId: ?Nat;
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
  var grades: [Grade] = [];
  var exams: [Exam] = [];
  var fees: [Fee] = [];
  var timetable: [TimetableEntry] = [];
  var notifications: [Notification] = [];
  var submissions: [AssignmentSubmission] = [];
  var userProfiles: [(Principal, UserProfile)] = [];

  var nextStudentId: Nat = 1;
  var nextTeacherId: Nat = 1;
  var nextBookId: Nat = 1;
  var nextBorrowId: Nat = 1;
  var nextAttendanceId: Nat = 1;
  var nextCourseId: Nat = 1;
  var nextAssignmentId: Nat = 1;
  var nextAnnouncementId: Nat = 1;
  var nextGradeId: Nat = 1;
  var nextExamId: Nat = 1;
  var nextFeeId: Nat = 1;
  var nextTimetableId: Nat = 1;
  var nextNotificationId: Nat = 1;
  var nextSubmissionId: Nat = 1;

  // ---- User Profiles ----
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    let found = Array.find(userProfiles, func(p: (Principal, UserProfile)) : Bool { p.0 == caller });
    switch (found) { case null { null }; case (?p) { ?p.1 } }
  };

  public query ({ caller }) func getUserProfile(user: Principal) : async ?UserProfile {
    let found = Array.find(userProfiles, func(p: (Principal, UserProfile)) : Bool { p.0 == user });
    switch (found) { case null { null }; case (?p) { ?p.1 } }
  };

  public shared ({ caller }) func saveCallerUserProfile(profile: UserProfile) : async () {
    userProfiles := Array.filter(userProfiles, func(p: (Principal, UserProfile)) : Bool { p.0 != caller });
    userProfiles := Array.append(userProfiles, [(caller, profile)]);
  };

  // ---- Students ----
  public func addStudent(name: Text, email: Text, grade: Text, classSection: Text) : async Nat {
    let id = nextStudentId;
    nextStudentId += 1;
    let s: Student = { id; name; email; grade; classSection; profileImageId = null };
    students := Array.append(students, [s]);
    id
  };

  public query func getStudents() : async [Student] { students };

  public query func getStudent(id: Nat) : async ?Student {
    Array.find(students, func(s: Student) : Bool { s.id == id })
  };

  public func updateStudent(id: Nat, name: Text, email: Text, grade: Text, classSection: Text) : async Bool {
    let found = Array.find(students, func(s: Student) : Bool { s.id == id });
    students := Array.map(students, func(s: Student) : Student {
      if (s.id == id) { { id; name; email; grade; classSection; profileImageId = s.profileImageId } } else { s }
    });
    found != null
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

  public query func getTeachers() : async [Teacher] { teachers };

  public query func getTeacher(id: Nat) : async ?Teacher {
    Array.find(teachers, func(t: Teacher) : Bool { t.id == id })
  };

  public func updateTeacher(id: Nat, name: Text, email: Text, subject: Text) : async Bool {
    let found = Array.find(teachers, func(t: Teacher) : Bool { t.id == id });
    teachers := Array.map(teachers, func(t: Teacher) : Teacher {
      if (t.id == id) { { id; name; email; subject; profileImageId = t.profileImageId } } else { t }
    });
    found != null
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

  public query func getBooks() : async [Book] { books };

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
        if (b.availableCopies == 0) { null } else {
          books := Array.map(books, func(bk: Book) : Book {
            if (bk.id == bookId) { { bk with availableCopies = bk.availableCopies - 1 } } else { bk }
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
        if (r.returned) { false } else {
          books := Array.map(books, func(b: Book) : Book {
            if (b.id == r.bookId) { { b with availableCopies = b.availableCopies + 1 } } else { b }
          });
          borrowRecords := Array.map(borrowRecords, func(br: BorrowRecord) : BorrowRecord {
            if (br.borrowId == borrowId) { { br with returned = true } } else { br }
          });
          true
        }
      }
    }
  };

  public query func getBorrowRecords() : async [BorrowRecord] { borrowRecords };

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

  public query func getAttendance() : async [AttendanceRecord] { attendanceRecords };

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

  public query func getCourses() : async [Course] { courses };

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

  public query func getAssignments() : async [Assignment] { assignments };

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

  public query func getAnnouncements() : async [Announcement] { announcements };

  // ---- Enrollments ----
  public func enrollStudentInCourse(studentId: Nat, courseId: Nat) : async Bool {
    let exists = Array.find(enrollments, func(e: (Nat, Nat)) : Bool { e.0 == studentId and e.1 == courseId });
    if (exists != null) { false } else {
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
    { totalStudents = students.size(); totalTeachers = teachers.size(); totalBooks = books.size(); totalCourses = courses.size(); activeBorrows }
  };

  // ---- Grades ----
  public func addGrade(studentId: Nat, courseId: Nat, score: Float, letterGrade: Text, remarks: Text, gradedAt: Text) : async Nat {
    let id = nextGradeId;
    nextGradeId += 1;
    let g: Grade = { gradeId = id; studentId; courseId; score; letterGrade; remarks; gradedAt };
    grades := Array.append(grades, [g]);
    id
  };

  public query func getGrades() : async [Grade] { grades };

  public query func getStudentGrades(studentId: Nat) : async [Grade] {
    Array.filter(grades, func(g: Grade) : Bool { g.studentId == studentId })
  };

  public query func getCourseGrades(courseId: Nat) : async [Grade] {
    Array.filter(grades, func(g: Grade) : Bool { g.courseId == courseId })
  };

  public func updateGrade(gradeId: Nat, studentId: Nat, courseId: Nat, score: Float, letterGrade: Text, remarks: Text, gradedAt: Text) : async Bool {
    let found = Array.find(grades, func(g: Grade) : Bool { g.gradeId == gradeId });
    grades := Array.map(grades, func(g: Grade) : Grade {
      if (g.gradeId == gradeId) { { gradeId; studentId; courseId; score; letterGrade; remarks; gradedAt } } else { g }
    });
    found != null
  };

  public func deleteGrade(gradeId: Nat) : async Bool {
    let before = grades.size();
    grades := Array.filter(grades, func(g: Grade) : Bool { g.gradeId != gradeId });
    grades.size() < before
  };

  // ---- Exams ----
  public func addExam(courseId: Nat, title: Text, examDate: Text, totalMarks: Nat, venue: Text) : async Nat {
    let id = nextExamId;
    nextExamId += 1;
    let e: Exam = { examId = id; courseId; title; examDate; totalMarks; venue };
    exams := Array.append(exams, [e]);
    id
  };

  public query func getExams() : async [Exam] { exams };

  public query func getCourseExams(courseId: Nat) : async [Exam] {
    Array.filter(exams, func(e: Exam) : Bool { e.courseId == courseId })
  };

  public func deleteExam(examId: Nat) : async Bool {
    let before = exams.size();
    exams := Array.filter(exams, func(e: Exam) : Bool { e.examId != examId });
    exams.size() < before
  };

  // ---- Fees ----
  public func addFee(studentId: Nat, amount: Float, feeType: Text, status: Text, dueDate: Text) : async Nat {
    let id = nextFeeId;
    nextFeeId += 1;
    let f: Fee = { feeId = id; studentId; amount; feeType; status; dueDate; paidDate = null };
    fees := Array.append(fees, [f]);
    id
  };

  public query func getFees() : async [Fee] { fees };

  public query func getStudentFees(studentId: Nat) : async [Fee] {
    Array.filter(fees, func(f: Fee) : Bool { f.studentId == studentId })
  };

  public func markFeePaid(feeId: Nat, paidDate: Text) : async Bool {
    let found = Array.find(fees, func(f: Fee) : Bool { f.feeId == feeId });
    fees := Array.map(fees, func(f: Fee) : Fee {
      if (f.feeId == feeId) { { f with status = "paid"; paidDate = ?paidDate } } else { f }
    });
    found != null
  };

  public func deleteFee(feeId: Nat) : async Bool {
    let before = fees.size();
    fees := Array.filter(fees, func(f: Fee) : Bool { f.feeId != feeId });
    fees.size() < before
  };

  // ---- Timetable ----
  public func addTimetableEntry(courseId: Nat, teacherId: Nat, dayOfWeek: Text, startTime: Text, endTime: Text, room: Text) : async Nat {
    let id = nextTimetableId;
    nextTimetableId += 1;
    let entry: TimetableEntry = { entryId = id; courseId; teacherId; dayOfWeek; startTime; endTime; room };
    timetable := Array.append(timetable, [entry]);
    id
  };

  public query func getTimetable() : async [TimetableEntry] { timetable };

  public query func getCourseTimetable(courseId: Nat) : async [TimetableEntry] {
    Array.filter(timetable, func(t: TimetableEntry) : Bool { t.courseId == courseId })
  };

  public func deleteTimetableEntry(entryId: Nat) : async Bool {
    let before = timetable.size();
    timetable := Array.filter(timetable, func(t: TimetableEntry) : Bool { t.entryId != entryId });
    timetable.size() < before
  };

  // ---- Notifications ----
  public func addNotification(targetRole: Text, title: Text, message: Text, createdAt: Text) : async Nat {
    let id = nextNotificationId;
    nextNotificationId += 1;
    let n: Notification = { notificationId = id; targetRole; title; message; createdAt };
    notifications := Array.append(notifications, [n]);
    id
  };

  public query func getNotifications() : async [Notification] { notifications };

  public query func getNotificationsByRole(role: Text) : async [Notification] {
    Array.filter(notifications, func(n: Notification) : Bool { n.targetRole == role or n.targetRole == "All" })
  };

  // ---- Assignment Submissions ----
  public func submitAssignment(assignmentId: Nat, studentId: Nat, submittedAt: Text, note: Text) : async Nat {
    let id = nextSubmissionId;
    nextSubmissionId += 1;
    let sub: AssignmentSubmission = { submissionId = id; assignmentId; studentId; submittedAt; note };
    submissions := Array.append(submissions, [sub]);
    id
  };

  public query func getSubmissions() : async [AssignmentSubmission] { submissions };

  public query func getAssignmentSubmissions(assignmentId: Nat) : async [AssignmentSubmission] {
    Array.filter(submissions, func(s: AssignmentSubmission) : Bool { s.assignmentId == assignmentId })
  };

  public query func getStudentSubmissions(studentId: Nat) : async [AssignmentSubmission] {
    Array.filter(submissions, func(s: AssignmentSubmission) : Bool { s.studentId == studentId })
  };
};
