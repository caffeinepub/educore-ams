import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

function useActorAny() {
  const { actor, isFetching } = useActor();
  return { actor: actor as any, isFetching };
}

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

export function useSeedData() {
  const { actor, isFetching } = useActorAny();
  const qc = useQueryClient();
  return useQuery({
    queryKey: ["seed"],
    queryFn: async () => {
      const students = await actor.getStudents();
      if (students.length === 0) {
        await Promise.all([
          actor.addStudent("Alice Johnson", "alice@school.edu", "10", "A"),
          actor.addStudent("Bob Smith", "bob@school.edu", "11", "B"),
          actor.addStudent("Carol White", "carol@school.edu", "10", "A"),
          actor.addStudent("David Brown", "david@school.edu", "12", "C"),
        ]);
        await Promise.all([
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
          actor.addCourse("Mathematics", "Core math curriculum", BigInt(1)),
          actor.addCourse("Science", "Core science curriculum", BigInt(2)),
        ]);
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        const twoWeeks = new Date();
        twoWeeks.setDate(twoWeeks.getDate() + 14);
        await Promise.all([
          actor.addAssignment(
            mathId,
            "Math Homework",
            "Chapter 1-3 exercises",
            nextWeek.toISOString().split("T")[0],
          ),
          actor.addAssignment(
            sciId,
            "Science Lab Report",
            "Document your lab findings",
            twoWeeks.toISOString().split("T")[0],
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

export function useMarkAttendance() {
  const { actor } = useActorAny();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { studentId: bigint; classDate: string; status: string }) =>
      actor.markAttendance(p.studentId, p.classDate, p.status),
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
