export const mockData = {
  employees: [
    {
      id: '1',
      employeeCode: 'EMP001',
      name: 'John Doe',
      email: 'john.doe@company.com',
      dept: 'Engineering',
      subDept: 'Backend',
      designation: 'Senior Engineer',
      reportingManager: 'EMP005',
      reviewer1: 'EMP005',
      reviewer2: 'EMP006',
      reviewer3: 'EMP007',
      reviewer4: 'EMP008',
      functionalHead: 'EMP009'
    },
    {
      id: '2',
      employeeCode: 'EMP002',
      name: 'Jane Smith',
      email: 'jane.smith@company.com',
      dept: 'Engineering',
      subDept: 'Frontend',
      designation: 'Lead Engineer',
      reportingManager: 'EMP005',
      reviewer1: 'EMP005',
      reviewer2: 'EMP006',
      reviewer3: 'EMP007',
      reviewer4: 'EMP008',
      functionalHead: 'EMP009'
    },
    {
      id: '3',
      employeeCode: 'EMP003',
      name: 'Mike Johnson',
      email: 'mike.johnson@company.com',
      dept: 'Sales',
      subDept: 'Enterprise',
      designation: 'Sales Executive',
      reportingManager: 'EMP010',
      reviewer1: 'EMP010',
      reviewer2: 'EMP011',
      reviewer3: 'EMP012',
      reviewer4: '',
      functionalHead: 'EMP013'
    },
    {
      id: '4',
      employeeCode: 'EMP004',
      name: 'Sarah Williams',
      email: 'sarah.williams@company.com',
      dept: 'HR',
      subDept: 'Talent Acquisition',
      designation: 'HR Manager',
      reportingManager: 'EMP014',
      reviewer1: 'EMP014',
      reviewer2: 'EMP015',
      reviewer3: '',
      reviewer4: '',
      functionalHead: 'EMP014'
    },
    {
      id: '5',
      employeeCode: 'EMP005',
      name: 'Robert Brown',
      email: 'robert.brown@company.com',
      dept: 'Engineering',
      subDept: 'Management',
      designation: 'Engineering Manager',
      reportingManager: 'EMP009',
      reviewer1: 'EMP009',
      reviewer2: 'EMP006',
      reviewer3: '',
      reviewer4: '',
      functionalHead: 'EMP009'
    }
  ],

  goals: [
    {
      id: 'G001',
      employeeCode: 'EMP001',
      employeeName: 'John Doe',
      cycle: 'H1-2025',
      status: 'Submitted',
      kras: [
        {
          id: 'KRA1',
          kra: 'System Performance Improvement',
          weightage: 50,
          kpis: [
            {
              id: 'KPI1',
              kpi: 'Reduce API response time',
              target: 'Achieve <200ms response time for 95% of requests',
              weightage: 30
            },
            {
              id: 'KPI2',
              kpi: 'Improve system uptime',
              target: 'Maintain 99.9% uptime',
              weightage: 20
            }
          ]
        },
        {
          id: 'KRA2',
          kra: 'Code Quality & Documentation',
          weightage: 50,
          kpis: [
            {
              id: 'KPI3',
              kpi: 'Code review completion',
              target: 'Review 100% of PRs within 24 hours',
              weightage: 25
            },
            {
              id: 'KPI4',
              kpi: 'Documentation coverage',
              target: 'Document all new features and APIs',
              weightage: 25
            }
          ]
        }
      ],
      submittedAt: '2025-02-15T10:00:00Z',
      reviewer1Status: 'Pending',
      createdAt: '2025-02-10T10:00:00Z'
    },
    {
      id: 'G002',
      employeeCode: 'EMP002',
      employeeName: 'Jane Smith',
      cycle: 'H1-2025',
      status: 'Approved',
      kras: [
        {
          id: 'KRA1',
          kra: 'UI/UX Enhancement',
          weightage: 60,
          kpis: [
            {
              id: 'KPI1',
              kpi: 'Component library development',
              target: 'Build 20+ reusable components',
              weightage: 35
            },
            {
              id: 'KPI2',
              kpi: 'Performance optimization',
              target: 'Improve page load time by 30%',
              weightage: 25
            }
          ]
        },
        {
          id: 'KRA2',
          kra: 'Team Collaboration',
          weightage: 40,
          kpis: [
            {
              id: 'KPI1',
              kpi: 'Knowledge sharing sessions',
              target: 'Conduct 10+ team workshops',
              weightage: 20
            },
            {
              id: 'KPI2',
              kpi: 'Mentoring junior developers',
              target: 'Mentor 2 junior developers',
              weightage: 20
            }
          ]
        }
      ],
      submittedAt: '2025-02-15T10:00:00Z',
      approvedAt: '2025-02-20T10:00:00Z',
      reviewer1Status: 'Approved',
      createdAt: '2025-02-12T10:00:00Z'
    }
  ],

  reviews: [
    {
      id: 'R001',
      goalId: 'G001',
      employeeCode: 'EMP001',
      cycle: 'H1-2025',
      selfRating: null,
      selfRemarks: null,
      evidence: [],
      reviewer1: {
        rating: null,
        remarks: null,
        status: 'Pending',
        reviewedAt: null
      },
      reviewer2: {
        rating: null,
        remarks: null,
        status: 'Not Started',
        reviewedAt: null
      },
      reviewer3: {
        rating: null,
        remarks: null,
        status: 'Not Started',
        reviewedAt: null
      },
      reviewer4: {
        rating: null,
        remarks: null,
        status: 'Not Started',
        reviewedAt: null
      },
      finalStatus: 'In Progress',
      createdAt: '2025-06-01T10:00:00Z'
    }
  ],

  cycles: {
    current: 'H1-2025',
    cycles: [
      {
        id: 'H1-2025',
        name: 'H1 2025 (Apr-Sep)',
        reviewType: 'Half-yearly',
        period: 'April 2025 - September 2025',
        startDate: '2025-04-01',
        endDate: '2025-09-30',
        goalSettingStart: '2025-02-01',
        goalSettingEnd: '2025-03-31',
        reviewStart: '2025-10-01',
        reviewEnd: '2025-11-30',
        isActive: true,
        isFrozen: false,
        submissionLocks: {
          employees: false,
          managers: false
        },
        reviewToggles: {
          selfReview: true,
          managerReview: true,
          skipLevelReview: false
        },
        lateSubmissionOverrides: [],
        createdAt: '2025-01-15T10:00:00Z'
      },
      {
        id: 'H2-2024',
        name: 'H2 2024 (Oct-Mar)',
        reviewType: 'Half-yearly',
        period: 'October 2024 - March 2025',
        startDate: '2024-10-01',
        endDate: '2025-03-31',
        goalSettingStart: '2024-07-01',
        goalSettingEnd: '2024-08-31',
        reviewStart: '2025-04-01',
        reviewEnd: '2025-05-31',
        isActive: false,
        isFrozen: true,
        submissionLocks: {
          employees: true,
          managers: true
        },
        reviewToggles: {
          selfReview: true,
          managerReview: true,
          skipLevelReview: false
        },
        lateSubmissionOverrides: [],
        createdAt: '2024-07-01T10:00:00Z'
      }
    ]
  },

  // RBAC: User Role Mapping with History
  userRoleMapping: [
    {
      id: 'URM001',
      userId: '1',
      userName: 'John Doe',
      userCode: 'EMP001',
      role: 'Employee',
      effectiveFrom: '2024-01-01',
      effectiveTo: null,
      assignedBy: 'System',
      assignedByCode: 'SYSTEM',
      isActive: true,
      createdAt: '2024-01-01T10:00:00Z'
    },
    {
      id: 'URM002',
      userId: '4',
      userName: 'Sarah Williams',
      userCode: 'EMP004',
      role: 'HR',
      effectiveFrom: '2024-01-01',
      effectiveTo: null,
      assignedBy: 'System',
      assignedByCode: 'SYSTEM',
      isActive: true,
      createdAt: '2024-01-01T10:00:00Z'
    },
    {
      id: 'URM003',
      userId: '5',
      userName: 'Robert Brown',
      userCode: 'EMP005',
      role: 'Reporting Manager',
      effectiveFrom: '2024-01-01',
      effectiveTo: null,
      assignedBy: 'System',
      assignedByCode: 'SYSTEM',
      isActive: true,
      createdAt: '2024-01-01T10:00:00Z'
    }
  ],

  // RBAC: Role Permission Matrix
  rolePermissions: {
    'Employee': {
      'My Goals': { view: true, edit: true, override: false },
      'Self Review': { view: true, edit: true, override: false },
      'Dashboard': { view: false, edit: false, override: false },
      'HR Dashboard': { view: false, edit: false, override: false },
      'Employees': { view: false, edit: false, override: false },
      'PMS Cycles': { view: false, edit: false, override: false },
      'Reports': { view: false, edit: false, override: false },
      'Calibration': { view: false, edit: false, override: false },
      'Analytics': { view: false, edit: false, override: false },
      'Reminders': { view: false, edit: false, override: false },
      'Audit Log': { view: false, edit: false, override: false },
      'Role Management': { view: false, edit: false, override: false },
      'Permissions': { view: false, edit: false, override: false }
    },
    'Reporting Manager': {
      'My Goals': { view: true, edit: true, override: false },
      'Self Review': { view: true, edit: true, override: false },
      'Dashboard': { view: true, edit: false, override: false },
      'HR Dashboard': { view: false, edit: false, override: false },
      'Employees': { view: false, edit: false, override: false },
      'PMS Cycles': { view: false, edit: false, override: false },
      'Reports': { view: false, edit: false, override: false },
      'Calibration': { view: false, edit: false, override: false },
      'Analytics': { view: false, edit: false, override: false },
      'Reminders': { view: false, edit: false, override: false },
      'Audit Log': { view: false, edit: false, override: false },
      'Role Management': { view: false, edit: false, override: false },
      'Permissions': { view: false, edit: false, override: false },
      'Team Review': { view: true, edit: true, override: false }
    },
    'Reviewer1': {
      'My Goals': { view: true, edit: true, override: false },
      'Self Review': { view: true, edit: true, override: false },
      'Dashboard': { view: true, edit: false, override: false },
      'HR Dashboard': { view: false, edit: false, override: false },
      'Employees': { view: false, edit: false, override: false },
      'PMS Cycles': { view: false, edit: false, override: false },
      'Reports': { view: false, edit: false, override: false },
      'Calibration': { view: false, edit: false, override: false },
      'Analytics': { view: false, edit: false, override: false },
      'Reminders': { view: false, edit: false, override: false },
      'Audit Log': { view: false, edit: false, override: false },
      'Role Management': { view: false, edit: false, override: false },
      'Permissions': { view: false, edit: false, override: false },
      'Team Review': { view: true, edit: true, override: false }
    },
    'HR': {
      'My Goals': { view: true, edit: true, override: false },
      'Self Review': { view: true, edit: true, override: false },
      'Dashboard': { view: true, edit: true, override: false },
      'HR Dashboard': { view: true, edit: true, override: false },
      'Employees': { view: true, edit: true, override: false },
      'PMS Cycles': { view: true, edit: true, override: false },
      'Reports': { view: true, edit: false, override: false },
      'Calibration': { view: true, edit: true, override: true },
      'Analytics': { view: true, edit: false, override: false },
      'Reminders': { view: true, edit: true, override: false },
      'Audit Log': { view: true, edit: false, override: false },
      'Role Management': { view: true, edit: true, override: false },
      'Permissions': { view: true, edit: true, override: false },
      'Team Review': { view: true, edit: true, override: true }
    },
    'Super HR': {
      'My Goals': { view: true, edit: true, override: true },
      'Self Review': { view: true, edit: true, override: true },
      'Dashboard': { view: true, edit: true, override: true },
      'HR Dashboard': { view: true, edit: true, override: true },
      'Employees': { view: true, edit: true, override: true },
      'PMS Cycles': { view: true, edit: true, override: true },
      'Reports': { view: true, edit: true, override: true },
      'Calibration': { view: true, edit: true, override: true },
      'Analytics': { view: true, edit: true, override: true },
      'Reminders': { view: true, edit: true, override: true },
      'Audit Log': { view: true, edit: true, override: true },
      'Role Management': { view: true, edit: true, override: true },
      'Permissions': { view: true, edit: true, override: true },
      'Team Review': { view: true, edit: true, override: true }
    },
    'Super Admin': {
      'My Goals': { view: true, edit: true, override: true },
      'Self Review': { view: true, edit: true, override: true },
      'Dashboard': { view: true, edit: true, override: true },
      'HR Dashboard': { view: true, edit: true, override: true },
      'Employees': { view: true, edit: true, override: true },
      'PMS Cycles': { view: true, edit: true, override: true },
      'Reports': { view: true, edit: true, override: true },
      'Calibration': { view: true, edit: true, override: true },
      'Analytics': { view: true, edit: true, override: true },
      'Reminders': { view: true, edit: true, override: true },
      'Audit Log': { view: true, edit: true, override: true },
      'Role Management': { view: true, edit: true, override: true },
      'Permissions': { view: true, edit: true, override: true },
      'Team Review': { view: true, edit: true, override: true }
    },
    'CEO': {
      'My Goals': { view: true, edit: true, override: false },
      'Self Review': { view: true, edit: true, override: false },
      'Dashboard': { view: true, edit: false, override: false },
      'HR Dashboard': { view: false, edit: false, override: false },
      'Employees': { view: true, edit: false, override: false },
      'PMS Cycles': { view: false, edit: false, override: false },
      'Reports': { view: true, edit: false, override: false },
      'Calibration': { view: false, edit: false, override: false },
      'Analytics': { view: false, edit: false, override: false },
      'Reminders': { view: false, edit: false, override: false },
      'Audit Log': { view: false, edit: false, override: false },
      'Role Management': { view: false, edit: false, override: false },
      'Permissions': { view: false, edit: false, override: false }
    },
    'Functional Head': {
      'My Goals': { view: true, edit: true, override: false },
      'Self Review': { view: true, edit: true, override: false },
      'Dashboard': { view: true, edit: false, override: false },
      'HR Dashboard': { view: false, edit: false, override: false },
      'Employees': { view: false, edit: false, override: false },
      'PMS Cycles': { view: false, edit: false, override: false },
      'Reports': { view: true, edit: false, override: false },
      'Calibration': { view: false, edit: false, override: false },
      'Analytics': { view: false, edit: false, override: false },
      'Reminders': { view: false, edit: false, override: false },
      'Audit Log': { view: false, edit: false, override: false },
      'Role Management': { view: false, edit: false, override: false },
      'Permissions': { view: false, edit: false, override: false }
    }
  },

  // RBAC: Override Actions Configuration
  overrideActions: [
    { role: 'HR', action: 'Edit Ratings', allowed: true },
    { role: 'HR', action: 'Reopen Reviews', allowed: true },
    { role: 'HR', action: 'Reassign Reviewer', allowed: true },
    { role: 'HR', action: 'Edit Frozen Cycle', allowed: true },
    { role: 'Super HR', action: 'Edit Ratings', allowed: true },
    { role: 'Super HR', action: 'Reopen Reviews', allowed: true },
    { role: 'Super HR', action: 'Reassign Reviewer', allowed: true },
    { role: 'Super HR', action: 'Edit Frozen Cycle', allowed: true },
    { role: 'Super HR', action: 'Remove HR Role', allowed: true },
    { role: 'Super HR', action: 'Modify Any Permission', allowed: true },
    { role: 'Super Admin', action: 'Edit Ratings', allowed: true },
    { role: 'Super Admin', action: 'Reopen Reviews', allowed: true },
    { role: 'Super Admin', action: 'Reassign Reviewer', allowed: true },
    { role: 'Super Admin', action: 'Edit Frozen Cycle', allowed: true },
    { role: 'Super Admin', action: 'Remove Super Admin Role', allowed: true },
    { role: 'Reporting Manager', action: 'Edit Ratings', allowed: false },
    { role: 'Reporting Manager', action: 'Reopen Reviews', allowed: false },
    { role: 'Employee', action: 'Edit Ratings', allowed: false },
    { role: 'Employee', action: 'Reopen Reviews', allowed: false }
  ],

  // RBAC: Override Audit Log
  overrideAuditLog: []
};
