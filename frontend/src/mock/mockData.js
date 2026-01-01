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
      status: 'Approved',
      kras: [
        {
          id: 'KRA1',
          kra: 'System Performance Improvement',
          description: 'Improve overall system performance and reliability',
          target: 'Achieve performance benchmarks',
          weightage: 30,
          isExpanded: true,
          subKRAs: [
            {
              id: 'SUBKRA1_1',
              title: 'API Response Time Optimization',
              description: 'Reduce API response time',
              target: '<200ms for 95% requests',
              weightage: 40,
              selfRating: null,
              managerRating: null
            },
            {
              id: 'SUBKRA1_2',
              title: 'System Uptime Improvement',
              description: 'Improve system uptime',
              target: '99.9% uptime',
              weightage: 35,
              selfRating: null,
              managerRating: null
            },
            {
              id: 'SUBKRA1_3',
              title: 'Database Query Optimization',
              description: 'Optimize slow database queries',
              target: 'Reduce query time by 50%',
              weightage: 25,
              selfRating: null,
              managerRating: null
            }
          ],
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
          description: 'Maintain high code quality standards',
          target: 'Meet all quality benchmarks',
          weightage: 30,
          isExpanded: false,
          subKRAs: [
            {
              id: 'SUBKRA2_1',
              title: 'Code Review Excellence',
              description: 'Complete code reviews promptly',
              target: 'Review 100% PRs within 24hrs',
              weightage: 50,
              selfRating: null,
              managerRating: null
            },
            {
              id: 'SUBKRA2_2',
              title: 'Documentation Standards',
              description: 'Document all features and APIs',
              target: '100% documentation coverage',
              weightage: 50,
              selfRating: null,
              managerRating: null
            }
          ],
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
      // Soft KPI Self Ratings (Employee)
      softKPISelfRatings: [
        // { kpiId: 'SOFT_KPI_1', kpiName: 'Integrity', rating: null, example: '' }
      ],
      // Soft KPI Reviewer Ratings (each reviewer rates separately)
      softKPIReviewer1Ratings: [
        // { kpiId: 'SOFT_KPI_1', kpiName: 'Integrity', rating: null, remarks: '' }
      ],
      softKPIReviewer2Ratings: [
        // { kpiId: 'SOFT_KPI_1', kpiName: 'Integrity', rating: null, remarks: '' }
      ],
      softKPIReviewer3Ratings: [
        // { kpiId: 'SOFT_KPI_1', kpiName: 'Integrity', rating: null, remarks: '' }
      ],
      softKPIReviewer4Ratings: [
        // { kpiId: 'SOFT_KPI_1', kpiName: 'Integrity', rating: null, remarks: '' }
      ],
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
        softKPIsEnabled: true, // Enable/disable Soft KPIs for this cycle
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
        softKPIsEnabled: true, // Enable/disable Soft KPIs for this cycle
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
      'Dashboard': { view: true, edit: false, override: false },
      'Reviewer Dashboard': { view: false, edit: false, override: false },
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
      'Reviewer Dashboard': { view: true, edit: false, override: false },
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
      'Reviewer Dashboard': { view: true, edit: false, override: false },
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
      'Reviewer Dashboard': { view: true, edit: false, override: false },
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
  overrideAuditLog: [],

  // Rating Scale & Normalization Configuration
  ratingScales: {
    'H1-2025': {
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      ratings: [
        { code: 'R1', label: 'R1', active: true, description: 'Needs Improvement' },
        { code: 'R2', label: 'R2', active: true, description: 'Meets Some Expectations' },
        { code: 'R3', label: 'R3', active: true, description: 'Meets Expectations' },
        { code: 'R4', label: 'R4', active: true, description: 'Exceeds Expectations' },
        { code: 'R5', label: 'R5', active: true, description: 'Outstanding' }
      ],
      isLocked: false,
      createdAt: '2025-01-15T10:00:00Z'
    },
    'H2-2024': {
      cycleId: 'H2-2024',
      cycleName: 'H2 2024 (Oct-Mar)',
      ratings: [
        { code: 'R1', label: 'R1', active: true, description: 'Needs Improvement' },
        { code: 'R2', label: 'R2', active: true, description: 'Meets Some Expectations' },
        { code: 'R3', label: 'R3', active: true, description: 'Meets Expectations' },
        { code: 'R4', label: 'R4', active: true, description: 'Exceeds Expectations' },
        { code: 'R5', label: 'R5', active: true, description: 'Outstanding' }
      ],
      isLocked: true,
      createdAt: '2024-07-01T10:00:00Z'
    }
  },

  // Score to Rating Mapping (Versioned per Cycle)
  scoreMappings: {
    'H1-2025': {
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      version: 1,
      currentMapping: [
        { scoreFrom: 4.76, scoreTo: 5.00, rating: 'R1' },
        { scoreFrom: 4.10, scoreTo: 4.75, rating: 'R2' },
        { scoreFrom: 3.26, scoreTo: 4.00, rating: 'R3' },
        { scoreFrom: 2.51, scoreTo: 3.25, rating: 'R4' },
        { scoreFrom: 2.00, scoreTo: 2.50, rating: 'R5' }
      ],
      history: [
        {
          version: 1,
          mapping: [
            { scoreFrom: 4.76, scoreTo: 5.00, rating: 'R1' },
            { scoreFrom: 4.10, scoreTo: 4.75, rating: 'R2' },
            { scoreFrom: 3.26, scoreTo: 4.00, rating: 'R3' },
            { scoreFrom: 2.51, scoreTo: 3.25, rating: 'R4' },
            { scoreFrom: 2.00, scoreTo: 2.50, rating: 'R5' }
          ],
          effectiveFrom: '2025-01-15T10:00:00Z',
          createdBy: 'System',
          createdAt: '2025-01-15T10:00:00Z'
        }
      ],
      createdAt: '2025-01-15T10:00:00Z',
      updatedAt: '2025-01-15T10:00:00Z'
    },
    'H2-2024': {
      cycleId: 'H2-2024',
      cycleName: 'H2 2024 (Oct-Mar)',
      version: 2,
      currentMapping: [
        { scoreFrom: 4.51, scoreTo: 5.00, rating: 'R1' },
        { scoreFrom: 4.01, scoreTo: 4.50, rating: 'R2' },
        { scoreFrom: 3.01, scoreTo: 4.00, rating: 'R3' },
        { scoreFrom: 2.01, scoreTo: 3.00, rating: 'R4' },
        { scoreFrom: 0.00, scoreTo: 2.00, rating: 'R5' }
      ],
      history: [
        {
          version: 1,
          mapping: [
            { scoreFrom: 4.76, scoreTo: 5.00, rating: 'R1' },
            { scoreFrom: 4.10, scoreTo: 4.75, rating: 'R2' },
            { scoreFrom: 3.26, scoreTo: 4.00, rating: 'R3' },
            { scoreFrom: 2.51, scoreTo: 3.25, rating: 'R4' },
            { scoreFrom: 2.00, scoreTo: 2.50, rating: 'R5' }
          ],
          effectiveFrom: '2024-07-01T10:00:00Z',
          createdBy: 'System',
          createdAt: '2024-07-01T10:00:00Z'
        },
        {
          version: 2,
          mapping: [
            { scoreFrom: 4.51, scoreTo: 5.00, rating: 'R1' },
            { scoreFrom: 4.01, scoreTo: 4.50, rating: 'R2' },
            { scoreFrom: 3.01, scoreTo: 4.00, rating: 'R3' },
            { scoreFrom: 2.01, scoreTo: 3.00, rating: 'R4' },
            { scoreFrom: 0.00, scoreTo: 2.00, rating: 'R5' }
          ],
          effectiveFrom: '2024-09-15T10:00:00Z',
          createdBy: 'Sarah Williams',
          createdAt: '2024-09-15T10:00:00Z'
        }
      ],
      createdAt: '2024-07-01T10:00:00Z',
      updatedAt: '2024-09-15T10:00:00Z'
    }
  },

  // Normalization Settings (per Cycle)
  normalizationSettings: {
    'H1-2025': {
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      forcedDistribution: false,
      bellCurveVisibility: {
        organization: true,
        department: true,
        hod: false
      },
      createdAt: '2025-01-15T10:00:00Z',
      updatedAt: '2025-01-15T10:00:00Z'
    },
    'H2-2024': {
      cycleId: 'H2-2024',
      cycleName: 'H2 2024 (Oct-Mar)',
      forcedDistribution: true,
      bellCurveVisibility: {
        organization: true,
        department: true,
        hod: true
      },
      createdAt: '2024-07-01T10:00:00Z',
      updatedAt: '2024-07-01T10:00:00Z'
    }
  },

  // Rounding Rules (per Cycle)
  roundingRules: {
    'H1-2025': {
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      rule: '2_decimal', // '2_decimal' or 'nearest_0_10'
      description: '2 decimal places',
      canEdit: true,
      createdAt: '2025-01-15T10:00:00Z',
      updatedAt: '2025-01-15T10:00:00Z'
    },
    'H2-2024': {
      cycleId: 'H2-2024',
      cycleName: 'H2 2024 (Oct-Mar)',
      rule: 'nearest_0_10',
      description: 'Nearest 0.10',
      canEdit: false,
      createdAt: '2024-07-01T10:00:00Z',
      updatedAt: '2024-07-01T10:00:00Z'
    }
  },

  // Rating Overrides (HR Admin)
  ratingOverrides: [],

  // HR Review Dashboard Configuration
  overdueConfig: {
    thresholdDays: 7,
    reminderCooldownHours: 48,
    updatedBy: 'System',
    updatedAt: '2025-01-15T10:00:00Z'
  },

  // Review Statuses (Tracking)
  reviewStatuses: [
    {
      id: 'RS001',
      employeeCode: 'EMP001',
      employeeName: 'John Doe',
      department: 'Engineering',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      status: 'Self-Review Pending',
      reviewerId: 'EMP005',
      reviewerName: 'Robert Brown',
      reviewerRole: 'Reporting Manager',
      deadline: '2025-11-30T23:59:59Z',
      lastActionDate: '2025-10-15T10:00:00Z',
      daysPending: 45,
      isOverdue: false,
      submittedAt: null,
      completedAt: null
    },
    {
      id: 'RS002',
      employeeCode: 'EMP002',
      employeeName: 'Jane Smith',
      department: 'Engineering',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      status: 'Reporting Manager Pending',
      reviewerId: 'EMP005',
      reviewerName: 'Robert Brown',
      reviewerRole: 'Reporting Manager',
      deadline: '2025-11-30T23:59:59Z',
      lastActionDate: '2025-11-01T14:30:00Z',
      daysPending: 14,
      isOverdue: true,
      submittedAt: '2025-11-01T14:30:00Z',
      completedAt: null
    },
    {
      id: 'RS003',
      employeeCode: 'EMP003',
      employeeName: 'Mike Johnson',
      department: 'Sales',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      status: 'Not Started',
      reviewerId: 'EMP010',
      reviewerName: 'Sales Manager',
      reviewerRole: 'Reporting Manager',
      deadline: '2025-11-30T23:59:59Z',
      lastActionDate: null,
      daysPending: 60,
      isOverdue: true,
      submittedAt: null,
      completedAt: null
    }
  ],

  // Reminder History
  reminderHistory: [
    {
      id: 'RH001',
      sentTo: 'EMP001',
      recipientName: 'John Doe',
      role: 'Employee',
      sentBy: 'Sarah Williams',
      sentByCode: 'EMP004',
      date: '2025-11-10T10:00:00Z',
      mode: 'Email',
      message: 'Please complete your self-review for H1 2025',
      cycleId: 'H1-2025'
    }
  ],

  // Reassignment Log
  reassignmentLog: [
    {
      id: 'RA001',
      employeeCode: 'EMP001',
      employeeName: 'John Doe',
      oldReviewer: 'EMP006',
      oldReviewerName: 'Former Manager',
      newReviewer: 'EMP005',
      newReviewerName: 'Robert Brown',
      reason: 'Manager exit from organization',
      changedBy: 'Sarah Williams',
      changedByCode: 'EMP004',
      date: '2025-10-01T10:00:00Z',
      cycleId: 'H1-2025'
    }
  ],

  // Deadline Extension Log
  extensionLog: [
    {
      id: 'EXT001',
      scope: 'Individual',
      targetCode: 'EMP001',
      targetName: 'John Doe',
      oldDate: '2025-11-15T23:59:59Z',
      newDate: '2025-11-30T23:59:59Z',
      reason: 'Employee was on medical leave during review period',
      changedBy: 'Sarah Williams',
      changedByCode: 'EMP004',
      date: '2025-11-10T10:00:00Z',
      cycleId: 'H1-2025'
    }
  ],

  // Calibration Data (Department-wise)
  calibrationData: [
    {
      id: 'CAL001',
      employeeCode: 'EMP001',
      employeeName: 'John Doe',
      department: 'Engineering',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      selfRating: 'R4',
      managerRating: 'R3',
      finalProposedRating: 'R3',
      originalFinalRating: 'R3',
      status: 'Not Started',
      calibrationNotes: '',
      lastModifiedBy: null,
      lastModifiedAt: null,
      confirmedBy: null,
      confirmedAt: null
    },
    {
      id: 'CAL002',
      employeeCode: 'EMP002',
      employeeName: 'Jane Smith',
      department: 'Engineering',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      selfRating: 'R5',
      managerRating: 'R4',
      finalProposedRating: 'R4',
      originalFinalRating: 'R4',
      status: 'Not Started',
      calibrationNotes: '',
      lastModifiedBy: null,
      lastModifiedAt: null,
      confirmedBy: null,
      confirmedAt: null
    },
    {
      id: 'CAL003',
      employeeCode: 'EMP003',
      employeeName: 'Mike Johnson',
      department: 'Sales',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      selfRating: 'R3',
      managerRating: 'R3',
      finalProposedRating: 'R3',
      originalFinalRating: 'R3',
      status: 'Not Started',
      calibrationNotes: '',
      lastModifiedBy: null,
      lastModifiedAt: null,
      confirmedBy: null,
      confirmedAt: null
    },
    {
      id: 'CAL004',
      employeeCode: 'EMP007',
      employeeName: 'Emily Davis',
      department: 'Engineering',
      cycleId: 'H1-2025',
      cycleName: 'H1 2025 (Apr-Sep)',
      selfRating: 'R4',
      managerRating: 'R4',
      finalProposedRating: 'R4',
      originalFinalRating: 'R4',
      status: 'Not Started',
      calibrationNotes: '',
      lastModifiedBy: null,
      lastModifiedAt: null,
      confirmedBy: null,
      confirmedAt: null
    }
  ],

  // Calibration Change Log
  calibrationChangeLog: [],

  // Bell Curve Reference Model (Configurable)
  bellCurveReference: {
    model: [
      { rating: 'R1', scoreFrom: 4.76, scoreTo: 5.00, referencePercent: 5, description: 'Outstanding' },
      { rating: 'R2', scoreFrom: 4.10, scoreTo: 4.75, referencePercent: 20, description: 'Exceeds Expectations' },
      { rating: 'R3', scoreFrom: 3.26, scoreTo: 4.00, referencePercent: 50, description: 'Meets Expectations' },
      { rating: 'R4', scoreFrom: 2.51, scoreTo: 3.25, referencePercent: 20, description: 'Meets Some Expectations' },
      { rating: 'R5', scoreFrom: 2.00, scoreTo: 2.50, referencePercent: 5, description: 'Needs Improvement' }
    ],
    varianceThreshold: 10, // ±10% highlights as large variance
    isEnforced: false, // Never enforced
    updatedAt: '2025-01-15T10:00:00Z'
  },

  // Soft KPI Master (Global, Standard for all employees)
  softKPIMaster: {
    totalWeightage: 40, // Fixed 40% of total appraisal
    kpis: [
      {
        id: 'SOFT_KPI_1',
        code: 'HUSTLE',
        name: 'HUSTLE',
        description: 'I understand & solve problems, rather than be stuck with my limitations',
        weightage: 20,
        isActive: true,
        order: 1
      },
      {
        id: 'SOFT_KPI_2',
        code: 'EVIDENCE_DATA',
        name: 'Evidence & Data',
        description: 'I make my points & solve problems using data & facts and explain entire background',
        weightage: 20,
        isActive: true,
        order: 2
      },
      {
        id: 'SOFT_KPI_3',
        code: 'RESPECT_HUMILITY',
        name: 'Respect & Humility',
        description: 'People feel that I actively listen to their perspectives & participate in discussions with them',
        weightage: 10,
        isActive: true,
        order: 3
      },
      {
        id: 'SOFT_KPI_4',
        code: 'OWNERSHIP',
        name: 'Ownership',
        description: 'People trust my words. I take ownership & go beyond my commitments. No need to follow-up',
        weightage: 10,
        isActive: true,
        order: 4
      },
      {
        id: 'SOFT_KPI_5',
        code: 'INNOVATION_KNOWLEDGE',
        name: 'Innovation & Knowledge',
        description: 'My knowledge, intelligence & quality of work inspires others to do better',
        weightage: 20,
        isActive: true,
        order: 5
      },
      {
        id: 'SOFT_KPI_6',
        code: 'CHAMPION_GOALS',
        name: 'Champion-like Goals',
        description: 'Want to do \'near-impossible\' tasks that challenge my brain & skills and emerge a winner',
        weightage: 20,
        isActive: true,
        order: 6
      }
    ],
    updatedAt: '2025-01-15T10:00:00Z',
    updatedBy: 'System'
  },

  // Goal Library: Pre-defined KRAs by Department, Sub-Department, and Designation
  goalLibrary: [
    {
      id: 'GL001',
      department: 'Engineering',
      subDepartment: 'Backend',
      designation: 'Senior Engineer',
      kras: [
        {
          kra: 'API Development & Optimization',
          description: 'Design, develop and optimize RESTful APIs ensuring scalability and performance',
          weightage: 20,
          target: '95% uptime, <200ms response time',
          kpis: [
            { kpi: 'API Response Time', target: '<200ms' },
            { kpi: 'API Uptime', target: '95%+' }
          ]
        },
        {
          kra: 'Code Quality & Reviews',
          description: 'Maintain high code quality standards through reviews and best practices',
          weightage: 15,
          target: 'Zero critical bugs, 90%+ code coverage',
          kpis: [
            { kpi: 'Code Coverage', target: '90%+' },
            { kpi: 'Critical Bugs', target: '0' }
          ]
        },
        {
          kra: 'Database Design & Performance',
          description: 'Design efficient database schemas and optimize queries',
          weightage: 15,
          target: 'Query performance <100ms',
          kpis: [
            { kpi: 'Query Performance', target: '<100ms' }
          ]
        },
        {
          kra: 'Technical Documentation',
          description: 'Create and maintain comprehensive technical documentation',
          weightage: 10,
          target: '100% API documentation coverage',
          kpis: [
            { kpi: 'Documentation Coverage', target: '100%' }
          ]
        }
      ],
      createdBy: 'HR',
      createdAt: '2025-01-01T10:00:00Z',
      isActive: true
    },
    {
      id: 'GL002',
      department: 'Engineering',
      subDepartment: 'Frontend',
      designation: 'Lead Engineer',
      kras: [
        {
          kra: 'UI/UX Implementation',
          description: 'Develop responsive and accessible user interfaces',
          weightage: 20,
          target: '100% mobile responsiveness, WCAG AA compliance',
          kpis: [
            { kpi: 'Mobile Responsiveness', target: '100%' },
            { kpi: 'Accessibility Score', target: 'WCAG AA' }
          ]
        },
        {
          kra: 'Performance Optimization',
          description: 'Optimize frontend performance metrics',
          weightage: 15,
          target: 'Lighthouse score >90',
          kpis: [
            { kpi: 'Lighthouse Performance', target: '>90' },
            { kpi: 'Page Load Time', target: '<2s' }
          ]
        },
        {
          kra: 'Component Architecture',
          description: 'Design reusable component architecture',
          weightage: 15,
          target: '80%+ component reusability',
          kpis: [
            { kpi: 'Component Reusability', target: '80%+' }
          ]
        },
        {
          kra: 'Team Mentorship',
          description: 'Mentor junior developers and conduct code reviews',
          weightage: 10,
          target: 'Mentor 2-3 junior developers',
          kpis: [
            { kpi: 'Mentees', target: '2-3' }
          ]
        }
      ],
      createdBy: 'HR',
      createdAt: '2025-01-01T10:00:00Z',
      isActive: true
    },
    {
      id: 'GL003',
      department: 'Sales',
      subDepartment: 'Enterprise Sales',
      designation: 'Sales Manager',
      kras: [
        {
          kra: 'Revenue Generation',
          description: 'Achieve quarterly revenue targets',
          weightage: 25,
          target: '$500K quarterly revenue',
          kpis: [
            { kpi: 'Quarterly Revenue', target: '$500K' }
          ]
        },
        {
          kra: 'Client Acquisition',
          description: 'Onboard new enterprise clients',
          weightage: 20,
          target: '5 new enterprise clients per quarter',
          kpis: [
            { kpi: 'New Clients', target: '5/quarter' }
          ]
        },
        {
          kra: 'Pipeline Management',
          description: 'Maintain healthy sales pipeline',
          weightage: 15,
          target: '3x pipeline coverage',
          kpis: [
            { kpi: 'Pipeline Coverage', target: '3x' }
          ]
        }
      ],
      createdBy: 'HR',
      createdAt: '2025-01-01T10:00:00Z',
      isActive: true
    },
    {
      id: 'GL004',
      department: 'HR',
      subDepartment: 'Talent Acquisition',
      designation: 'Recruiter',
      kras: [
        {
          kra: 'Hiring Targets',
          description: 'Meet monthly hiring targets',
          weightage: 25,
          target: '10 hires per month',
          kpis: [
            { kpi: 'Monthly Hires', target: '10' }
          ]
        },
        {
          kra: 'Time to Hire',
          description: 'Reduce time to hire',
          weightage: 15,
          target: '<30 days',
          kpis: [
            { kpi: 'Average Time to Hire', target: '<30 days' }
          ]
        },
        {
          kra: 'Quality of Hire',
          description: 'Ensure high quality hires',
          weightage: 10,
          target: '90%+ hiring manager satisfaction',
          kpis: [
            { kpi: 'Hiring Manager Satisfaction', target: '90%+' }
          ]
        },
        {
          kra: 'Candidate Experience',
          description: 'Maintain excellent candidate experience',
          weightage: 10,
          target: '4.5+ candidate rating',
          kpis: [
            { kpi: 'Candidate Rating', target: '4.5+/5' }
          ]
        }
      ],
      createdBy: 'HR',
      createdAt: '2025-01-01T10:00:00Z',
      isActive: true
    }
  ]
};
