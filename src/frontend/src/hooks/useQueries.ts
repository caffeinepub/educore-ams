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

export function useSchoolSettings() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["schoolSettings"],
    queryFn: async () => actor.getSchoolSettings(),
    enabled: !!actor && !isFetching,
  });
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["isStripeConfigured"],
    queryFn: async () => actor.isStripeConfigured(),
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
          actor.addCourse("Mathematics 101", "Core mathematics", t1),
          actor.addCourse("Science 101", "Core science", t2),
        ]);
        await Promise.all([
          actor.enrollStudentInCourse(s1, mathId),
          actor.enrollStudentInCourse(s2, mathId),
          actor.enrollStudentInCourse(s1, sciId),
          actor.enrollStudentInCourse(s3, sciId),
          actor.markAttendance(
            s1,
            new Date().toISOString().split("T")[0],
            "present",
          ),
          actor.markAttendance(
            s2,
            new Date().toISOString().split("T")[0],
            "absent",
          ),
          actor.addAssignment(
            mathId,
            "Algebra Homework",
            "Chapter 3 exercises",
            new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
          ),
          actor.addAnnouncement(
            mathId,
            "Welcome to Math 101",
            "Class starts Monday",
            new Date().toISOString().split("T")[0],
          ),
          actor.addGrade(
            s1,
            mathId,
            92,
            "A",
            "Excellent performance",
            new Date().toISOString().split("T")[0],
          ),
          actor.addGrade(
            s2,
            mathId,
            78,
            "B+",
            "Good effort",
            new Date().toISOString().split("T")[0],
          ),
          actor.addGrade(
            s3,
            sciId,
            85,
            "A-",
            "Good work",
            new Date().toISOString().split("T")[0],
          ),
          actor.addExam(
            mathId,
            "Midterm Exam",
            new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
            BigInt(100),
            "Hall A",
          ),
          actor.addFee(s1, 5000, "Tuition", "pending", "2026-03-31"),
          actor.addFee(s2, 5000, "Tuition", "paid", "2026-03-31"),
          actor.addFee(s3, 1200, "Library", "pending", "2026-03-31"),
          actor.addFee(s4, 3500, "Transport", "overdue", "2026-02-28"),
          actor.addNotification(
            "All",
            "Welcome to EduCore AMS",
            "Academic year has started. Welcome everyone!",
            new Date().toISOString().split("T")[0],
          ),
          actor.addNotification(
            "Student",
            "Exam Schedule Released",
            "Check the exams section for your upcoming exam schedule.",
            new Date().toISOString().split("T")[0],
          ),
        ]);
        qc.invalidateQueries();
      }
      return true;
    },
    enabled: !!actor && !isFetching,
    staleTime: Number.POSITIVE_INFINITY,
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

export function useMessages(role?: string) {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["messages", role],
    queryFn: async () =>
      role ? actor.getMessagesByRole(role) : actor.getMessages(),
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

export function useDisciplinaryRecords() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["disciplinaryRecords"],
    queryFn: async () => actor.getDisciplinaryRecords(),
    enabled: !!actor && !isFetching,
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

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
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["borrowRecords"] }),
        qc.invalidateQueries({ queryKey: ["books"] }),
      ]),
  });
}

export function useReturnBook() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (borrowId: bigint) => actor.returnBook(borrowId),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["borrowRecords"] }),
        qc.invalidateQueries({ queryKey: ["books"] }),
      ]),
  });
}

export function useMarkAttendance() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      studentId: bigint;
      classDate: string;
      status: string;
    }) => actor.markAttendance(p.studentId, p.classDate, p.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}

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

export function useEnrollStudent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { studentId: bigint; courseId: bigint }) =>
      actor.enrollStudentInCourse(p.studentId, p.courseId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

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
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assignments"] }),
  });
}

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

export function useDeleteFee() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteFee(id),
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

export function useAddEvent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      title: string;
      description: string;
      eventDate: bigint;
      eventType: string;
    }) =>
      actor.addEvent(p.title, p.description, p.eventDate, p.eventType as any),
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
        p.resourceType as any,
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

export function useSaveSchoolBranding() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      logoUrl: string;
      primaryColor: string;
      accentColor: string;
    }) => actor.saveSchoolBranding(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["schoolSettings"] }),
  });
}

export function useSavePaymentConfig() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: {
      stripePublishableKey: string;
      stripeSecretKey: string;
      razorpayKeyId: string;
      razorpayKeySecret: string;
    }) => {
      await actor.savePaymentConfig(p);
      if (p.stripeSecretKey) {
        await actor.setStripeConfiguration({
          secretKey: p.stripeSecretKey,
          allowedCountries: ["IN", "US", "GB"],
        });
      }
    },
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["schoolSettings"] }),
        qc.invalidateQueries({ queryKey: ["isStripeConfigured"] }),
      ]),
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActorAny();
  return useMutation({
    mutationFn: (p: {
      items: Array<{
        productName: string;
        productDescription: string;
        quantity: bigint;
        priceInCents: bigint;
        currency: string;
      }>;
      successUrl: string;
      cancelUrl: string;
    }) => actor.createCheckoutSession(p.items, p.successUrl, p.cancelUrl),
  });
}

// ── Parents ───────────────────────────────────────────────────────────────────

export function useParents() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["parents"],
    queryFn: async () => actor.getParents(),
    enabled: !!actor && !isFetching,
  });
}

export function useCreateParent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      name: string;
      email: string;
      phone: string;
      studentId: bigint;
    }) => actor.addParent(p.name, p.email, p.phone, p.studentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["parents"] }),
  });
}

export function useUpdateParent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      id: bigint;
      name: string;
      email: string;
      phone: string;
      studentId: bigint;
    }) => actor.updateParent(p.id, p.name, p.email, p.phone, p.studentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["parents"] }),
  });
}

export function useDeleteParent() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.deleteParent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["parents"] }),
  });
}

// ── Credentials ───────────────────────────────────────────────────────────────

export function useListCredentials() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["credentials"],
    queryFn: async () =>
      actor.listCredentials() as Promise<
        Array<{ username: string; role: string }>
      >,
    enabled: !!actor && !isFetching,
  });
}

export function useCreateCredential() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      username: string;
      hashedPassword: string;
      role: string;
      principalId: string;
    }) =>
      actor.createCredential(
        p.username,
        p.hashedPassword,
        p.role,
        p.principalId,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["credentials"] }),
  });
}

export function useDeleteCredential() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (username: string) => actor.deleteCredential(username),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["credentials"] }),
  });
}

// ── Call Requests (WebRTC) ────────────────────────────────────────────────────

export function useGetCallRequests() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["callRequests"],
    queryFn: async () =>
      actor.getCallRequests() as Promise<
        Array<{
          id: bigint;
          studentId: bigint;
          teacherId: bigint;
          offer: string;
          answer: string;
          status: string;
          createdAt: bigint;
        }>
      >,
    enabled: !!actor && !isFetching,
    refetchInterval: 5000,
  });
}

export function useAddCallRequest() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { studentId: bigint; teacherId: bigint; offer: string }) =>
      actor.addCallRequest(
        p.studentId,
        p.teacherId,
        p.offer,
      ) as Promise<bigint>,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["callRequests"] }),
  });
}

export function useUpdateCallRequest() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { id: bigint; status: string; answer: string }) =>
      actor.updateCallRequest(p.id, p.status, p.answer) as Promise<boolean>,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["callRequests"] }),
  });
}

// ── Caller User Profile (backend-driven) ──────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["callerUserProfile"],
    queryFn: async () => {
      const result = (await actor.getCallerUserProfile()) as
        | []
        | [{ name: string; role: string; linkedId: [] | [bigint] }];
      return result.length > 0 ? result[0] : null;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { name: string; role: string; linkedId: [] | [bigint] }) =>
      actor.saveCallerUserProfile(p),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["callerUserProfile"] }),
  });
}

// ── Reminders ─────────────────────────────────────────────────────────────────

export function useReminders() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["reminders"],
    queryFn: async () => actor.getReminders(),
    enabled: !!actor && !isFetching,
  });
}

export function useUnreadReminderCount() {
  const { actor, isFetching } = useActorAny();
  return useQuery({
    queryKey: ["unreadReminderCount"],
    queryFn: async () => actor.getUnreadReminderCount(),
    enabled: !!actor && !isFetching,
  });
}

export function useAddReminder() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: {
      title: string;
      message: string;
      reminderType: string;
      targetRole: string;
    }) => actor.addReminder(p.title, p.message, p.reminderType, p.targetRole),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["reminders"] }),
        qc.invalidateQueries({ queryKey: ["unreadReminderCount"] }),
      ]),
  });
}

export function useMarkReminderRead() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor.markReminderRead(id),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["reminders"] }),
        qc.invalidateQueries({ queryKey: ["unreadReminderCount"] }),
      ]),
  });
}

export function useMarkAllRemindersRead() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => actor.markAllRemindersRead(),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["reminders"] }),
        qc.invalidateQueries({ queryKey: ["unreadReminderCount"] }),
      ]),
  });
}

// Note: Backend has no deleteNotification or markNotificationRead.
// UI handles deletion locally via optimistic filtering.
export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (_id: bigint) => true as boolean,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
