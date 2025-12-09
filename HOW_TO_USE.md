# How to Use the PMS Portal

## Switching Between Users After Import

### Problem Solved
After importing an employee list, you can now switch between different employees to test the system from their perspective.

### Solution: User Selector in Header

The header now has **TWO dropdowns**:

1. **Role Dropdown** - Changes what permissions/views you have
   - Employee, HR, Reviewer1-4, Manager, CEO, etc.

2. **User Dropdown** (NEW!) - Changes which employee you are viewing as
   - Shows all employees in the system
   - Format: "Name (EmployeeCode)"
   - Updates immediately when you select a different user

### Step-by-Step: Import & Switch Users

#### 1. Import Employee Data (as HR)
1. Switch Role to "HR"
2. Go to "Employees" page
3. Click "Import" button
4. Select your Excel/CSV file with employee data
5. All employees are now in the system

#### 2. Switch to a Different Employee
1. Look at the header - you'll see two dropdowns:
   - **Role:** [Current Role]
   - **User:** [Current Employee]
2. Click the "User:" dropdown
3. Select any employee from the list
4. The entire system now shows data for that employee

#### 3. Test Different Scenarios
- Select "Jane Smith (EMP002)" as User
- Keep Role as "Employee"
- Go to Dashboard - you'll see Jane's goals and reviews
- Go to Goal Setting - you'll see Jane's goals

- Select "Robert Brown (EMP005)" as User  
- Change Role to "Reporting Manager"
- Go to Reviews - you'll see employees reporting to Robert

### Excel/CSV Import Format

Your import file should have these columns:
- employeeCode (required, unique)
- name
- email
- dept
- subDept
- designation
- reportingManager
- reviewer1
- reviewer2
- reviewer3
- reviewer4
- functionalHead

### Example Import File

```csv
employeeCode,name,email,dept,subDept,designation,reportingManager,reviewer1,reviewer2,reviewer3,reviewer4,functionalHead
EMP101,Alice Johnson,alice@company.com,Engineering,Backend,Senior Engineer,EMP201,EMP201,EMP202,,,EMP300
EMP102,Bob Smith,bob@company.com,Engineering,Frontend,Lead Engineer,EMP201,EMP201,EMP202,,,EMP300
EMP103,Carol Davis,carol@company.com,Sales,Enterprise,Sales Manager,EMP204,EMP204,EMP205,,,EMP400
```

### Common Use Cases

#### Testing Employee Workflows
1. User: Select any employee
2. Role: "Employee"
3. Pages available: Dashboard, Goal Setting, Reviews
4. Actions: Create goals, submit self-assessments

#### Testing Manager Workflows  
1. User: Select a manager (someone who is listed as reportingManager for others)
2. Role: "Reporting Manager" or "Reviewer1"
3. Pages: Dashboard, Goal Setting (approval queue), Reviews
4. Actions: Approve/reject goals, review performance

#### Testing HR Workflows
1. User: Select any HR employee
2. Role: "HR"
3. Pages: All pages (Dashboard, Employees, Reports, Reminders, Audit Log)
4. Actions: Manage employees, view reports, send reminders

### Data Persistence

All data is stored in your browser's localStorage:
- Imported employees
- Created goals
- Reviews and ratings
- Reminders sent
- Audit log

**To reset all data:**
1. Open browser DevTools (F12)
2. Go to Application/Storage tab
3. Clear localStorage
4. Refresh the page - system resets to initial 5 employees

### Tips

- **Import validation**: The system accepts any valid Excel/CSV file with the correct columns
- **Duplicate codes**: If you import an employee with an existing employeeCode, they'll be added as a separate entry
- **Missing employees**: After import, all employees appear in the User dropdown
- **Role + User combo**: You can be any role viewing as any user (e.g., HR role but viewing as EMP001's data)
- **Export to verify**: After import, go to Employees page and click Export to verify all data imported correctly

### Troubleshooting

**Q: I imported employees but still see "John Doe" everywhere**
- **A:** Click the "User:" dropdown in the header and select a different employee

**Q: The User dropdown is empty**
- **A:** Make sure you imported employees via the Employees page Import button

**Q: Can I edit imported employee data?**
- **A:** Yes! Go to Employees page (as HR), click the Edit icon next to any employee

**Q: How do I test as multiple employees?**
- **A:** Keep switching the User dropdown - no need to log out/in

**Q: Does the Employee data persist?**
- **A:** Yes, it's saved in localStorage and survives page refresh
