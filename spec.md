# EduCore AMS - Version 7

## Current State
EduCore AMS is a full-stack Academic Management System with:
- Multi-role dashboards (Admin, Teacher, Student, Parent)
- Student/Teacher/Library/Attendance/Exams/Fees/Grades/Timetable/Messaging modules
- School branding settings (name, logo, colors) saved to backend
- Stripe payment gateway integration
- QR code attendance scanning
- Student ID cards with QR codes
- WebRTC video calls
- Role-based data isolation
- PDF/Excel export
- Footer: "© KgeSatna 2026. Built with ❤️ using caffeine.ai"

## Requested Changes (Diff)

### Add
1. **Profile photo upload** for Student, Teacher, Parent, Admin using blob-storage
2. **Colorful ID Cards** for all roles (Student, Teacher, Parent, Admin) with QR code encoding full info — inspired by reference image (school logo top left, colored header bar, photo top right, fields below, QR bottom left, validity, principal signature area)
3. **Default KGE Satna institution info** pre-filled in SchoolSettings (schoolName="Knowledge Group of Educations - Satna", address, phone, etc.)
4. **Branding-linked ID cards** — when branding (school name, logo, colors) is updated via Settings > Branding, ID cards automatically reflect the new values
5. **Daily attendance tracking** — students see their full attendance history day by day
6. **Teacher attendance edit limit** — teacher can only edit/update attendance records max 2 times per day (tracked per teacher per day)
7. **Admin fee & book due reminders** — admin can send targeted reminders for pending fees and overdue library books; new "Reminders" tab in Notifications
8. **Red bubble notification badges** — unread reminders/notifications show as small red badge on nav icons
9. **Settings > Backup** button — downloads all data (students, teachers, parents, admin, institution) in PDF/Excel/CSV format, filterable by date range
10. **Parent profile** with photo upload and parent ID card with QR

### Modify
1. Remove "Built with ❤️ using caffeine.ai" from all footer occurrences across the entire frontend
2. Update branding Settings default to KGE Satna info
3. School branding updates must propagate to ID cards in real-time
4. Student/Teacher types already have `profileImageId` — extend Parent and Admin types similarly
5. Attendance: add `editedBy` and `editCount` tracking per teacher per day

### Remove
- The text "Built with ❤️ using caffeine.ai" from all footers

## Implementation Plan
1. Backend: Add Reminder type and state; addReminder, getReminders, getUnreadReminderCount endpoints
2. Backend: Add attendanceEditLog for teacher edit attempt tracking (teacherId + date → count)
3. Backend: Add Parent and Admin types with profileImageId; update saveParent, getParents, saveAdmin endpoints
4. Backend: Add getBackupData endpoint returning all data as structured record
5. Backend: Update default SchoolSettings to KGE Satna values when first accessed
6. Frontend: Profile photo upload (camera/file) for all roles using blob-storage
7. Frontend: Colorful ID card component — gradient header with school colors, logo, photo, fields, QR, validity — for Student/Teacher/Parent/Admin
8. Frontend: Remove all occurrences of "Built with ❤️ using caffeine.ai" from footer
9. Frontend: Pre-fill KGE Satna info as defaults in branding settings form
10. Frontend: Red bubble badges on nav/sidebar for unread reminder count
11. Frontend: Admin Reminders tab — send fee reminder, book due reminder, custom reminder to specific role
12. Frontend: Teacher attendance edit — enforce 2 attempts/day limit, show remaining attempts counter
13. Frontend: Settings > Backup tab with date range filter, role selector, format selector (PDF/Excel/CSV), download button
14. Frontend: Daily attendance view for students (calendar heatmap or list grouped by date)
