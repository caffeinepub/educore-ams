import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Stripe "mo:caffeineai-stripe/stripe";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Migration "migration";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  // ---- Types ----
  public type Student = {
    id : Nat;
    name : Text;
    email : Text;
    grade : Text;
    classSection : Text;
    profileImageId : ?Text;
  };

  public type Teacher = {
    id : Nat;
    name : Text;
    email : Text;
    subject : Text;
    profileImageId : ?Text;
  };

  public type Book = {
    id : Nat;
    title : Text;
    author : Text;
    isbn : Text;
    totalCopies : Nat;
    availableCopies : Nat;
  };

  public type BorrowRecord = {
    borrowId : Nat;
    studentId : Nat;
    bookId : Nat;
    borrowDate : Text;
    returnDate : Text;
    returned : Bool;
  };

  public type AttendanceRecord = {
    attendanceId : Nat;
    studentId : Nat;
    classDate : Text;
    status : Text;
  };

  public type Course = {
    courseId : Nat;
    title : Text;
    description : Text;
    teacherId : Nat;
  };

  public type Assignment = {
    assignmentId : Nat;
    courseId : Nat;
    title : Text;
    description : Text;
    dueDate : Text;
  };

  public type Announcement = {
    announcementId : Nat;
    courseId : Nat;
    title : Text;
    content : Text;
    createdAt : Text;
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
    examPaperFileId : ?Text;
    examPaperType : Text;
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
    submittedAt : Int;
    content : Text;
    fileId : ?Text;
    fileType : Text;
  };

  public type UserProfile = {
    name : Text;
    role : Text;
    linkedId : ?Nat;
  };

  public type SchoolEvent = {
    id : Nat;
    title : Text;
    description : Text;
    eventDate : Int;
    eventType : { #holiday; #exam; #activity; #meeting };
    createdAt : Int;
  };

  public type StudyMaterial = {
    id : Nat;
    courseId : Nat;
    title : Text;
    description : Text;
    resourceUrl : Text;
    resourceType : { #pdf; #video; #link; #document };
    uploadedBy : Nat;
    uploadedAt : Int;
  };

  public type Message = {
    id : Nat;
    fromRole : Text;
    toRole : Text;
    subject : Text;
    body : Text;
    sentAt : Int;
    isRead : Bool;
  };

  public type DisciplinaryRecord = {
    id : Nat;
    studentId : Nat;
    incidentDate : Int;
    incidentType : { #warning; #suspension; #expulsion; #counseling };
    description : Text;
    actionTaken : Text;
    recordedBy : Text;
    recordedAt : Int;
  };

  public type SchoolSettings = {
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
    razorpayKeyId : Text;
    razorpayKeySecret : Text;
  };

  public type PublicSchoolSettings = {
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
    razorpayKeyId : Text;
  };

  public type BrandingSettings = {
    logoUrl : Text;
    primaryColor : Text;
    accentColor : Text;
  };

  public type PaymentConfig = {
    stripePublishableKey : Text;
    stripeSecretKey : Text;
    razorpayKeyId : Text;
    razorpayKeySecret : Text;
  };

  public type ExamResult = {
    id : Nat;
    examId : Nat;
    studentId : Nat;
    score : Float;
    maxScore : Float;
    remarks : Text;
    recordedAt : Int;
  };

  public type WebRTCCallRequest = {
    id : Nat;
    studentId : Nat;
    teacherId : Nat;
    offer : Text;
    answer : Text;
    status : Text;
    createdAt : Int;
  };

  // ---- Credential type for username/password login ----
  public type Credential = {
    username : Text;
    hashedPassword : Text;
    role : Text;
    principalId : Text;
  };

  // ---- State ----
  var students : [Student] = [];
  var teachers : [Teacher] = [];
  var books : [Book] = [];
  var borrowRecords : [BorrowRecord] = [];
  var attendanceRecords : [AttendanceRecord] = [];
  var courses : [Course] = [];
  var assignments : [Assignment] = [];
  var announcements : [Announcement] = [];
  var enrollments : [(Nat, Nat)] = [];
  var grades : [Grade] = [];
  var exams : [Exam] = [];
  var fees : [Fee] = [];
  var timetable : [TimetableEntry] = [];
  var notifications : [Notification] = [];
  var submissions : [AssignmentSubmission] = [];
  var userProfiles : [(Principal, UserProfile)] = [];

  var schoolEvents : [SchoolEvent] = [];
  var studyMaterials : [StudyMaterial] = [];
  var messages : [Message] = [];
  var disciplinaryRecords : [DisciplinaryRecord] = [];
  var examResults : [ExamResult] = [];
  var callRequests : [WebRTCCallRequest] = [];
  var schoolSettings : ?SchoolSettings = null;
  var stripeConfig : ?Stripe.StripeConfiguration = null;
  var credentials : [Credential] = [];

  var nextStudentId : Nat = 1;
  var nextTeacherId : Nat = 1;
  var nextBookId : Nat = 1;
  var nextBorrowId : Nat = 1;
  var nextAttendanceId : Nat = 1;
  var nextCourseId : Nat = 1;
  var nextAssignmentId : Nat = 1;
  var nextAnnouncementId : Nat = 1;
  var nextGradeId : Nat = 1;
  var nextExamId : Nat = 1;
  var nextFeeId : Nat = 1;
  var nextTimetableId : Nat = 1;
  var nextNotificationId : Nat = 1;
  var nextSubmissionId : Nat = 1;
  var nextEventId : Nat = 1;
  var nextMaterialId : Nat = 1;
  var nextMessageId : Nat = 1;
  var nextDisciplinaryId : Nat = 1;
  var nextExamResultId : Nat = 1;
  var nextCallRequestId : Nat = 1;

  // ---- Stripe Integration ----
  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update payment config");
    };
    stripeConfig := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe not configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // ---- User Profiles ----
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    let found = userProfiles.find(func(p) { p.0 == caller });
    switch (found) { case (null) { null }; case (?p) { ?p.1 } };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    let found = userProfiles.find(func(p) { p.0 == user });
    switch (found) { case (null) { null }; case (?p) { ?p.1 } };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := userProfiles.filter(func(p) { p.0 != caller }).concat([(caller, profile)]);
  };

  // ---- Students ----
  public shared ({ caller }) func addStudent(name : Text, email : Text, grade : Text, classSection : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    let id = nextStudentId;
    nextStudentId += 1;
    let s : Student = {
      id;
      name;
      email;
      grade;
      classSection;
      profileImageId = null;
    };
    students := students.concat([s]);
    id;
  };

  public query ({ caller }) func getStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students;
  };

  public query ({ caller }) func getStudent(id : Nat) : async ?Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students.find(func(s) { s.id == id });
  };

  public shared ({ caller }) func updateStudent(id : Nat, name : Text, email : Text, grade : Text, classSection : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    let found = students.find(func(s) { s.id == id });
    students := students.map(
      func(s) {
        if (s.id == id) {
          {
            id;
            name;
            email;
            grade;
            classSection;
            profileImageId = s.profileImageId;
          };
        } else { s };
      },
    );
    found != null;
  };

  public shared ({ caller }) func updateStudentProfileImage(id : Nat, imageId : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let found = students.find(func(s) { s.id == id });
    students := students.map(func(s) { if (s.id == id) { { s with profileImageId = ?imageId } } else { s } });
    found != null;
  };

  public shared ({ caller }) func deleteStudent(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    let before = students.size();
    students := students.filter(func(s) { s.id != id });
    students.size() < before;
  };

  // ---- Teachers ----
  public shared ({ caller }) func addTeacher(name : Text, email : Text, subject : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add teachers");
    };
    let id = nextTeacherId;
    nextTeacherId += 1;
    let t : Teacher = {
      id;
      name;
      email;
      subject;
      profileImageId = null;
    };
    teachers := teachers.concat([t]);
    id;
  };

  public query ({ caller }) func getTeachers() : async [Teacher] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view teachers");
    };
    teachers;
  };

  public query ({ caller }) func getTeacher(id : Nat) : async ?Teacher {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view teachers");
    };
    teachers.find(func(t) { t.id == id });
  };

  public shared ({ caller }) func updateTeacher(id : Nat, name : Text, email : Text, subject : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update teachers");
    };
    let found = teachers.find(func(t) { t.id == id });
    teachers := teachers.map(
      func(t) {
        if (t.id == id) {
          {
            id;
            name;
            email;
            subject;
            profileImageId = t.profileImageId;
          };
        } else { t };
      },
    );
    found != null;
  };

  public shared ({ caller }) func updateTeacherProfileImage(id : Nat, imageId : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let found = teachers.find(func(t) { t.id == id });
    teachers := teachers.map(func(t) { if (t.id == id) { { t with profileImageId = ?imageId } } else { t } });
    found != null;
  };

  public shared ({ caller }) func deleteTeacher(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete teachers");
    };
    let before = teachers.size();
    teachers := teachers.filter(func(t) { t.id != id });
    teachers.size() < before;
  };

  // ---- Books ----
  public shared ({ caller }) func addBook(title : Text, author : Text, isbn : Text, totalCopies : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add books");
    };
    let id = nextBookId;
    nextBookId += 1;
    let b : Book = {
      id;
      title;
      author;
      isbn;
      totalCopies;
      availableCopies = totalCopies;
    };
    books := books.concat([b]);
    id;
  };

  public query ({ caller }) func getBooks() : async [Book] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view books");
    };
    books;
  };

  public shared ({ caller }) func deleteBook(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete books");
    };
    let before = books.size();
    books := books.filter(func(b) { b.id != id });
    books.size() < before;
  };

  public shared ({ caller }) func borrowBook(studentId : Nat, bookId : Nat, borrowDate : Text, returnDate : Text) : async ?Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can borrow books");
    };
    let book = books.find(func(b) { b.id == bookId });
    switch (book) {
      case (null) { null };
      case (?b) {
        if (b.availableCopies == 0) { null } else {
          books := books.map(
            func(bk) {
              if (bk.id == bookId) {
                { bk with availableCopies = bk.availableCopies - 1 };
              } else { bk };
            },
          );
          let bid = nextBorrowId;
          nextBorrowId += 1;
          let rec : BorrowRecord = {
            borrowId = bid;
            studentId;
            bookId;
            borrowDate;
            returnDate;
            returned = false;
          };
          borrowRecords := borrowRecords.concat([rec]);
          ?bid;
        };
      };
    };
  };

  public shared ({ caller }) func returnBook(borrowId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can return books");
    };
    let rec = borrowRecords.find(func(r) { r.borrowId == borrowId });
    switch (rec) {
      case (null) { false };
      case (?r) {
        if (r.returned) { false } else {
          books := books.map(
            func(b) {
              if (b.id == r.bookId) {
                { b with availableCopies = b.availableCopies + 1 };
              } else { b };
            },
          );
          borrowRecords := borrowRecords.map(
            func(br) {
              if (br.borrowId == borrowId) {
                { br with returned = true };
              } else { br };
            },
          );
          true;
        };
      };
    };
  };

  public query ({ caller }) func getBorrowRecords() : async [BorrowRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view borrow records");
    };
    borrowRecords;
  };

  public query ({ caller }) func getStudentBorrows(studentId : Nat) : async [BorrowRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view borrow records");
    };
    borrowRecords.filter(func(r) { r.studentId == studentId });
  };

  // ---- Attendance ----
  public shared ({ caller }) func markAttendance(studentId : Nat, classDate : Text, status : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark attendance");
    };
    let id = nextAttendanceId;
    nextAttendanceId += 1;
    let rec : AttendanceRecord = { attendanceId = id; studentId; classDate; status };
    attendanceRecords := attendanceRecords.concat([rec]);
    id;
  };

  public query ({ caller }) func getAttendance() : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance");
    };
    attendanceRecords;
  };

  public query ({ caller }) func getStudentAttendance(studentId : Nat) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance");
    };
    attendanceRecords.filter(func(r) { r.studentId == studentId });
  };

  // ---- Courses ----
  public shared ({ caller }) func addCourse(title : Text, description : Text, teacherId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add courses");
    };
    let id = nextCourseId;
    nextCourseId += 1;
    let c : Course = { courseId = id; title; description; teacherId };
    courses := courses.concat([c]);
    id;
  };

  public query ({ caller }) func getCourses() : async [Course] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view courses");
    };
    courses;
  };

  public shared ({ caller }) func deleteCourse(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };
    let before = courses.size();
    courses := courses.filter(func(c) { c.courseId != id });
    courses.size() < before;
  };

  // ---- Assignments ----
  public shared ({ caller }) func addAssignment(courseId : Nat, title : Text, description : Text, dueDate : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add assignments");
    };
    let id = nextAssignmentId;
    nextAssignmentId += 1;
    let a : Assignment = { assignmentId = id; courseId; title; description; dueDate };
    assignments := assignments.concat([a]);
    id;
  };

  public query ({ caller }) func getAssignments() : async [Assignment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view assignments");
    };
    assignments;
  };

  public query ({ caller }) func getCourseAssignments(courseId : Nat) : async [Assignment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view assignments");
    };
    assignments.filter(func(a) { a.courseId == courseId });
  };

  // ---- Announcements ----
  public shared ({ caller }) func addAnnouncement(courseId : Nat, title : Text, content : Text, createdAt : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add announcements");
    };
    let id = nextAnnouncementId;
    nextAnnouncementId += 1;
    let ann : Announcement = {
      announcementId = id;
      courseId;
      title;
      content;
      createdAt;
    };
    announcements := announcements.concat([ann]);
    id;
  };

  public query ({ caller }) func getAnnouncements() : async [Announcement] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view announcements");
    };
    announcements;
  };

  // ---- Enrollments ----
  public shared ({ caller }) func enrollStudentInCourse(studentId : Nat, courseId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can enroll students");
    };
    let exists = enrollments.find(func(e) { e.0 == studentId and e.1 == courseId });
    if (exists != null) { false } else {
      enrollments := enrollments.concat([(studentId, courseId)]);
      true;
    };
  };

  public query ({ caller }) func getStudentCourses(studentId : Nat) : async [Course] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view enrollments");
    };
    let courseIds = enrollments.filter(func(e) { e.0 == studentId }).map(
      func(e) { e.1 },
    );
    courses.filter(
      func(c) {
        courseIds.find(func(cid) { cid == c.courseId }) != null;
      },
    );
  };

  public query ({ caller }) func getCourseStudents(courseId : Nat) : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view enrollments");
    };
    let studentIds = enrollments.filter(func(e) { e.1 == courseId }).map(
      func(e) { e.0 },
    );
    students.filter(
      func(s) {
        studentIds.find(func(sid) { sid == s.id }) != null;
      },
    );
  };

  // ---- Stats ----
  public query ({ caller }) func getDashboardStats() : async {
    totalStudents : Nat;
    totalTeachers : Nat;
    totalBooks : Nat;
    totalCourses : Nat;
    activeBorrows : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard stats");
    };
    let activeBorrows = borrowRecords.filter(func(r) { not r.returned }).size();
    {
      totalStudents = students.size();
      totalTeachers = teachers.size();
      totalBooks = books.size();
      totalCourses = courses.size();
      activeBorrows;
    };
  };

  // ---- Grades ----
  public shared ({ caller }) func addGrade(studentId : Nat, courseId : Nat, score : Float, letterGrade : Text, remarks : Text, gradedAt : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add grades");
    };
    let id = nextGradeId;
    nextGradeId += 1;
    let g : Grade = {
      gradeId = id;
      studentId;
      courseId;
      score;
      letterGrade;
      remarks;
      gradedAt;
    };
    grades := grades.concat([g]);
    id;
  };

  public query ({ caller }) func getGrades() : async [Grade] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view grades");
    };
    grades;
  };

  public query ({ caller }) func getStudentGrades(studentId : Nat) : async [Grade] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view grades");
    };
    grades.filter(func(g) { g.studentId == studentId });
  };

  public query ({ caller }) func getCourseGrades(courseId : Nat) : async [Grade] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view grades");
    };
    grades.filter(func(g) { g.courseId == courseId });
  };

  public shared ({ caller }) func updateGrade(gradeId : Nat, studentId : Nat, courseId : Nat, score : Float, letterGrade : Text, remarks : Text, gradedAt : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update grades");
    };
    let found = grades.find(func(g) { g.gradeId == gradeId });
    grades := grades.map(
      func(g) {
        if (g.gradeId == gradeId) {
          {
            gradeId;
            studentId;
            courseId;
            score;
            letterGrade;
            remarks;
            gradedAt;
          };
        } else { g };
      },
    );
    found != null;
  };

  public shared ({ caller }) func deleteGrade(gradeId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete grades");
    };
    let before = grades.size();
    grades := grades.filter(func(g) { g.gradeId != gradeId });
    grades.size() < before;
  };

  // ---- Exams ----
  public shared ({ caller }) func addExam(courseId : Nat, title : Text, examDate : Text, totalMarks : Nat, venue : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add exams");
    };
    let id = nextExamId;
    nextExamId += 1;
    let e : Exam = { examId = id; courseId; title; examDate; totalMarks; venue; examPaperFileId = null; examPaperType = "none" };
    exams := exams.concat([e]);
    id;
  };

  public query ({ caller }) func getExams() : async [Exam] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view exams");
    };
    exams;
  };

  public query ({ caller }) func getCourseExams(courseId : Nat) : async [Exam] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view exams");
    };
    exams.filter(func(e) { e.courseId == courseId });
  };

  public shared ({ caller }) func deleteExam(examId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete exams");
    };
    let before = exams.size();
    exams := exams.filter(func(e) { e.examId != examId });
    exams.size() < before;
  };

  // ---- Exam Results ----
  public shared ({ caller }) func addExamResult(examId : Nat, studentId : Nat, score : Float, maxScore : Float, remarks : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add exam results");
    };
    let id = nextExamResultId;
    nextExamResultId += 1;
    let r : ExamResult = { id; examId; studentId; score; maxScore; remarks; recordedAt = Time.now() };
    examResults := examResults.concat([r]);
    id;
  };

  public query ({ caller }) func getExamResults() : async [ExamResult] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view exam results");
    };
    examResults;
  };

  public query ({ caller }) func getStudentExamResults(studentId : Nat) : async [ExamResult] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view exam results");
    };
    examResults.filter(func(r) { r.studentId == studentId });
  };

  // ---- Fees ----
  public shared ({ caller }) func addFee(studentId : Nat, amount : Float, feeType : Text, status : Text, dueDate : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add fees");
    };
    let id = nextFeeId;
    nextFeeId += 1;
    let f : Fee = { feeId = id; studentId; amount; feeType; status; dueDate; paidDate = null };
    fees := fees.concat([f]);
    id;
  };

  public query ({ caller }) func getFees() : async [Fee] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fees");
    };
    fees;
  };

  public query ({ caller }) func getStudentFees(studentId : Nat) : async [Fee] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fees");
    };
    fees.filter(func(f) { f.studentId == studentId });
  };

  public shared ({ caller }) func markFeePaid(feeId : Nat, paidDate : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark fees as paid");
    };
    let found = fees.find(func(f) { f.feeId == feeId });
    fees := fees.map(
      func(f) {
        if (f.feeId == feeId) {
          { f with status = "paid"; paidDate = ?paidDate };
        } else { f };
      },
    );
    found != null;
  };

  public shared ({ caller }) func deleteFee(feeId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete fees");
    };
    let before = fees.size();
    fees := fees.filter(func(f) { f.feeId != feeId });
    fees.size() < before;
  };

  // ---- Timetable ----
  public shared ({ caller }) func addTimetableEntry(courseId : Nat, teacherId : Nat, dayOfWeek : Text, startTime : Text, endTime : Text, room : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add timetable entries");
    };
    let id = nextTimetableId;
    nextTimetableId += 1;
    let entry : TimetableEntry = {
      entryId = id;
      courseId;
      teacherId;
      dayOfWeek;
      startTime;
      endTime;
      room;
    };
    timetable := timetable.concat([entry]);
    id;
  };

  public query ({ caller }) func getTimetable() : async [TimetableEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view timetable");
    };
    timetable;
  };

  public query ({ caller }) func getCourseTimetable(courseId : Nat) : async [TimetableEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view timetable");
    };
    timetable.filter(func(t) { t.courseId == courseId });
  };

  public shared ({ caller }) func deleteTimetableEntry(entryId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete timetable entries");
    };
    let before = timetable.size();
    timetable := timetable.filter(func(t) { t.entryId != entryId });
    timetable.size() < before;
  };

  // ---- Notifications ----
  public shared ({ caller }) func addNotification(targetRole : Text, title : Text, message : Text, createdAt : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add notifications");
    };
    let id = nextNotificationId;
    nextNotificationId += 1;
    let n : Notification = { notificationId = id; targetRole; title; message; createdAt };
    notifications := notifications.concat([n]);
    id;
  };

  public query ({ caller }) func getNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    notifications;
  };

  public query ({ caller }) func getNotificationsByRole(role : Text) : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notifications");
    };
    notifications.filter(func(n) { n.targetRole == role or n.targetRole == "All" });
  };

  // ---- Assignment Submissions ----
  public shared ({ caller }) func submitAssignment(assignmentId : Nat, studentId : Nat, content : Text, fileId : ?Text, fileType : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit assignments");
    };
    let id = nextSubmissionId;
    nextSubmissionId += 1;
    let sub : AssignmentSubmission = {
      submissionId = id;
      assignmentId;
      studentId;
      submittedAt = Time.now();
      content;
      fileId;
      fileType;
    };
    submissions := submissions.concat([sub]);
    id;
  };

  public query ({ caller }) func getSubmissions() : async [AssignmentSubmission] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view submissions");
    };
    submissions;
  };

  public query ({ caller }) func getAssignmentSubmissions(assignmentId : Nat) : async [AssignmentSubmission] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view submissions");
    };
    submissions.filter(func(s) { s.assignmentId == assignmentId });
  };

  public query ({ caller }) func getStudentSubmissions(studentId : Nat) : async [AssignmentSubmission] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view submissions");
    };
    submissions.filter(func(s) { s.studentId == studentId });
  };

  // ---- School Events ----
  public shared ({ caller }) func addEvent(title : Text, description : Text, eventDate : Int, eventType : { #holiday; #exam; #activity; #meeting }) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add events");
    };
    let id = nextEventId;
    nextEventId += 1;
    let event : SchoolEvent = { id; title; description; eventDate; eventType; createdAt = Time.now() };
    schoolEvents := schoolEvents.concat([event]);
    id;
  };

  public query ({ caller }) func getEvents() : async [SchoolEvent] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view events");
    };
    schoolEvents;
  };

  public shared ({ caller }) func deleteEvent(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete events");
    };
    let before = schoolEvents.size();
    schoolEvents := schoolEvents.filter(func(e) { e.id != id });
    schoolEvents.size() < before;
  };

  // ---- Study Materials ----
  public shared ({ caller }) func addStudyMaterial(courseId : Nat, title : Text, description : Text, resourceUrl : Text, resourceType : { #pdf; #video; #link; #document }, uploadedBy : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add study materials");
    };
    let id = nextMaterialId;
    nextMaterialId += 1;
    let material : StudyMaterial = {
      id;
      courseId;
      title;
      description;
      resourceUrl;
      resourceType;
      uploadedBy;
      uploadedAt = Time.now();
    };
    studyMaterials := studyMaterials.concat([material]);
    id;
  };

  public query ({ caller }) func getStudyMaterials() : async [StudyMaterial] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view study materials");
    };
    studyMaterials;
  };

  public query ({ caller }) func getCourseStudyMaterials(courseId : Nat) : async [StudyMaterial] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view study materials");
    };
    studyMaterials.filter(func(m) { m.courseId == courseId });
  };

  public shared ({ caller }) func deleteStudyMaterial(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete study materials");
    };
    let before = studyMaterials.size();
    studyMaterials := studyMaterials.filter(func(m) { m.id != id });
    studyMaterials.size() < before;
  };

  // ---- Messages ----
  public shared ({ caller }) func sendMessage(fromRole : Text, toRole : Text, subject : Text, body : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    let id = nextMessageId;
    nextMessageId += 1;
    let message : Message = { id; fromRole; toRole; subject; body; sentAt = Time.now(); isRead = false };
    messages := messages.concat([message]);
    id;
  };

  public query ({ caller }) func getMessages() : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    messages;
  };

  public query ({ caller }) func getMessagesByRole(role : Text) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    messages.filter(func(m) { m.toRole == role });
  };

  public shared ({ caller }) func markMessageRead(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark messages as read");
    };
    let found = messages.find(func(m) { m.id == id });
    messages := messages.map(
      func(m) {
        if (m.id == id) {
          { m with isRead = true };
        } else { m };
      },
    );
    found != null;
  };

  public shared ({ caller }) func deleteMessage(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete messages");
    };
    let before = messages.size();
    messages := messages.filter(func(m) { m.id != id });
    messages.size() < before;
  };

  // ---- Disciplinary Records ----
  public shared ({ caller }) func addDisciplinaryRecord(studentId : Nat, incidentDate : Int, incidentType : { #warning; #suspension; #expulsion; #counseling }, description : Text, actionTaken : Text, recordedBy : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add disciplinary records");
    };
    let id = nextDisciplinaryId;
    nextDisciplinaryId += 1;
    let record : DisciplinaryRecord = {
      id;
      studentId;
      incidentDate;
      incidentType;
      description;
      actionTaken;
      recordedBy;
      recordedAt = Time.now();
    };
    disciplinaryRecords := disciplinaryRecords.concat([record]);
    id;
  };

  public query ({ caller }) func getDisciplinaryRecords() : async [DisciplinaryRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view disciplinary records");
    };
    disciplinaryRecords;
  };

  public query ({ caller }) func getStudentDisciplinaryRecords(studentId : Nat) : async [DisciplinaryRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view disciplinary records");
    };
    disciplinaryRecords.filter(func(r) { r.studentId == studentId });
  };

  public shared ({ caller }) func deleteDisciplinaryRecord(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete disciplinary records");
    };
    let before = disciplinaryRecords.size();
    disciplinaryRecords := disciplinaryRecords.filter(func(r) { r.id != id });
    disciplinaryRecords.size() < before;
  };

  // ---- School Settings ----
  public shared ({ caller }) func saveSchoolSettings(settings : SchoolSettings) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can save school settings");
    };
    schoolSettings := ?settings;
  };

  public query ({ caller }) func getSchoolSettings() : async ?PublicSchoolSettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view school settings");
    };
    let defaultSettings : SchoolSettings = {
      schoolName = "Knowledge Group of Educations - Satna";
      academicYear = "2025-26";
      currentTerm = "Term 1";
      termStartDate = 0;
      termEndDate = 0;
      principalName = "Principal";
      address = "Satna, Madhya Pradesh, India - 485001";
      phone = "+91-7000000000";
      logoUrl = "";
      primaryColor = "#1a73e8";
      accentColor = "#ff6d00";
      stripePublishableKey = "";
      stripeSecretKey = "";
      razorpayKeyId = "";
      razorpayKeySecret = "";
    };
    let effectiveSettings = switch (schoolSettings) { case (null) { defaultSettings }; case (?s) { s } };
    ?{
      schoolName = effectiveSettings.schoolName;
      academicYear = effectiveSettings.academicYear;
      currentTerm = effectiveSettings.currentTerm;
      termStartDate = effectiveSettings.termStartDate;
      termEndDate = effectiveSettings.termEndDate;
      principalName = effectiveSettings.principalName;
      address = effectiveSettings.address;
      phone = effectiveSettings.phone;
      logoUrl = effectiveSettings.logoUrl;
      primaryColor = effectiveSettings.primaryColor;
      accentColor = effectiveSettings.accentColor;
      stripePublishableKey = effectiveSettings.stripePublishableKey;
      razorpayKeyId = effectiveSettings.razorpayKeyId;
    };
  };

  public shared ({ caller }) func saveSchoolBranding(branding : BrandingSettings) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update branding");
    };
    let defaultS : SchoolSettings = {
      schoolName = "Knowledge Group of Educations - Satna";
      academicYear = "2025-26";
      currentTerm = "Term 1";
      termStartDate = 0;
      termEndDate = 0;
      principalName = "Principal";
      address = "Satna, Madhya Pradesh, India - 485001";
      phone = "+91-7000000000";
      logoUrl = branding.logoUrl;
      primaryColor = branding.primaryColor;
      accentColor = branding.accentColor;
      stripePublishableKey = "";
      stripeSecretKey = "";
      razorpayKeyId = "";
      razorpayKeySecret = "";
    };
    schoolSettings := switch (schoolSettings) {
      case (null) { ?defaultS };
      case (?settings) {
        ?{
          settings with
          logoUrl = branding.logoUrl;
          primaryColor = branding.primaryColor;
          accentColor = branding.accentColor;
        };
      };
    };
  };

  public shared ({ caller }) func savePaymentConfig(config : PaymentConfig) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update payment config");
    };
    let defaultPay : SchoolSettings = {
      schoolName = "Knowledge Group of Educations - Satna";
      academicYear = "2025-26";
      currentTerm = "Term 1";
      termStartDate = 0;
      termEndDate = 0;
      principalName = "Principal";
      address = "Satna, Madhya Pradesh, India - 485001";
      phone = "+91-7000000000";
      logoUrl = "";
      primaryColor = "#1a73e8";
      accentColor = "#ff6d00";
      stripePublishableKey = config.stripePublishableKey;
      stripeSecretKey = config.stripeSecretKey;
      razorpayKeyId = config.razorpayKeyId;
      razorpayKeySecret = config.razorpayKeySecret;
    };
    schoolSettings := switch (schoolSettings) {
      case (null) { ?defaultPay };
      case (?settings) {
        ?{
          settings with
          stripePublishableKey = config.stripePublishableKey;
          stripeSecretKey = config.stripeSecretKey;
          razorpayKeyId = config.razorpayKeyId;
          razorpayKeySecret = config.razorpayKeySecret;
        };
      };
    };
  };

  // ---- Reminders ----
  public type Reminder = {
    id : Nat;
    title : Text;
    message : Text;
    reminderType : Text;
    targetRole : Text;
    sentAt : Int;
    sentBy : Text;
    isRead : Bool;
  };

  var reminders : [Reminder] = [];
  var nextReminderId : Nat = 1;

  public shared ({ caller }) func addReminder(title : Text, message : Text, reminderType : Text, targetRole : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can send reminders");
    };
    let id = nextReminderId;
    nextReminderId += 1;
    let reminder : Reminder = { id; title; message; reminderType; targetRole; sentAt = Time.now(); sentBy = "admin"; isRead = false };
    reminders := reminders.concat([reminder]);
    id;
  };

  public query ({ caller }) func getReminders() : async [Reminder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reminders");
    };
    reminders;
  };

  public query ({ caller }) func getUnreadReminderCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    reminders.filter(func(r) { not r.isRead }).size();
  };

  public shared ({ caller }) func markReminderRead(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let found = reminders.find(func(r) { r.id == id });
    reminders := reminders.map(func(r) { if (r.id == id) { { r with isRead = true } } else { r } });
    found != null;
  };

  public shared ({ caller }) func markAllRemindersRead() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    reminders := reminders.map(func(r) { { r with isRead = true } });
  };

  // ---- Attendance Edit Tracking ----
  public type AttendanceEditLog = {
    teacherId : Nat;
    date : Text;
    count : Nat;
  };

  var attendanceEditLogs : [AttendanceEditLog] = [];

  public shared ({ caller }) func editAttendanceRecord(attendanceId : Nat, newStatus : Text, teacherId : Nat, date : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let existingLog = attendanceEditLogs.find(func(l) { l.teacherId == teacherId and l.date == date });
    let currentCount = switch (existingLog) {
      case (null) { 0 };
      case (?log) { log.count };
    };
    if (currentCount >= 2) {
      Runtime.trap("Attendance edit limit reached: max 2 edits per day");
    };
    let found = attendanceRecords.find(func(r) { r.attendanceId == attendanceId });
    if (found == null) { return false };
    attendanceRecords := attendanceRecords.map(func(r) { if (r.attendanceId == attendanceId) { { r with status = newStatus } } else { r } });
    attendanceEditLogs := switch (existingLog) {
      case (null) {
        attendanceEditLogs.concat([{ teacherId; date; count = 1 }])
      };
      case (?_) {
        attendanceEditLogs.map(func(l) { if (l.teacherId == teacherId and l.date == date) { { l with count = l.count + 1 } } else { l } })
      };
    };
    true;
  };

  public query ({ caller }) func getTeacherAttendanceEditCount(teacherId : Nat, date : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let log = attendanceEditLogs.find(func(l) { l.teacherId == teacherId and l.date == date });
    switch (log) {
      case (null) { 0 };
      case (?l) { l.count };
    };
  };

  // ---- Parents ----
  public type Parent = {
    id : Nat;
    name : Text;
    email : Text;
    phone : Text;
    studentId : Nat;
    profileImageId : ?Text;
  };

  var parents : [Parent] = [];
  var nextParentId : Nat = 1;

  public shared ({ caller }) func addParent(name : Text, email : Text, phone : Text, studentId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add parents");
    };
    let id = nextParentId;
    nextParentId += 1;
    let parent : Parent = { id; name; email; phone; studentId; profileImageId = null };
    parents := parents.concat([parent]);
    id;
  };

  public shared ({ caller }) func updateParent(id : Nat, name : Text, email : Text, phone : Text, studentId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update parents");
    };
    let found = parents.find(func(p) { p.id == id });
    parents := parents.map(func(p) { if (p.id == id) { { p with name; email; phone; studentId } } else { p } });
    found != null;
  };

  public shared ({ caller }) func updateParentProfileImage(id : Nat, imageId : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let found = parents.find(func(p) { p.id == id });
    parents := parents.map(func(p) { if (p.id == id) { { p with profileImageId = ?imageId } } else { p } });
    found != null;
  };

  public query ({ caller }) func getParents() : async [Parent] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view parents");
    };
    parents;
  };

  public query ({ caller }) func getParentById(id : Nat) : async ?Parent {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    parents.find(func(p) { p.id == id });
  };

  public shared ({ caller }) func deleteParent(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete parents");
    };
    let before = parents.size();
    parents := parents.filter(func(p) { p.id != id });
    parents.size() < before;
  };

  // ---- Admin Profile ----
  public type AdminProfile = {
    name : Text;
    email : Text;
    role : Text;
    profileImageId : ?Text;
  };

  var adminProfile : ?AdminProfile = null;

  public shared ({ caller }) func saveAdminProfile(name : Text, email : Text, role : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update admin profile");
    };
    let existing = adminProfile;
    adminProfile := ?{
      name;
      email;
      role;
      profileImageId = switch (existing) { case (null) { null }; case (?p) { p.profileImageId } };
    };
  };

  public shared ({ caller }) func updateAdminProfileImage(imageId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized");
    };
    adminProfile := switch (adminProfile) {
      case (null) { ?{ name = "Admin"; email = ""; role = "admin"; profileImageId = ?imageId } };
      case (?p) { ?{ p with profileImageId = ?imageId } };
    };
  };

  public query ({ caller }) func getAdminProfile() : async ?AdminProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    adminProfile;
  };

  // ---- WebRTC Call Requests ----
  public shared ({ caller }) func addCallRequest(studentId : Nat, teacherId : Nat, offer : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let id = nextCallRequestId;
    nextCallRequestId += 1;
    let req : WebRTCCallRequest = {
      id;
      studentId;
      teacherId;
      offer;
      answer = "";
      status = "pending";
      createdAt = Time.now();
    };
    callRequests := callRequests.concat([req]);
    id;
  };

  public query ({ caller }) func getCallRequests() : async [WebRTCCallRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    callRequests;
  };

  public shared ({ caller }) func updateCallRequest(id : Nat, answer : Text, status : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let found = callRequests.find(func(r) { r.id == id });
    callRequests := callRequests.map(func(r) { if (r.id == id) { { r with answer; status } } else { r } });
    found != null;
  };

  // ---- Credential Management (Version 12) ----
  public shared ({ caller }) func createCredential(username : Text, hashedPassword : Text, role : Text, principalId : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create credentials");
    };
    let exists = credentials.find(func(c) { c.username == username });
    if (exists != null) { return false };
    let cred : Credential = { username; hashedPassword; role; principalId };
    credentials := credentials.concat([cred]);
    true;
  };

  public shared ({ caller }) func getCredential(username : Text, hashedPassword : Text) : async ?{ role : Text; principalId : Text } {
    let found = credentials.find(func(c) { c.username == username and c.hashedPassword == hashedPassword });
    switch (found) {
      case (null) { null };
      case (?c) { ?{ role = c.role; principalId = c.principalId } };
    };
  };

  public shared ({ caller }) func deleteCredential(username : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete credentials");
    };
    let before = credentials.size();
    credentials := credentials.filter(func(c) { c.username != username });
    credentials.size() < before;
  };

  public query ({ caller }) func listCredentials() : async [{ username : Text; role : Text }] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can list credentials");
    };
    credentials.map(func(c) { { username = c.username; role = c.role } });
  };

  public shared ({ caller }) func updateCredentialPassword(username : Text, newHashedPassword : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update credentials");
    };
    let found = credentials.find(func(c) { c.username == username });
    credentials := credentials.map(func(c) { if (c.username == username) { { c with hashedPassword = newHashedPassword } } else { c } });
    found != null;
  };

  // ---- Backup Data ----
  public type BackupData = {
    students : [Student];
    teachers : [Teacher];
    parents : [Parent];
    books : [Book];
    borrowRecords : [BorrowRecord];
    attendanceRecords : [AttendanceRecord];
    grades : [Grade];
    fees : [Fee];
    examResults : [ExamResult];
    exportedAt : Int;
  };

  public query ({ caller }) func getBackupData() : async BackupData {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can export backup data");
    };
    {
      students;
      teachers;
      parents;
      books;
      borrowRecords;
      attendanceRecords;
      grades;
      fees;
      examResults;
      exportedAt = Time.now();
    };
  };

};
