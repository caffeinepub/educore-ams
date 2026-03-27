# EduCore AMS — Version 3: 12 New Features + Export + Role-Based Access

## Current State
Version 2 is live with:
- Admin/Teacher/Student dashboards with role switching
- Student, Teacher, Course, Library, Attendance, Grade, Exam, Fee, Timetable, Notification, Assignment Submission management
- Internet Identity login
- Mobile-responsive layout
- Seeded sample data
- UserProfile with role/linkedId linkage

## Requested Changes (Diff)

### Add
1. **PDF Export** — Export any data table (students, grades, attendance, fees) to PDF using jsPDF + autoTable
2. **Excel/CSV Export** — Export any table to Excel (.xlsx) using SheetJS (xlsx library)
3. **Role-Based Data Isolation** — Students/teachers only see data linked to their own account (linkedId)
4. **Event Calendar** — School events, holidays, exam dates on a calendar view (new backend: Event type)
5. **Study Materials** — Teachers attach study resources (links/notes) per course (new backend: StudyMaterial type)
6. **Internal Messaging** — Role-to-role message inbox (new backend: Message type)
7. **Disciplinary Records** — Admin tracks student incidents (new backend: DisciplinaryRecord type)
8. **Auto Report Cards** — Auto-generated PDF report card from grades per student per term
9. **Advanced Analytics** — Charts: enrollment trends, attendance rates, fee collection, grade distribution (recharts)
10. **School Settings** — Admin-managed school name, academic year, term dates (new backend: SchoolSettings)
11. **Parent Portal** — New "Parent" role in frontend that shows child's grades, attendance, fees, schedule
12. **Performance Tracker** — Student-level performance chart showing grade trends over time

### Modify
- App.tsx: Add new pages/routes for all 12 features, add Parent role
- Sidebar.tsx: Add new navigation items for each feature per role
- TopBar.tsx: Add Parent to role switcher
- Admin Dashboard: Add analytics charts section
- Student/Teacher Dashboards: Add data isolation so they only see their own records
- All data table pages: Add Export PDF and Export Excel buttons

### Remove
- Nothing removed — all existing functionality preserved

## Implementation Plan
1. Generate Motoko backend with 4 new types: Event, StudyMaterial, Message, DisciplinaryRecord, SchoolSettings
2. Install jsPDF + xlsx in frontend package.json
3. Create ExportUtils.ts helper for PDF/Excel export
4. Create new pages: Calendar.tsx, StudyMaterials.tsx, Messaging.tsx, DisciplinaryRecords.tsx, ReportCard.tsx, Analytics.tsx, Settings.tsx, ParentDashboard.tsx, PerformanceTracker.tsx
5. Wire role-based data isolation in Student/Teacher dashboard views using UserProfile.linkedId
6. Update Sidebar + TopBar + App.tsx routing to include all new pages
