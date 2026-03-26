# EduCore AMS

## Current State
Empty project with backend and frontend scaffolding.

## Requested Changes (Diff)

### Add
- Multi-role authentication: Admin, Teacher, Student
- Dashboard per role (Admin, Teacher, Student)
- Student Information System: student profiles with name, email, grade, class
- Library Management: book catalog, borrow/return tracking per student
- Attendance System: mark attendance per class/date, view attendance records
- Learning Management System (LMS): courses, assignments, and announcements
- Admin panels for managing users (students, teachers), books, courses
- Profile images for users via blob storage
- Data export functionality (CSV)

### Modify
- N/A (new project)

### Remove
- N/A

## Implementation Plan
1. Backend: authorization with roles (Admin, Teacher, Student), student profiles, library books + borrowing, attendance records, courses + assignments + announcements, blob storage for profile images
2. Frontend: login/register flow, role-based routing, Admin dashboard (manage students/teachers/books/courses), Teacher dashboard (attendance, assignments), Student dashboard (schedule, library, assignments)
