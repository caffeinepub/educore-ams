import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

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

  type OldCourse = {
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

  type OldUserProfile = {
    name : Text;
    role : Text;
    linkedId : ?Nat;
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

  type OldSchoolSettings = {
    schoolName : Text;
    academicYear : Text;
    currentTerm : Text;
    termStartDate : Int;
    termEndDate : Int;
    principalName : Text;
    address : Text;
    phone : Text;
  };

  type OldActor = {
    students : [OldStudent];
    teachers : [OldTeacher];
    books : [OldBook];
    borrowRecords : [BorrowRecord];
    attendanceRecords : [AttendanceRecord];
    courses : [OldCourse];
    assignments : [Assignment];
    announcements : [Announcement];
    enrollments : [(Nat, Nat)];
    grades : [Grade];
    exams : [Exam];
    fees : [Fee];
    timetable : [TimetableEntry];
    notifications : [Notification];
    submissions : [AssignmentSubmission];
    userProfiles : [(Principal, OldUserProfile)];
    schoolEvents : [SchoolEvent];
    studyMaterials : [StudyMaterial];
    messages : [Message];
    disciplinaryRecords : [DisciplinaryRecord];
    schoolSettings : ?OldSchoolSettings;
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

  type NewStudent = OldStudent;
  type NewTeacher = OldTeacher;
  type NewBook = OldBook;
  type NewCourse = OldCourse;
  type NewUserProfile = OldUserProfile;

  type NewSchoolSettings = {
    schoolName : Text;
    academicYear : Text;
    currentTerm : Text;
    termStartDate : Int;
    termEndDate : Int;
    principalName : Text;
    address : Text;
    phone : Text;
    logoUrl : Text;
    primaryColor : Text;
    accentColor : Text;
    stripePublishableKey : Text;
    stripeSecretKey : Text;
  };

  type NewActor = {
    students : [NewStudent];
    teachers : [NewTeacher];
    books : [NewBook];
    borrowRecords : [BorrowRecord];
    attendanceRecords : [AttendanceRecord];
    courses : [NewCourse];
    assignments : [Assignment];
    announcements : [Announcement];
    enrollments : [(Nat, Nat)];
    grades : [Grade];
    exams : [Exam];
    fees : [Fee];
    timetable : [TimetableEntry];
    notifications : [Notification];
    submissions : [AssignmentSubmission];
    userProfiles : [(Principal, NewUserProfile)];
    schoolEvents : [SchoolEvent];
    studyMaterials : [StudyMaterial];
    messages : [Message];
    disciplinaryRecords : [DisciplinaryRecord];
    schoolSettings : ?NewSchoolSettings;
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
    let newSchoolSettings = switch (old.schoolSettings) {
      case (null) { null };
      case (?oldSettings) {
        ?{
          oldSettings with
          logoUrl = "";
          primaryColor = "#2196f3";
          accentColor = "#ffeb3b";
          stripePublishableKey = "";
          stripeSecretKey = "";
        };
      };
    };

    {
      old with
      schoolSettings = newSchoolSettings;
    };
  };
};
