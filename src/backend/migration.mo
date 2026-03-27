import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";

module {
  type OldStudent = {
    id : Nat;
    name : Text;
    email : Text;
    grade : Text;
    classSection : Text;
    profileImageId : ?Text;
  };

  type OldTeacher = {
    id : Nat;
    name : Text;
    email : Text;
    subject : Text;
    profileImageId : ?Text;
  };

  type OldBook = {
    id : Nat;
    title : Text;
    author : Text;
    isbn : Text;
    totalCopies : Nat;
    availableCopies : Nat;
  };

  type OldBorrowRecord = {
    borrowId : Nat;
    studentId : Nat;
    bookId : Nat;
    borrowDate : Text;
    returnDate : Text;
    returned : Bool;
  };

  type OldAttendanceRecord = {
    attendanceId : Nat;
    studentId : Nat;
    classDate : Text;
    status : Text;
  };

  type OldCourse = {
    courseId : Nat;
    title : Text;
    description : Text;
    teacherId : Nat;
  };

  type OldAssignment = {
    assignmentId : Nat;
    courseId : Nat;
    title : Text;
    description : Text;
    dueDate : Text;
  };

  type OldAnnouncement = {
    announcementId : Nat;
    courseId : Nat;
    title : Text;
    content : Text;
    createdAt : Text;
  };

  type OldActor = {
    nextStudentId : Nat;
    nextTeacherId : Nat;
    nextBookId : Nat;
    nextBorrowId : Nat;
    nextAttendanceId : Nat;
    nextCourseId : Nat;
    nextAssignmentId : Nat;
    nextAnnouncementId : Nat;
    students : Map.Map<Nat, OldStudent>;
    teachers : Map.Map<Nat, OldTeacher>;
    books : Map.Map<Nat, OldBook>;
    borrowRecords : Map.Map<Nat, OldBorrowRecord>;
    attendanceRecords : Map.Map<Nat, OldAttendanceRecord>;
    courses : Map.Map<Nat, OldCourse>;
    assignments : Map.Map<Nat, OldAssignment>;
    announcements : Map.Map<Nat, OldAnnouncement>;
    enrollments : Map.Map<Nat, [Nat]>;
  };

  public type Grade = {
    gradeId : Nat;
    studentId : Nat;
    courseId : Nat;
    score : Float;
    letterGrade : Text;
    remarks : Text;
    gradedAt : Text;
  };

  public type Exam = {
    examId : Nat;
    courseId : Nat;
    title : Text;
    examDate : Text;
    totalMarks : Nat;
    venue : Text;
  };

  public type Fee = {
    feeId : Nat;
    studentId : Nat;
    amount : Float;
    feeType : Text;
    status : Text;
    dueDate : Text;
    paidDate : ?Text;
  };

  public type TimetableEntry = {
    entryId : Nat;
    courseId : Nat;
    teacherId : Nat;
    dayOfWeek : Text;
    startTime : Text;
    endTime : Text;
    room : Text;
  };

  public type Notification = {
    notificationId : Nat;
    targetRole : Text;
    title : Text;
    message : Text;
    createdAt : Text;
  };

  public type AssignmentSubmission = {
    submissionId : Nat;
    assignmentId : Nat;
    studentId : Nat;
    submittedAt : Text;
    note : Text;
  };

  type NewActor = {
    nextStudentId : Nat;
    nextTeacherId : Nat;
    nextBookId : Nat;
    nextBorrowId : Nat;
    nextAttendanceId : Nat;
    nextCourseId : Nat;
    nextAssignmentId : Nat;
    nextAnnouncementId : Nat;
    nextGradeId : Nat;
    nextExamId : Nat;
    nextFeeId : Nat;
    nextTimetableId : Nat;
    nextNotificationId : Nat;
    nextSubmissionId : Nat;
    students : Map.Map<Nat, OldStudent>;
    teachers : Map.Map<Nat, OldTeacher>;
    books : Map.Map<Nat, OldBook>;
    borrowRecords : Map.Map<Nat, OldBorrowRecord>;
    attendanceRecords : Map.Map<Nat, OldAttendanceRecord>;
    courses : Map.Map<Nat, OldCourse>;
    assignments : Map.Map<Nat, OldAssignment>;
    announcements : Map.Map<Nat, OldAnnouncement>;
    enrollments : Map.Map<Nat, [Nat]>;
    grades : Map.Map<Nat, Grade>;
    exams : Map.Map<Nat, Exam>;
    fees : Map.Map<Nat, Fee>;
    timetable : Map.Map<Nat, TimetableEntry>;
    notifications : Map.Map<Nat, Notification>;
    submissions : Map.Map<Nat, AssignmentSubmission>;
  };

  public func run(old : OldActor) : NewActor {
    {
      nextStudentId = old.nextStudentId;
      nextTeacherId = old.nextTeacherId;
      nextBookId = old.nextBookId;
      nextBorrowId = old.nextBorrowId;
      nextAttendanceId = old.nextAttendanceId;
      nextCourseId = old.nextCourseId;
      nextAssignmentId = old.nextAssignmentId;
      nextAnnouncementId = old.nextAnnouncementId;
      nextGradeId = 1;
      nextExamId = 1;
      nextFeeId = 1;
      nextTimetableId = 1;
      nextNotificationId = 1;
      nextSubmissionId = 1;
      students = old.students;
      teachers = old.teachers;
      books = old.books;
      borrowRecords = old.borrowRecords;
      attendanceRecords = old.attendanceRecords;
      courses = old.courses;
      assignments = old.assignments;
      announcements = old.announcements;
      enrollments = old.enrollments;
      grades = Map.empty<Nat, Grade>();
      exams = Map.empty<Nat, Exam>();
      fees = Map.empty<Nat, Fee>();
      timetable = Map.empty<Nat, TimetableEntry>();
      notifications = Map.empty<Nat, Notification>();
      submissions = Map.empty<Nat, AssignmentSubmission>();
    };
  };
};
