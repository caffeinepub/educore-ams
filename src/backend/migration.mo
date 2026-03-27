import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Time "mo:core/Time";

module {
  type Student = {
    id : Nat;
    name : Text;
    email : Text;
    grade : Text;
    classSection : Text;
    profileImageId : ?Text;
  };

  type Teacher = {
    id : Nat;
    name : Text;
    email : Text;
    subject : Text;
    profileImageId : ?Text;
  };

  type Book = {
    id : Nat;
    title : Text;
    author : Text;
    isbn : Text;
    totalCopies : Nat;
    availableCopies : Nat;
  };

  type BorrowRecord = {
    borrowId : Nat;
    studentId : Nat;
    bookId : Nat;
    borrowDate : Text;
    returnDate : Text;
    returned : Bool;
  };

  type AttendanceRecord = {
    attendanceId : Nat;
    studentId : Nat;
    classDate : Text;
    status : Text;
  };

  type Course = {
    courseId : Nat;
    title : Text;
    description : Text;
    teacherId : Nat;
  };

  type Assignment = {
    assignmentId : Nat;
    courseId : Nat;
    title : Text;
    description : Text;
    dueDate : Text;
  };

  type Announcement = {
    announcementId : Nat;
    courseId : Nat;
    title : Text;
    content : Text;
    createdAt : Text;
  };

  type Grade = {
    gradeId : Nat;
    studentId : Nat;
    courseId : Nat;
    score : Float;
    letterGrade : Text;
    remarks : Text;
    gradedAt : Text;
  };

  type Exam = {
    examId : Nat;
    courseId : Nat;
    title : Text;
    examDate : Text;
    totalMarks : Nat;
    venue : Text;
  };

  type Fee = {
    feeId : Nat;
    studentId : Nat;
    amount : Float;
    feeType : Text;
    status : Text;
    dueDate : Text;
    paidDate : ?Text;
  };

  type TimetableEntry = {
    entryId : Nat;
    courseId : Nat;
    teacherId : Nat;
    dayOfWeek : Text;
    startTime : Text;
    endTime : Text;
    room : Text;
  };

  type Notification = {
    notificationId : Nat;
    targetRole : Text;
    title : Text;
    message : Text;
    createdAt : Text;
  };

  type AssignmentSubmission = {
    submissionId : Nat;
    assignmentId : Nat;
    studentId : Nat;
    submittedAt : Text;
    note : Text;
  };

  type UserProfile = {
    name : Text;
    role : Text;
    linkedId : ?Nat;
  };

  type OldActor = {
    students : [Student];
    teachers : [Teacher];
    books : [Book];
    borrowRecords : [BorrowRecord];
    attendanceRecords : [AttendanceRecord];
    courses : [Course];
    assignments : [Assignment];
    announcements : [Announcement];
    enrollments : [(Nat, Nat)];
    grades : [Grade];
    exams : [Exam];
    fees : [Fee];
    timetable : [TimetableEntry];
    notifications : [Notification];
    submissions : [AssignmentSubmission];
    userProfiles : [(Principal.Principal, UserProfile)];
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
  };

  type SchoolEvent = {
    id : Nat;
    title : Text;
    description : Text;
    eventDate : Int;
    eventType : { #holiday; #exam; #activity; #meeting };
    createdAt : Int;
  };

  type StudyMaterial = {
    id : Nat;
    courseId : Nat;
    title : Text;
    description : Text;
    resourceUrl : Text;
    resourceType : { #pdf; #video; #link; #document };
    uploadedBy : Nat;
    uploadedAt : Int;
  };

  type Message = {
    id : Nat;
    fromRole : Text;
    toRole : Text;
    subject : Text;
    body : Text;
    sentAt : Int;
    isRead : Bool;
  };

  type DisciplinaryRecord = {
    id : Nat;
    studentId : Nat;
    incidentDate : Int;
    incidentType : { #warning; #suspension; #expulsion; #counseling };
    description : Text;
    actionTaken : Text;
    recordedBy : Text;
    recordedAt : Int;
  };

  type SchoolSettings = {
    schoolName : Text;
    academicYear : Text;
    currentTerm : Text;
    termStartDate : Int;
    termEndDate : Int;
    principalName : Text;
    address : Text;
    phone : Text;
  };

  type NewActor = {
    students : [Student];
    teachers : [Teacher];
    books : [Book];
    borrowRecords : [BorrowRecord];
    attendanceRecords : [AttendanceRecord];
    courses : [Course];
    assignments : [Assignment];
    announcements : [Announcement];
    enrollments : [(Nat, Nat)];
    grades : [Grade];
    exams : [Exam];
    fees : [Fee];
    timetable : [TimetableEntry];
    notifications : [Notification];
    submissions : [AssignmentSubmission];
    userProfiles : [(Principal.Principal, UserProfile)];
    schoolEvents : [SchoolEvent];
    studyMaterials : [StudyMaterial];
    messages : [Message];
    disciplinaryRecords : [DisciplinaryRecord];
    schoolSettings : ?SchoolSettings;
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
    nextEventId : Nat;
    nextMaterialId : Nat;
    nextMessageId : Nat;
    nextDisciplinaryId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      schoolEvents = [];
      studyMaterials = [];
      messages = [];
      disciplinaryRecords = [];
      schoolSettings = null : ?SchoolSettings;
      nextEventId = 1;
      nextMaterialId = 1;
      nextMessageId = 1;
      nextDisciplinaryId = 1;
    };
  };
};
