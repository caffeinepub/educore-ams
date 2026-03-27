# EduCore AMS — Version 2

## Current State
Version 1 is live with: Admin/Teacher/Student role-based dashboards, student management, teacher management, library (books + borrow/return), attendance tracking, courses, assignments, announcements, and enrollment. Layout uses a fixed 240px sidebar (desktop only) and fixed top bar. No authentication — roles are switched via a dropdown. Sample data seeded on load.

## Requested Changes (Diff)

### Add
- **Internet Identity login**: Wire existing `authorization` component so users log in via II. Show login screen before app. After login, user's role is determined by their stored role (default guest → admin on first login for demo). Keep role-switcher for demo/preview purposes.
- **Mobile-responsive layout**: Collapsible sidebar with hamburger menu on mobile (< 768px). Overlay drawer sidebar. TopBar spans full width on mobile. Main content fills full width when sidebar is closed.
- **Grades & Marks**: Grade records per student per course (numeric score + letter grade + remarks). Admin/teacher can add/edit grades. Students see their own grades.
- **Exams Management**: Exam records (title, courseId, date, totalMarks). Admin can create/delete exams. Teachers see their course exams. Students see upcoming exams.
- **Fee Management**: Fee records per student (amount, type, status: paid/pending/overdue, dueDate). Admin can add fees, mark as paid. Students see their fee status.
- **Timetable/Schedule**: Timetable entries (day of week, time, courseId, teacherId, room). Admin manages timetable. Students/teachers see their schedules.
- **Notifications**: In-app notification records (targetRole, title, message, createdAt, read). Admin can push notifications. Bell icon shows unread count. Notification panel in TopBar.
- **Assignment Submissions**: Submission records (assignmentId, studentId, submittedAt, note). Students can submit assignments. Teachers see submissions.
- **Enhanced Teacher Dashboard**: My courses, my students, attendance marking interface, grade entry, my schedule.
- **Enhanced Student Dashboard**: My grades overview, upcoming exams, fee status, my schedule, my active borrows.
- **CSV Export**: Export buttons on Students, Teachers, Attendance, Grades tables to download CSV.
- **Profile pages**: View student/teacher profile with full details.

### Modify
- `App.tsx`: Add II login state, AuthGuard wrapping app. Mobile sidebar toggle state. Add new page routes.
- `Sidebar.tsx`: Becomes mobile-aware with hamburger, overlay on mobile, expanded teacher/student nav items.
- `TopBar.tsx`: Full-width on mobile, notification bell with badge + dropdown, hamburger menu button on mobile.
- `AdminDashboard.tsx`: Add charts (attendance rate, fee collection bar), quick-action buttons.
- `StudentDashboard.tsx`: Show grades, upcoming exams, fee status, borrowed books, schedule.
- `TeacherDashboard.tsx`: Show my courses, students, quick attendance, upcoming exams.

### Remove
- Nothing removed; all V1 features retained.

## Implementation Plan
1. Update backend: add Grade, Exam, Fee, Timetable, Notification, AssignmentSubmission types + CRUD methods.
2. Regenerate `backend.d.ts` bindings.
3. Frontend: wire II login with `useAuthClient` / `@icp-sdk/auth-client`. Show LoginPage when unauthenticated.
4. Make sidebar a responsive drawer on mobile with hamburger toggle in TopBar.
5. Add new pages: Grades, Exams, Fees, Timetable, Notifications.
6. Expand teacher and student nav items in sidebar.
7. Enhance dashboards with new data widgets.
8. Add CSV export utility and export buttons.
9. Add notification bell with badge and dropdown panel.
