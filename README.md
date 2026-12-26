# Employee Management System (EMS)

Frontend-only Angular internship assignment for WEBRELIER SOFTWARE SOLUTIONS PVT. LTD.

## Scope

This is a completion update for the existing Module 1–5 project, not a second Angular workspace. Keep the already working login, authentication guards, admin layout, navbar, sidebar, footer, data services, mock data, Bootstrap configuration and root app files.

The replacement/additional files implement the rest of the assignment:
- Employee directory with search by name, employee code and email, department/designation/status filters, sorting and pagination.
- Shared reactive add/edit form, unique employee code/email validation, dependent designations and optional local photo preview.
- Profile details, activate/deactivate, permanent delete with confirmation.
- Department and designation forms, CRUD, searches, status filters, safe deletion and relationship rules through existing services.
- Dynamic dashboard, status and departmental charts, recent records, recent joiners and sample data reset.
- Shared avatar, status badge, confirmation dialog and feedback component.

## Prerequisites and start

Use your mentor-approved Angular CLI / Node.js version and the working Module 5 project.

```powershell
cd "C:\Users\Admin\OneDrive\Desktop\WebRelier\Angular\employee-management-system"
npm install
ng build
ng serve --open
```

Open http://localhost:4200.

Demo credentials: admin@ems.com / Admin@123 (from Module 4).

## Apply this update

1. Stop ng serve with Ctrl+C and back up your current project or commit it to Git.
2. Open each source file in this update and copy to the same relative file path inside your existing project, replacing only matching files. Create missing folders. Alternatively, extract the ZIP in a separate folder and merge its src folder into the project's src folder, allowing the listed files to overwrite existing copies.
3. Copy this README to the project root if desired.
4. Run ng build and ng serve --open. No chart library or additional dependency is required.

The code expects the exact exported symbols and methods from Modules 1–5, particularly AuthService, StorageService, EmployeeService, DepartmentService, DesignationService, authGuard, authChildGuard, guestGuard, Login and AdminLayout.

## Routes

| Route | Purpose |
| --- | --- |
| /login | Demo administrator login |
| /dashboard | Workforce summaries and charts |
| /employees | Directory and actions |
| /employees/add | New employee |
| /employees/edit/:id | Edit existing employee |
| /employees/view/:id | Employee profile |
| /departments | Department CRUD |
| /designations | Designation CRUD |

The admin routes sit in the existing guarded layout and nested RouterOutlet.

## Angular implementation

- Services: business logic and centralized data; BehaviorSubject streams publish updates.
- Signals: toSignal bridges those observables to the view; computed creates derived lists, counts and page slices.
- Dependency injection: inject obtains existing service instances.
- Reactive Forms: nonNullable FormBuilder, built-in and custom validators. Numeric dropdown IDs use ngValue so IDs stay numbers.
- Routing: lazy-loaded standalone pages, ActivatedRoute parameters, child guards and RouterLink.
- Component communication: inputs supply status/avatar values. The reusable confirmation dialog uses ViewChild and a callback to execute an action only after confirmation.
- Pipes: DatePipe formats dates and DecimalPipe formats percentages.
- LocalStorage: existing services persist each dataset under ems_employees, ems_departments and ems_designations. The reset action removes only those three datasets and reloads so the services reseed them. Login and sidebar preferences stay intact.

## Manual acceptance tests

Use fictional records only. Run ng build before submission.

1. Verify valid/invalid demo login, route guards, logout, mobile navigation and sidebar collapse.
2. On Employees, verify 25 initial mock employees (unless previously changed), 5/10/25 rows, search for EMP001, search by full name/email, test all three filters together, sort all four fields ascending/descending, navigate pages, and test an empty search result.
3. Add a fictional employee using a unique code and email, an active department and a matching designation. Check that mismatched choices cannot be saved. Test required fields, duplicate code/email, invalid name, phone and future date. Verify the new profile, returned directory and dashboard count.
4. Edit the employee, keeping the same email/code, then change department and designation. Check persistence after refresh. Test photo upload using a small JPEG/PNG/WebP and remove it.
5. Deactivate, cancel a delete confirmation, reactivate, then optionally permanently delete your test employee. Verify dashboard counts and persistence.
6. Create a department with a new name, edit it, then create a designation in it. Reject duplicate department names and duplicate designation titles within the same department. Test the same designation title in a different department.
7. Assign a test employee to the department/designation. Try deleting both: service validation should reject both. Reassign or delete the test employee, remove the designation, then delete the unused department. Verify counts update after all actions.
8. Review the department chart, employment-status chart, recent employees and recent joiners. Test dashboard reset only if you are willing to discard all saved business records.
9. Test desktop at 1440px, tablet at 768px and mobile at 375px. Tables should scroll inside their cards.
10. Capture your own screenshots of dashboard, employee list, add/edit form, profile, departments and designations. Record a short demo and be ready to explain the files.

## Limits and choices

- Browser-only demo authentication is not secure production authentication. Do not use real employee data or passwords.
- No backend/database/API, payroll, attendance or leave approval workflows.
- The existing services require an active department and designation when saving or reactivating an employee. If historical assignments are now inactive, reassign to active options or reactivate the department/designation first. Deactivation retains references; to permanently delete a department/designation, no employee (including inactive employees) may reference it. Departments must also have no designations.
- Optional permanent employee deletion is provided; prefer deactivation.
- Images are limited to 150 KB each to conserve LocalStorage. Storage quota and permission errors are displayed when the existing service throws. Avoid storing sensitive personal information.
- New records get optional createdAt timestamps. Original records lack creation timestamps; the dashboard uses IDs as a fallback. Existing saved records remain compatible.
- No cross-tab synchronization; LocalStorage is scoped to the browser and origin. Existing demo session expiration remains checked during guarded navigation and session restoration.
- Source files passed strict Angular 21 compiler and template checks against a test harness matching the public interfaces of Modules 1–5. The actual Windows workspace was not available, so a production build, runtime/browser tests, screenshots and demonstration must be completed there.
