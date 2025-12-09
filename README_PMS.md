# Performance Management System (PMS) - Frontend Prototype

## Overview
A comprehensive, frontend-only PMS prototype for ~350 employees built with React, featuring role-based access control, Excel/CSV import/export, and complete performance review workflows.

## Key Features Implemented

### 1. **Role-Based Access Control**
- **9 Roles**: Employee, Reporting Manager, Reviewer1-4, Functional Head, HR, CEO
- **Dynamic Navigation**: Menu items change based on current role
- **Role Switcher**: Dropdown in header to test different user perspectives
- **Current User Display**: Shows name, employee code, and avatar

### 2. **Employee Data Management** (HR Only)
- **Spreadsheet-like Grid**: Displays all employee data in a table
- **CRUD Operations**: 
  - Add new employees via modal form
  - Edit existing employees
  - Delete employees with confirmation
- **Excel/CSV Import**: Upload bulk employee data using xlsx library
- **Excel Export**: Download complete employee list
- **11 Data Fields**: EmployeeCode, Name, Email, Dept, SubDept, Designation, ReportingManager, Reviewer1-4, FunctionalHead

### 3. **Goal Setting Workflow**
**For Employees:**
- Create goals with KRAs (Key Result Areas)
- Add multiple KPIs per KRA with target and weightage
- Save as draft
- Submit for Reviewer1 approval
- View all personal goals with status

**For Reviewer1:**
- View submitted goals queue
- Approve or reject goals
- Add remarks/feedback

### 4. **Final Review Workflow**
**Sequential Review Process:**
1. **Employee**: Self-assessment with rating (1-5), remarks, and evidence upload
2. **Reviewer1**: Review and rate → passes to Reviewer2
3. **Reviewer2**: Review and rate → passes to Reviewer3
4. **Reviewer3**: Review and rate → passes to Reviewer4
5. **Reviewer4**: Final review and rating

**Status Tracking:**
- Real-time status for each review stage
- Color-coded badges (Pending, In Progress, Completed, Not Started)
- Evidence/attachment upload support

### 5. **Reports & Analytics** (HR, CEO, Functional Head)
**Overview Stats:**
- Total Employees
- Goals Completed/Pending
- Reviews In Progress/Completed

**Department-wise Summary:**
- Employee count per department
- Goals breakdown
- Completion percentages

**Employee Performance Summary:**
- Individual employee metrics
- Goals and reviews count
- Filterable by department

**Export Functionality:**
- One-click Excel export
- Comprehensive performance data

### 6. **Reminder System** (HR Only)
**Send Reminders:**
- Target: All Employees or Specific Department
- Custom message input
- Bulk notification simulation

**Reminder History:**
- Timestamp tracking
- Recipient count
- Message archive

### 7. **Audit Log** (HR Only)
**Complete Activity Tracking:**
- All system actions logged
- User and role information
- Timestamp for each activity
- Search functionality
- Color-coded action types (Added, Updated, Deleted, etc.)

### 8. **Dashboard** (All Roles)
**Role-specific views:**
- Pending tasks section
- Statistics cards
- Recent activity feed
- Quick action buttons

### 9. **Biannual Cycles**
**Predefined Cycles:**
- H1 (Apr-Sep): Goal setting Feb-Mar, Review Oct-Nov
- H2 (Oct-Mar): Goal setting Jul-Aug, Review Apr-May
- Automatic cycle tracking

## Technical Implementation

### Architecture
- **Frontend**: React 19 + React Router
- **State Management**: Context API with localStorage persistence
- **UI Components**: Shadcn UI (Radix UI primitives)
- **Styling**: Tailwind CSS with professional blue/gray theme
- **Data Import/Export**: xlsx library
- **Forms**: React Hook Form with validation

### Data Persistence
- **localStorage** for all data
- Survives page refresh
- No backend required
- Keys: `pms_employees`, `pms_goals`, `pms_reviews`, `pms_cycles`, `pms_audit_log`, `pms_reminders`, `pms_current_role`, `pms_current_user`

### File Structure
```
/app/frontend/src/
├── context/
│   └── AppContext.js          # Global state management
├── mock/
│   └── mockData.js            # Initial sample data
├── components/
│   ├── Header.js              # Role switcher & user info
│   ├── Navigation.js          # Dynamic menu
│   ├── StatusBadge.js         # Status indicators
│   └── ui/                    # Shadcn components
├── pages/
│   ├── Dashboard.js           # Role-based dashboard
│   ├── Employees.js           # Employee CRUD & import/export
│   ├── GoalSetting.js         # KRA/KPI management
│   ├── Reviews.js             # Performance review workflow
│   ├── Reports.js             # Analytics & reporting
│   ├── Reminders.js           # Notification management
│   └── AuditLog.js            # Activity tracking
└── App.js                     # Main app with routing
```

### Status System
- Draft → Submitted → Approved/Rejected (Goals)
- Not Started → Pending → In Progress → Completed (Reviews)
- Color-coded badges for visual clarity

## User Workflows

### 1. Goal Setting (Employee → Reviewer1)
1. Employee logs in
2. Creates goal with KRAs and KPIs
3. Saves as draft (multiple edits allowed)
4. Submits for review
5. Reviewer1 approves/rejects
6. If rejected, employee can modify and resubmit

### 2. Performance Review (Employee → Reviewer1 → 2 → 3 → 4)
1. Employee completes self-assessment with evidence
2. Submits review
3. Sequential reviewer approvals
4. Each reviewer adds rating and remarks
5. Final status updated after last reviewer

### 3. HR Operations
1. Import employee data via Excel
2. Send reminders to departments
3. View organization-wide reports
4. Export analytics
5. Monitor audit log

## Testing the Application

### Role Testing
1. **Employee**: Dashboard → Goal Setting → Create Goal → Reviews → Self-Assessment
2. **Reviewer1**: Goal Setting → Review submitted goals → Reviews → Rate performance
3. **HR**: Employees → Import/Export → Reports → Reminders → Audit Log
4. **CEO**: Dashboard → Reports (view-only for direct reports)

### Key Interactions
- Switch roles using header dropdown
- Create multiple KRAs with nested KPIs
- Test Excel import/export
- Send reminders to specific departments
- View filtered reports by department
- Search audit log

## Data Model

### Employee
```javascript
{
  id, employeeCode, name, email,
  dept, subDept, designation,
  reportingManager, reviewer1, reviewer2, 
  reviewer3, reviewer4, functionalHead
}
```

### Goal
```javascript
{
  id, employeeCode, employeeName, cycle,
  status, submittedAt, createdAt,
  kras: [{
    id, kra,
    kpis: [{ id, kpi, target, weightage }]
  }]
}
```

### Review
```javascript
{
  id, goalId, employeeCode, cycle,
  selfRating, selfRemarks, evidence: [],
  reviewer1: { rating, remarks, status, reviewedAt },
  reviewer2: { ... },
  reviewer3: { ... },
  reviewer4: { ... },
  finalStatus
}
```

## Design Principles

### Color Scheme
- **Primary**: Blue (#3B82F6) - Professional, corporate
- **Secondary**: Gray scale for neutrality
- **Status Colors**: 
  - Green: Approved, Completed
  - Yellow: Pending, Submitted
  - Red: Rejected
  - Gray: Draft, Not Started
  - Purple: In Review

### UX Features
- Responsive layout (mobile-friendly)
- Loading states and transitions
- Toast notifications for user actions
- Empty states with clear messaging
- Hover effects on interactive elements
- Consistent spacing and typography

### Accessibility
- Lucide icons for visual clarity
- Proper labeling
- Color contrast compliance
- Keyboard navigation support

## Future Enhancements (Backend Integration)
- Real-time notifications
- Email integration for reminders
- Document storage for evidence files
- Advanced analytics with charts
- Multi-language support
- PDF report generation
- Performance trends over multiple cycles
- Goal comparison year-over-year

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Package Dependencies
- react: ^19.0.0
- react-router-dom: ^7.5.1
- xlsx: ^0.18.5
- @radix-ui/react-*: Various UI components
- tailwindcss: ^3.4.17
- lucide-react: ^0.507.0

---

**Built as a frontend-only prototype** - All data stored in browser localStorage. No backend server required. Perfect for demos and requirement validation before full-stack implementation.
