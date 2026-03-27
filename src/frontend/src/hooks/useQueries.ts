import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

function useActorAny() {
  const { actor, isFetching } = useActor();
  return { actor: actor as any, isFetching };
}

// ── Core queries ──────────────────────────────────────────────────────────────

export function useDashboardStats() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["dashboardStats"],
    queryFn: async () => actor.getDashboardStats(),
    enabled: !!actor && !isFetching,
  });
}

export function useStudents() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["students"],
    queryFn: async () => actor.getStudents(),
    enabled: !!actor && !isFetching,
  });
}

export function useTeachers() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["teachers"],
    queryFn: async () => actor.getTeachers(),
    enabled: !!actor && !isFetching,
  });
}

export function useBooks() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["books"],
    queryFn: async () => actor.getBooks(),
    enabled: !!actor && !isFetching,
  });
}

export function useBorrowRecords() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["borrowRecords"],
    queryFn: async () => actor.getBorrowRecords(),
    enabled: !!actor && !isFetching,
  });
}

export function useAttendance() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["attendance"],
    queryFn: async () => actor.getAttendance(),
    enabled: !!actor && !isFetching,
  });
}

export function useCourses() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["courses"],
    queryFn: async () => actor.getCourses(),
    enabled: !!actor && !isFetching,
  });
}

export function useAssignments() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["assignments"],
    queryFn: async () => actor.getAssignments(),
    enabled: !!actor && !isFetching,
  });
}

export function useAnnouncements() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async () => actor.getAnnouncements(),
    enabled: !!actor && !isFetching,
  });
}

// ── New V2 queries ────────────────────────────────────────────────────────────

export function useGrades() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["grades"],
    queryFn: async () => actor.getGrades(),
    enabled: !!actor && !isFetching,
  });
}

export function useExams() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["exams"],
    queryFn: async () => actor.getExams(),
    enabled: !!actor && !isFetching,
  });
}

export function useFees() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["fees"],
    queryFn: async () => actor.getFees(),
    enabled: !!actor && !isFetching,
  });
}

export function useTimetable() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["timetable"],
    queryFn: async () => actor.getTimetable(),
    enabled: !!actor && !isFetching,
  });
}

export function useNotifications() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => actor.getNotifications(),
    enabled: !!actor && !isFetching,
  });
}

export function useSubmissions() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["submissions"],
    queryFn: async () => actor.getSubmissions(),
    enabled: !!actor && !isFetching,
  });
}

// ── V3 queries ────────────────────────────────────────────────────────────────

export function useEvents() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["events"],
    queryFn: async () => actor.getEvents(),
    enabled: !!actor && !isFetching,
  });
}

export function useStudyMaterials() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["studyMaterials"],
    queryFn: async () => actor.getStudyMaterials(),
    enabled: !!actor && !isFetching,
  });
}

export function useMessages(role: string) {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["messages", role],
    queryFn: async () => actor.getMessagesByRole(role),
    enabled: !!actor && !isFetching,
  });
}

export function useDisciplinaryRecords() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["disciplinaryRecords"],
    queryFn: async () => actor.getDisciplinaryRecords(),
    enabled: !!actor && !isFetching,
  });
}

export function useSchoolSettings() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["schoolSettings"],
    queryFn: async () => actor.getSchoolSettings(),
    enabled: !!actor && !isFetching,
  });
}

// ── Seed ─────────────────────────────────────────────────────────────────────

export function useSeedData() {
  const { actor, isFetching } = useActorAny();
  const qc = useQueryClient();
  return useQuery({
    queryKey: ["seed"],
    queryFn: async () => {
      const students = await actor.getStudents();
      if (students.length === 0) {
        const [s1, s2, s3, s4] = await Promise.all([
          actor.addStudent("Alice Johnson", "alice@school.edu", "10", "A"),
          actor.addStudent("Bob Smith", "bob@school.edu", "11", "B"),
          actor.addStudent("Carol White", "carol@school.edu", "10", "A"),
          actor.addStudent("David Brown", "david@school.edu", "12", "C"),
        ]);
        const [t1, t2] = await Promise.all([
          actor.addTeacher("Ms. Sarah Lee", "sarah@school.edu", "Mathematics"),
          actor.addTeacher("Mr. James Wilson", "james@school.edu", "Science"),
        ]);
        await Promise.all([
          actor.addBook(
            "Introduction to Algebra",
            "J. Smith",
            "978-0-001",
            BigInt(3),
          ),
          actor.addBook(
            "Physics Fundamentals",
            "A. Brown",
            "978-0-002",
            BigInt(3),
          ),
          actor.addBook("World History", "C. Davis", "978-0-003", BigInt(3)),
        ]);
        const [mathId, sciId] = await Promise.all([
          actor.addCourse("Mathematics", "Core math curriculum", t1),
          actor.addCourse("Science", "Core science curriculum", t2),
        ]);
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        const twoWeeks = new Date();
        twoWeeks.setDate(twoWeeks.getDate() + 14);
        const [asgn1, asgn2] = await Promise.all([
          actor.addAssignment(
            mathId,
            "Math Homework Ch.1-3",
            "Complete exercises from chapters 1 through 3",
            nextWeek.toISOString().split("T")[0],
          ),
          actor.addAssignment(
            sciId,
            "Science Lab Report",
            "Document your lab findings from the last experiment",
            twoWeeks.toISOString().split("T")[0],
          ),
        ]);
        const today = new Date().toISOString().split("T")[0];
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yday = yesterday.toISOString().split("T")[0];
        // Attendance
        await Promise.all([
          actor.markAttendance(s1, today, "Present"),
          actor.markAttendance(s2, today, "Present"),
          actor.markAttendance(s3, today, "Late"),
          actor.markAttendance(s4, today, "Absent"),
          actor.markAttendance(s1, yday, "Present"),
          actor.markAttendance(s2, yday, "Absent"),
        ]);
        // Enroll students
        await Promise.all([
          actor.enrollStudentInCourse(s1, mathId),
          actor.enrollStudentInCourse(s2, mathId),
          actor.enrollStudentInCourse(s3, sciId),
          actor.enrollStudentInCourse(s4, sciId),
        ]);
        // Grades
        await Promise.all([
          actor.addGrade(s1, mathId, 92, "A", "Excellent performance", today),
          actor.addGrade(s2, mathId, 78, "B+", "Good effort", today),
          actor.addGrade(s3, sciId, 85, "A-", "Strong lab work", today),
          actor.addGrade(s4, sciId, 61, "D+", "Needs improvement", today),
        ]);
        // Exams
        const examDate1 = new Date();
        examDate1.setDate(examDate1.getDate() + 10);
        const examDate2 = new Date();
        examDate2.setDate(examDate2.getDate() + 14);
        await Promise.all([
          actor.addExam(
            mathId,
            "Midterm Exam",
            examDate1.toISOString().split("T")[0],
            BigInt(100),
            "Room 101",
          ),
          actor.addExam(
            sciId,
            "Science Practical",
            examDate2.toISOString().split("T")[0],
            BigInt(50),
            "Lab 3",
          ),
        ]);
        // Fees
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);
        const overdue = new Date();
        overdue.setDate(overdue.getDate() - 5);
        await Promise.all([
          actor.addFee(
            s1,
            500,
            "Tuition",
            "paid",
            dueDate.toISOString().split("T")[0],
          ),
          actor.addFee(
            s2,
            500,
            "Tuition",
            "pending",
            dueDate.toISOString().split("T")[0],
          ),
          actor.addFee(
            s3,
            150,
            "Library",
            "pending",
            dueDate.toISOString().split("T")[0],
          ),
          actor.addFee(
            s4,
            500,
            "Tuition",
            "overdue",
            overdue.toISOString().split("T")[0],
          ),
        ]);
        // Timetable
        await Promise.all([
          actor.addTimetableEntry(
            mathId,
            t1,
            "Monday",
            "08:00",
            "09:30",
            "Room 201",
          ),
          actor.addTimetableEntry(
            mathId,
            t1,
            "Wednesday",
            "08:00",
            "09:30",
            "Room 201",
          ),
          actor.addTimetableEntry(
            sciId,
            t2,
            "Tuesday",
            "10:00",
            "11:30",
            "Lab 2",
          ),
          actor.addTimetableEntry(
            sciId,
            t2,
            "Thursday",
            "10:00",
            "11:30",
            "Lab 2",
          ),
        ]);
        // Notifications
        await Promise.all([
          actor.addNotification(
            "All",
            "Welcome to EduCore AMS V3",
            "Version 3 is live with 12 new features including Calendar, Messaging, Analytics, and more!",
            today,
          ),
          actor.addNotification(
            "Student",
            "Midterm Exam Schedule Released",
            "Please check the exams section for your midterm schedule and venue details.",
            today,
          ),
          actor.addNotification(
            "Teacher",
            "Grade Submission Reminder",
            "Please submit all pending grades by end of this week.",
            today,
          ),
        ]);
        // Submissions
        await Promise.all([
          actor.submitAssignment(asgn1, s1, today, "Completed all exercises."),
          actor.submitAssignment(asgn2, s3, today, "Lab report attached."),
        ]);
        // Events (Calendar)
        const holiday = new Date();
        holiday.setDate(holiday.getDate() + 5);
        const examEvent = new Date();
        examEvent.setDate(examEvent.getDate() + 10);
        const meeting = new Date();
        meeting.setDate(meeting.getDate() + 3);
        await Promise.all([
          actor.addEvent(
            "Spring Break",
            "School holiday - Spring break week",
            BigInt(holiday.getTime()) * 1_000_000n,
            "holiday",
          ),
          actor.addEvent(
            "Midterm Exams",
            "Week of midterm examinations for all grades",
            BigInt(examEvent.getTime()) * 1_000_000n,
            "exam",
          ),
          actor.addEvent(
            "Parent-Teacher Meeting",
            "Quarterly parent-teacher conference",
            BigInt(meeting.getTime()) * 1_000_000n,
            "meeting",
          ),
        ]);
        // Study Materials
        await Promise.all([
          actor.addStudyMaterial(
            mathId,
            "Algebra Basics PDF",
            "Introduction to algebraic equations and solving techniques",
            "https://www.khanacademy.org/math/algebra",
            "link",
            t1,
          ),
          actor.addStudyMaterial(
            sciId,
            "Science Lab Manual",
            "Complete lab procedures and safety guidelines",
            "https://www.khanacademy.org/science",
            "pdf",
            t2,
          ),
        ]);
        // Messages
        await Promise.all([
          actor.sendMessage(
            "Admin",
            "Teacher",
            "Grade Deadline",
            "Please ensure all grades are submitted by Friday.",
          ),
          actor.sendMessage(
            "Teacher",
            "Student",
            "Assignment Reminder",
            "Don't forget to submit your assignments before the due date.",
          ),
        ]);
        // School Settings
        const termStart = new Date();
        termStart.setMonth(0, 15);
        const termEnd = new Date();
        termEnd.setMonth(4, 30);
        await actor.saveSchoolSettings({
          schoolName: "EduCore Academy",
          academicYear: new Date().getFullYear().toString(),
          currentTerm: "Term 1",
          termStartDate: BigInt(termStart.getTime()) * 1_000_000n,
          termEndDate: BigInt(termEnd.getTime()) * 1_000_000n,
          principalName: "Dr. Emily Thompson",
          address: "123 Education Lane, Knowledge City",
          phone: "+1 (555) 123-4567",
        });
        qc.invalidateQueries();
      }
      return true;
    },
    enabled: !!actor && !isFetching,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

// ── Student mutations ─────────────────────────────────────────────────────────

export function useAddStudent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      name: string;
      email: string;
      grade: string;
      classSection: string;
    }) => actor.addStudent(p.name, p.email, p.grade, p.classSection),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useUpdateStudent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      id: bigint;
      name: string;
      email: string;
      grade: string;
      classSection: string;
    }) => actor.updateStudent(p.id, p.name, p.email, p.grade, p.classSection),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useDeleteStudent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteStudent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

// ── Teacher mutations ─────────────────────────────────────────────────────────

export function useAddTeacher() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { name: string; email: string; subject: string }) =>
      actor.addTeacher(p.name, p.email, p.subject),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

export function useUpdateTeacher() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      id: bigint;
      name: string;
      email: string;
      subject: string;
    }) => actor.updateTeacher(p.id, p.name, p.email, p.subject),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

export function useDeleteTeacher() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteTeacher(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

// ── Book mutations ────────────────────────────────────────────────────────────

export function useAddBook() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      title: string;
      author: string;
      isbn: string;
      totalCopies: bigint;
    }) => actor.addBook(p.title, p.author, p.isbn, p.totalCopies),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useDeleteBook() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteBook(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["books"] }),
  });
}

export function useBorrowBook() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      studentId: bigint;
      bookId: bigint;
      borrowDate: string;
      returnDate: string;
    }) => actor.borrowBook(p.studentId, p.bookId, p.borrowDate, p.returnDate),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["borrowRecords"] }),
  });
}

export function useReturnBook() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.returnBook(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["borrowRecords"] }),
  });
}

// ── Attendance mutations ──────────────────────────────────────────────────────

export function useMarkAttendance() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { studentId: bigint; classDate: string; status: string }) =>
      actor.markAttendance(p.studentId, p.classDate, p.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}

// ── Course mutations ──────────────────────────────────────────────────────────

export function useAddCourse() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      title: string;
      description: string;
      teacherId: bigint;
    }) => actor.addCourse(p.title, p.description, p.teacherId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useDeleteCourse() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteCourse(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useEnrollStudentInCourse() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { studentId: bigint; courseId: bigint }) =>
      actor.enrollStudentInCourse(p.studentId, p.courseId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

// ── Assignment mutations ──────────────────────────────────────────────────────

export function useAddAssignment() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      courseId: bigint;
      title: string;
      description: string;
      dueDate: string;
    }) => actor.addAssignment(p.courseId, p.title, p.description, p.dueDate),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assignments"] }),
  });
}

export function useAddAnnouncement() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      courseId: bigint;
      title: string;
      content: string;
      createdAt: string;
    }) => actor.addAnnouncement(p.courseId, p.title, p.content, p.createdAt),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["announcements"] }),
  });
}

export function useSubmitAssignment() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      assignmentId: bigint;
      studentId: bigint;
      submittedAt: string;
      note: string;
    }) =>
      actor.submitAssignment(
        p.assignmentId,
        p.studentId,
        p.submittedAt,
        p.note,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["submissions"] }),
  });
}

// ── Grade mutations ───────────────────────────────────────────────────────────

export function useAddGrade() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      studentId: bigint;
      courseId: bigint;
      score: number;
      letterGrade: string;
      remarks: string;
      gradedAt: string;
    }) =>
      actor.addGrade(
        p.studentId,
        p.courseId,
        p.score,
        p.letterGrade,
        p.remarks,
        p.gradedAt,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["grades"] }),
  });
}

export function useUpdateGrade() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      gradeId: bigint;
      studentId: bigint;
      courseId: bigint;
      score: number;
      letterGrade: string;
      remarks: string;
      gradedAt: string;
    }) =>
      actor.updateGrade(
        p.gradeId,
        p.studentId,
        p.courseId,
        p.score,
        p.letterGrade,
        p.remarks,
        p.gradedAt,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["grades"] }),
  });
}

export function useDeleteGrade() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteGrade(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["grades"] }),
  });
}

// ── Exam mutations ────────────────────────────────────────────────────────────

export function useAddExam() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      courseId: bigint;
      title: string;
      examDate: string;
      totalMarks: bigint;
      venue: string;
    }) => actor.addExam(p.courseId, p.title, p.examDate, p.totalMarks, p.venue),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["exams"] }),
  });
}

export function useDeleteExam() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteExam(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["exams"] }),
  });
}

// ── Fee mutations ─────────────────────────────────────────────────────────────

export function useAddFee() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      studentId: bigint;
      amount: number;
      feeType: string;
      status: string;
      dueDate: string;
    }) => actor.addFee(p.studentId, p.amount, p.feeType, p.status, p.dueDate),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fees"] }),
  });
}

export function useMarkFeePaid() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { feeId: bigint; paidDate: string }) =>
      actor.markFeePaid(p.feeId, p.paidDate),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fees"] }),
  });
}

export function useDeleteFee() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteFee(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fees"] }),
  });
}

// ── Timetable mutations ───────────────────────────────────────────────────────

export function useAddTimetableEntry() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      courseId: bigint;
      teacherId: bigint;
      dayOfWeek: string;
      startTime: string;
      endTime: string;
      room: string;
    }) =>
      actor.addTimetableEntry(
        p.courseId,
        p.teacherId,
        p.dayOfWeek,
        p.startTime,
        p.endTime,
        p.room,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}

export function useDeleteTimetableEntry() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteTimetableEntry(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["timetable"] }),
  });
}

// ── Notification mutations ────────────────────────────────────────────────────

export function useAddNotification() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      targetRole: string;
      title: string;
      message: string;
      createdAt: string;
    }) => actor.addNotification(p.targetRole, p.title, p.message, p.createdAt),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

// ── V3 mutations ──────────────────────────────────────────────────────────────

export function useAddEvent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      title: string;
      description: string;
      eventDate: bigint;
      eventType: string;
    }) => actor.addEvent(p.title, p.description, p.eventDate, p.eventType),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["events"] }),
  });
}

export function useDeleteEvent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteEvent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["events"] }),
  });
}

export function useAddStudyMaterial() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      courseId: bigint;
      title: string;
      description: string;
      resourceUrl: string;
      resourceType: string;
      uploadedBy: bigint;
    }) =>
      actor.addStudyMaterial(
        p.courseId,
        p.title,
        p.description,
        p.resourceUrl,
        p.resourceType,
        p.uploadedBy,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["studyMaterials"] }),
  });
}

export function useDeleteStudyMaterial() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteStudyMaterial(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["studyMaterials"] }),
  });
}

export function useSendMessage() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      fromRole: string;
      toRole: string;
      subject: string;
      body: string;
    }) => actor.sendMessage(p.fromRole, p.toRole, p.subject, p.body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useMarkMessageRead() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.markMessageRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useDeleteMessage() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteMessage(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useAddDisciplinaryRecord() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      studentId: bigint;
      incidentDate: bigint;
      incidentType: string;
      description: string;
      actionTaken: string;
      recordedBy: string;
    }) =>
      actor.addDisciplinaryRecord(
        p.studentId,
        p.incidentDate,
        p.incidentType,
        p.description,
        p.actionTaken,
        p.recordedBy,
      ),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["disciplinaryRecords"] }),
  });
}

export function useDeleteDisciplinaryRecord() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteDisciplinaryRecord(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["disciplinaryRecords"] }),
  });
}

export function useSaveSchoolSettings() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      schoolName: string;
      academicYear: string;
      currentTerm: string;
      termStartDate: bigint;
      termEndDate: bigint;
      principalName: string;
      address: string;
      phone: string;
    }) => actor.saveSchoolSettings(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["schoolSettings"] }),
  });
}
