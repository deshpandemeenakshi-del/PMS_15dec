import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockData } from '../mock/mockData';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

const STORAGE_KEYS = {
  EMPLOYEES: 'pms_employees',
  GOALS: 'pms_goals',
  REVIEWS: 'pms_reviews',
  CYCLES: 'pms_cycles',
  AUDIT_LOG: 'pms_audit_log',
  REMINDERS: 'pms_reminders',
  CURRENT_ROLE: 'pms_current_role',
  CURRENT_USER: 'pms_current_user',
  USER_ROLE_MAPPING: 'pms_user_role_mapping',
  ROLE_PERMISSIONS: 'pms_role_permissions',
  OVERRIDE_ACTIONS: 'pms_override_actions',
  OVERRIDE_AUDIT_LOG: 'pms_override_audit_log',
  RATING_SCALES: 'pms_rating_scales',
  SCORE_MAPPINGS: 'pms_score_mappings',
  NORMALIZATION_SETTINGS: 'pms_normalization_settings',
  ROUNDING_RULES: 'pms_rounding_rules',
  RATING_OVERRIDES: 'pms_rating_overrides',
  OVERDUE_CONFIG: 'pms_overdue_config',
  REVIEW_STATUSES: 'pms_review_statuses',
  REMINDER_HISTORY: 'pms_reminder_history',
  REASSIGNMENT_LOG: 'pms_reassignment_log',
  EXTENSION_LOG: 'pms_extension_log',
  CALIBRATION_DATA: 'pms_calibration_data',
  CALIBRATION_CHANGE_LOG: 'pms_calibration_change_log',
  BELL_CURVE_REFERENCE: 'pms_bell_curve_reference',
  SOFT_KPI_MASTER: 'pms_soft_kpi_master',
  GOAL_LIBRARY: 'pms_goal_library'
};

export const AppProvider = ({ children }) => {
  // Authentication State - Default to true for testing
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const stored = localStorage.getItem('pms_is_authenticated');
    return stored ? JSON.parse(stored) : true; // Changed default to true for auto-login
  });

  // Initialize state from localStorage or mock data
  const [employees, setEmployees] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    return stored ? JSON.parse(stored) : mockData.employees;
  });

  const [goals, setGoals] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.GOALS);
    return stored ? JSON.parse(stored) : mockData.goals;
  });

  const [reviews, setReviews] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    return stored ? JSON.parse(stored) : mockData.reviews;
  });

  const [cycles, setCycles] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CYCLES);
    return stored ? JSON.parse(stored) : mockData.cycles;
  });

  const [auditLog, setAuditLog] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.AUDIT_LOG);
    return stored ? JSON.parse(stored) : [];
  });

  const [reminders, setReminders] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.REMINDERS);
    return stored ? JSON.parse(stored) : [];
  });

  const [currentRole, setCurrentRole] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE);
    return stored || 'Super Admin'; // Changed default to Super Admin for testing
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return stored ? JSON.parse(stored) : employees[0];
  });

  // RBAC States
  const [userRoleMapping, setUserRoleMapping] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_ROLE_MAPPING);
    return stored ? JSON.parse(stored) : mockData.userRoleMapping;
  });

  const [rolePermissions, setRolePermissions] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.ROLE_PERMISSIONS);
    return stored ? JSON.parse(stored) : mockData.rolePermissions;
  });

  const [overrideActions, setOverrideActions] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.OVERRIDE_ACTIONS);
    return stored ? JSON.parse(stored) : mockData.overrideActions;
  });

  const [overrideAuditLog, setOverrideAuditLog] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.OVERRIDE_AUDIT_LOG);
    return stored ? JSON.parse(stored) : mockData.overrideAuditLog || [];
  });

  // Rating & Normalization States
  const [ratingScales, setRatingScales] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.RATING_SCALES);
    return stored ? JSON.parse(stored) : mockData.ratingScales;
  });

  const [scoreMappings, setScoreMappings] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.SCORE_MAPPINGS);
    return stored ? JSON.parse(stored) : mockData.scoreMappings;
  });

  const [normalizationSettings, setNormalizationSettings] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.NORMALIZATION_SETTINGS);
    return stored ? JSON.parse(stored) : mockData.normalizationSettings;
  });

  const [roundingRules, setRoundingRules] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.ROUNDING_RULES);
    return stored ? JSON.parse(stored) : mockData.roundingRules;
  });

  const [ratingOverrides, setRatingOverrides] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.RATING_OVERRIDES);
    return stored ? JSON.parse(stored) : mockData.ratingOverrides || [];
  });

  // HR Dashboard States
  const [overdueConfig, setOverdueConfig] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.OVERDUE_CONFIG);
    return stored ? JSON.parse(stored) : mockData.overdueConfig;
  });

  const [reviewStatuses, setReviewStatuses] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.REVIEW_STATUSES);
    return stored ? JSON.parse(stored) : mockData.reviewStatuses;
  });

  const [reminderHistory, setReminderHistory] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.REMINDER_HISTORY);
    return stored ? JSON.parse(stored) : mockData.reminderHistory || [];
  });

  const [reassignmentLog, setReassignmentLog] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.REASSIGNMENT_LOG);
    return stored ? JSON.parse(stored) : mockData.reassignmentLog || [];
  });

  const [extensionLog, setExtensionLog] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.EXTENSION_LOG);
    return stored ? JSON.parse(stored) : mockData.extensionLog || [];
  });

  // Calibration States
  const [calibrationData, setCalibrationData] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CALIBRATION_DATA);
    return stored ? JSON.parse(stored) : mockData.calibrationData;
  });

  const [calibrationChangeLog, setCalibrationChangeLog] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CALIBRATION_CHANGE_LOG);
    return stored ? JSON.parse(stored) : mockData.calibrationChangeLog || [];
  });

  // Bell Curve Reference
  const [bellCurveReference, setBellCurveReference] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.BELL_CURVE_REFERENCE);
    return stored ? JSON.parse(stored) : mockData.bellCurveReference;
  });

  // Soft KPI Master (Global, Standard for all employees)
  const [softKPIMaster, setSoftKPIMaster] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.SOFT_KPI_MASTER);
    return stored ? JSON.parse(stored) : mockData.softKPIMaster;
  });

  const [goalLibrary, setGoalLibrary] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.GOAL_LIBRARY);
    return stored ? JSON.parse(stored) : mockData.goalLibrary;
  });

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CYCLES, JSON.stringify(cycles));
  }, [cycles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOG, JSON.stringify(auditLog));
  }, [auditLog]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER_ROLE_MAPPING, JSON.stringify(userRoleMapping));
  }, [userRoleMapping]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE_PERMISSIONS, JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OVERRIDE_ACTIONS, JSON.stringify(overrideActions));
  }, [overrideActions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OVERRIDE_AUDIT_LOG, JSON.stringify(overrideAuditLog));
  }, [overrideAuditLog]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RATING_SCALES, JSON.stringify(ratingScales));
  }, [ratingScales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SCORE_MAPPINGS, JSON.stringify(scoreMappings));
  }, [scoreMappings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NORMALIZATION_SETTINGS, JSON.stringify(normalizationSettings));
  }, [normalizationSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROUNDING_RULES, JSON.stringify(roundingRules));
  }, [roundingRules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RATING_OVERRIDES, JSON.stringify(ratingOverrides));
  }, [ratingOverrides]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OVERDUE_CONFIG, JSON.stringify(overdueConfig));
  }, [overdueConfig]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REVIEW_STATUSES, JSON.stringify(reviewStatuses));
  }, [reviewStatuses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REMINDER_HISTORY, JSON.stringify(reminderHistory));
  }, [reminderHistory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REASSIGNMENT_LOG, JSON.stringify(reassignmentLog));
  }, [reassignmentLog]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXTENSION_LOG, JSON.stringify(extensionLog));
  }, [extensionLog]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CALIBRATION_DATA, JSON.stringify(calibrationData));
  }, [calibrationData]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CALIBRATION_CHANGE_LOG, JSON.stringify(calibrationChangeLog));
  }, [calibrationChangeLog]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BELL_CURVE_REFERENCE, JSON.stringify(bellCurveReference));
  }, [bellCurveReference]);

  // Add audit log entry
  const addAuditLog = (action, details) => {
    const entry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      user: currentUser.name,
      role: currentRole,
      action,
      details
    };
    setAuditLog(prev => [entry, ...prev]);
  };

  // Role switching
  const switchRole = (newRole, user = null) => {
    setCurrentRole(newRole);
    if (user) {
      setCurrentUser(user);
    }
    addAuditLog('Role Switched', `Changed role to ${newRole}`);
  };

  // Employee operations
  const addEmployee = (employee) => {
    const newEmployee = {
      ...employee,
      id: Date.now().toString()
    };
    setEmployees(prev => [...prev, newEmployee]);
    addAuditLog('Employee Added', `Added ${employee.name}`);
    return newEmployee;
  };

  const updateEmployee = (id, updates) => {
    setEmployees(prev => prev.map(emp => emp.id === id ? { ...emp, ...updates } : emp));
    addAuditLog('Employee Updated', `Updated employee ${id}`);
  };

  const deleteEmployee = (id) => {
    const emp = employees.find(e => e.id === id);
    setEmployees(prev => prev.filter(emp => emp.id !== id));
    addAuditLog('Employee Deleted', `Deleted ${emp?.name}`);
  };

  // Goal operations
  const addGoal = (goal) => {
    const newGoal = {
      ...goal,
      id: Date.now().toString(),
      status: 'Draft',
      createdAt: new Date().toISOString()
    };
    setGoals(prev => [...prev, newGoal]);
    addAuditLog('Goal Created', `Created goal for ${goal.employeeCode}`);
    return newGoal;
  };

  const updateGoal = (id, updates) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
    addAuditLog('Goal Updated', `Updated goal ${id}`);
  };

  const submitGoal = (id) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, status: 'Submitted', submittedAt: new Date().toISOString() } : g));
    addAuditLog('Goal Submitted', `Submitted goal ${id}`);
  };

  // Review operations
  const addReview = (review) => {
    const newReview = {
      ...review,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setReviews(prev => [...prev, newReview]);
    addAuditLog('Review Created', `Created review for goal ${review.goalId}`);
    return newReview;
  };

  const updateReview = (id, updates) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    addAuditLog('Review Updated', `Updated review ${id}`);
  };

  // Reminder operations
  const addReminder = (reminder) => {
    const newReminder = {
      ...reminder,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    setReminders(prev => [...prev, newReminder]);
    addAuditLog('Reminder Sent', `Sent reminder: ${reminder.message}`);
    return newReminder;
  };

  // Cycle operations
  const addCycle = (cycle) => {
    const newCycle = {
      ...cycle,
      id: `CYCLE-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isFrozen: false,
      submissionLocks: { employees: false, managers: false },
      reviewToggles: { 
        selfReview: true, 
        managerReview: true, 
        skipLevelReview: false 
      },
      lateSubmissionOverrides: []
    };
    setCycles(prev => ({
      ...prev,
      cycles: [...prev.cycles, newCycle]
    }));
    addAuditLog('Cycle Created', `Created cycle: ${cycle.name}`);
    return newCycle;
  };

  const updateCycle = (id, updates) => {
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => c.id === id ? { ...c, ...updates } : c)
    }));
    addAuditLog('Cycle Updated', `Updated cycle ${id}`);
  };

  const deleteCycle = (id) => {
    const cycle = cycles.cycles.find(c => c.id === id);
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.filter(c => c.id !== id)
    }));
    addAuditLog('Cycle Deleted', `Deleted cycle: ${cycle?.name}`);
  };

  const freezeCycle = (id) => {
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => c.id === id ? { ...c, isFrozen: true } : c)
    }));
    const cycle = cycles.cycles.find(c => c.id === id);
    addAuditLog('Cycle Frozen', `Frozen cycle: ${cycle?.name}`);
  };

  const unfreezeCycle = (id) => {
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => c.id === id ? { ...c, isFrozen: false } : c)
    }));
    const cycle = cycles.cycles.find(c => c.id === id);
    addAuditLog('Cycle Unfrozen', `Unfrozen cycle: ${cycle?.name}`);
  };

  const lockSubmissions = (id, lockType) => {
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => {
        if (c.id === id) {
          const locks = { ...c.submissionLocks };
          if (lockType === 'both') {
            locks.employees = true;
            locks.managers = true;
          } else if (lockType === 'employees') {
            locks.employees = true;
          } else if (lockType === 'managers') {
            locks.managers = true;
          }
          return { ...c, submissionLocks: locks };
        }
        return c;
      })
    }));
    const cycle = cycles.cycles.find(c => c.id === id);
    addAuditLog('Submissions Locked', `Locked ${lockType} submissions for cycle: ${cycle?.name}`);
  };

  const unlockSubmissions = (id, lockType) => {
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => {
        if (c.id === id) {
          const locks = { ...c.submissionLocks };
          if (lockType === 'both') {
            locks.employees = false;
            locks.managers = false;
          } else if (lockType === 'employees') {
            locks.employees = false;
          } else if (lockType === 'managers') {
            locks.managers = false;
          }
          return { ...c, submissionLocks: locks };
        }
        return c;
      })
    }));
    const cycle = cycles.cycles.find(c => c.id === id);
    addAuditLog('Submissions Unlocked', `Unlocked ${lockType} submissions for cycle: ${cycle?.name}`);
  };

  const toggleReview = (id, reviewType, enabled) => {
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => {
        if (c.id === id) {
          return {
            ...c,
            reviewToggles: { ...c.reviewToggles, [reviewType]: enabled }
          };
        }
        return c;
      })
    }));
    const cycle = cycles.cycles.find(c => c.id === id);
    addAuditLog('Review Toggle Changed', `${enabled ? 'Enabled' : 'Disabled'} ${reviewType} for cycle: ${cycle?.name}`);
  };

  const addLateSubmissionOverride = (cycleId, targetEmployee, reason) => {
    const override = {
      timestamp: new Date().toISOString(),
      hrUser: currentUser.name,
      hrUserCode: currentUser.employeeCode,
      targetEmployee,
      reason
    };
    setCycles(prev => ({
      ...prev,
      cycles: prev.cycles.map(c => {
        if (c.id === cycleId) {
          return {
            ...c,
            lateSubmissionOverrides: [...(c.lateSubmissionOverrides || []), override]
          };
        }
        return c;
      })
    }));
    const cycle = cycles.cycles.find(c => c.id === cycleId);
    addAuditLog('Late Submission Override', `HR override for ${targetEmployee} in cycle ${cycle?.name}. Reason: ${reason}`);
  };

  const setActiveCycle = (cycleId) => {
    setCycles(prev => ({
      ...prev,
      current: cycleId,
      cycles: prev.cycles.map(c => ({ ...c, isActive: c.id === cycleId }))
    }));
    const cycle = cycles.cycles.find(c => c.id === cycleId);
    addAuditLog('Active Cycle Changed', `Set active cycle to: ${cycle?.name}`);
  };

  // RBAC Operations
  const assignUserRole = (userId, userName, userCode, role, effectiveFrom = new Date().toISOString()) => {
    // End-date any existing active role for this user
    setUserRoleMapping(prev => prev.map(urm => 
      urm.userId === userId && urm.isActive 
        ? { ...urm, effectiveTo: new Date().toISOString(), isActive: false }
        : urm
    ));

    // Add new role assignment
    const newMapping = {
      id: `URM-${Date.now()}`,
      userId,
      userName,
      userCode,
      role,
      effectiveFrom,
      effectiveTo: null,
      assignedBy: currentUser.name,
      assignedByCode: currentUser.employeeCode,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    setUserRoleMapping(prev => [...prev, newMapping]);
    addAuditLog('Role Assigned', `Assigned ${role} to ${userName} (${userCode})`);
    return newMapping;
  };

  const removeUserRole = (mappingId, reason) => {
    const mapping = userRoleMapping.find(m => m.id === mappingId);
    if (mapping) {
      setUserRoleMapping(prev => prev.map(urm => 
        urm.id === mappingId 
          ? { ...urm, effectiveTo: new Date().toISOString(), isActive: false }
          : urm
      ));
      addAuditLog('Role Removed', `Removed ${mapping.role} from ${mapping.userName}. Reason: ${reason}`);
    }
  };

  const updateRolePermission = (role, module, permissionType, value) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [module]: {
          ...prev[role]?.[module],
          [permissionType]: value
        }
      }
    }));
    addAuditLog('Permission Updated', `${role} - ${module} - ${permissionType}: ${value}`);
  };

  const updateOverrideAction = (role, action, allowed) => {
    setOverrideActions(prev => {
      const existing = prev.find(oa => oa.role === role && oa.action === action);
      if (existing) {
        return prev.map(oa => 
          oa.role === role && oa.action === action 
            ? { ...oa, allowed }
            : oa
        );
      } else {
        return [...prev, { role, action, allowed }];
      }
    });
    addAuditLog('Override Action Updated', `${role} - ${action}: ${allowed ? 'Allowed' : 'Denied'}`);
  };

  const logOverride = (actionType, userAffected, oldValue, newValue, reason) => {
    const overrideEntry = {
      id: `OVR-${Date.now()}`,
      userAffected,
      actionType,
      oldValue,
      newValue,
      reason,
      actionedBy: currentUser.name,
      actionedByCode: currentUser.employeeCode,
      actionedByRole: currentRole,
      timestamp: new Date().toISOString()
    };
    setOverrideAuditLog(prev => [overrideEntry, ...prev]);
    addAuditLog('Override Action', `${actionType} for ${userAffected}: ${oldValue} → ${newValue}. Reason: ${reason}`);
    return overrideEntry;
  };

  // RBAC Utility Functions
  const checkPermission = (role, module, permissionType) => {
    return rolePermissions[role]?.[module]?.[permissionType] || false;
  };

  const canOverride = (role, action) => {
    const overrideConfig = overrideActions.find(oa => oa.role === role && oa.action === action);
    return overrideConfig?.allowed || false;
  };

  const getUserActiveRoles = (userId) => {
    return userRoleMapping.filter(urm => urm.userId === userId && urm.isActive);
  };

  const getUserRoleHistory = (userId) => {
    return userRoleMapping.filter(urm => urm.userId === userId).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  };

  // Rating & Normalization Operations
  const updateScoreMapping = (cycleId, newMapping) => {
    const cycle = scoreMappings[cycleId];
    if (!cycle) return;

    const newVersion = cycle.version + 1;
    const historyEntry = {
      version: newVersion,
      mapping: newMapping,
      effectiveFrom: new Date().toISOString(),
      createdBy: currentUser.name,
      createdAt: new Date().toISOString()
    };

    setScoreMappings(prev => ({
      ...prev,
      [cycleId]: {
        ...prev[cycleId],
        version: newVersion,
        currentMapping: newMapping,
        history: [...prev[cycleId].history, historyEntry],
        updatedAt: new Date().toISOString()
      }
    }));

    addAuditLog('Score Mapping Updated', `Updated score-to-rating mapping for ${cycle.cycleName} (Version ${newVersion})`);
  };

  const updateNormalizationSettings = (cycleId, settings) => {
    setNormalizationSettings(prev => ({
      ...prev,
      [cycleId]: {
        ...prev[cycleId],
        ...settings,
        updatedAt: new Date().toISOString()
      }
    }));

    const cycle = cycles.cycles.find(c => c.id === cycleId);
    addAuditLog('Normalization Settings Updated', `Updated normalization settings for ${cycle?.name}`);
  };

  const updateRoundingRule = (cycleId, rule) => {
    const roundingRule = roundingRules[cycleId];
    if (!roundingRule.canEdit) {
      return { success: false, message: 'Cannot change rounding rule after final review phase begins' };
    }

    setRoundingRules(prev => ({
      ...prev,
      [cycleId]: {
        ...prev[cycleId],
        rule,
        description: rule === '2_decimal' ? '2 decimal places' : 'Nearest 0.10',
        updatedAt: new Date().toISOString()
      }
    }));

    const cycle = cycles.cycles.find(c => c.id === cycleId);
    addAuditLog('Rounding Rule Updated', `Updated rounding rule for ${cycle?.name} to ${rule}`);
    return { success: true };
  };

  const overrideRating = (reviewId, employeeCode, employeeName, oldRating, newRating, reason) => {
    const override = {
      id: `RO-${Date.now()}`,
      reviewId,
      employeeCode,
      employeeName,
      oldRating,
      newRating,
      reason,
      overriddenBy: currentUser.name,
      overriddenByCode: currentUser.employeeCode,
      timestamp: new Date().toISOString()
    };

    setRatingOverrides(prev => [override, ...prev]);
    
    // Also log in override audit
    logOverride('Rating Override', employeeName, oldRating, newRating, reason);
    
    return override;
  };

  const getRatingForScore = (cycleId, score) => {
    const mapping = scoreMappings[cycleId]?.currentMapping;
    if (!mapping) return null;

    for (const range of mapping) {
      if (score >= range.scoreFrom && score <= range.scoreTo) {
        return range.rating;
      }
    }
    return null;
  };

  const applyRounding = (cycleId, value) => {
    const rule = roundingRules[cycleId]?.rule;
    if (!rule) return value;

    if (rule === '2_decimal') {
      return Math.round(value * 100) / 100;
    } else if (rule === 'nearest_0_10') {
      return Math.round(value * 10) / 10;
    }
    return value;
  };

  // HR Dashboard Operations
  const updateOverdueConfig = (thresholdDays, cooldownHours) => {
    setOverdueConfig({
      thresholdDays,
      reminderCooldownHours: cooldownHours,
      updatedBy: currentUser.name,
      updatedAt: new Date().toISOString()
    });
    addAuditLog('Overdue Config Updated', `Threshold: ${thresholdDays} days, Cooldown: ${cooldownHours} hours`);
  };

  const sendReminder = (recipients, message, cycleId, mode = 'Email') => {
    const now = new Date().toISOString();
    const newReminders = recipients.map(recipient => ({
      id: `RH-${Date.now()}-${recipient.employeeCode}`,
      sentTo: recipient.employeeCode,
      recipientName: recipient.name,
      role: recipient.role || 'Employee',
      sentBy: currentUser.name,
      sentByCode: currentUser.employeeCode,
      date: now,
      mode,
      message,
      cycleId
    }));

    setReminderHistory(prev => [...newReminders, ...prev]);
    addAuditLog('Reminders Sent', `Sent ${recipients.length} reminder(s) for cycle ${cycleId}`);
    
    return newReminders;
  };

  const reassignReviewer = (employeeCode, employeeName, oldReviewer, oldReviewerName, newReviewer, newReviewerName, reason, cycleId) => {
    const reassignment = {
      id: `RA-${Date.now()}`,
      employeeCode,
      employeeName,
      oldReviewer,
      oldReviewerName,
      newReviewer,
      newReviewerName,
      reason,
      changedBy: currentUser.name,
      changedByCode: currentUser.employeeCode,
      date: new Date().toISOString(),
      cycleId
    };

    setReassignmentLog(prev => [reassignment, ...prev]);
    
    // Update review status with new reviewer
    setReviewStatuses(prev => prev.map(rs => 
      rs.employeeCode === employeeCode && rs.cycleId === cycleId
        ? { ...rs, reviewerId: newReviewer, reviewerName: newReviewerName, lastActionDate: new Date().toISOString() }
        : rs
    ));

    addAuditLog('Reviewer Reassigned', `${employeeName}: ${oldReviewerName} → ${newReviewerName}. Reason: ${reason}`);
    return reassignment;
  };

  const extendDeadline = (scope, targetCode, targetName, oldDate, newDate, reason, cycleId) => {
    const extension = {
      id: `EXT-${Date.now()}`,
      scope,
      targetCode,
      targetName,
      oldDate,
      newDate,
      reason,
      changedBy: currentUser.name,
      changedByCode: currentUser.employeeCode,
      date: new Date().toISOString(),
      cycleId
    };

    setExtensionLog(prev => [extension, ...prev]);
    
    // Update review status deadline
    if (scope === 'Individual') {
      setReviewStatuses(prev => prev.map(rs => 
        rs.employeeCode === targetCode && rs.cycleId === cycleId
          ? { ...rs, deadline: newDate, lastActionDate: new Date().toISOString() }
          : rs
      ));
    } else if (scope === 'Department') {
      setReviewStatuses(prev => prev.map(rs => 
        rs.department === targetName && rs.cycleId === cycleId
          ? { ...rs, deadline: newDate, lastActionDate: new Date().toISOString() }
          : rs
      ));
    } else if (scope === 'Cycle') {
      setReviewStatuses(prev => prev.map(rs => 
        rs.cycleId === cycleId
          ? { ...rs, deadline: newDate, lastActionDate: new Date().toISOString() }
          : rs
      ));
    }

    addAuditLog('Deadline Extended', `${scope}: ${targetName}. ${oldDate} → ${newDate}. Reason: ${reason}`);
    return extension;
  };

  const updateReviewStatus = (employeeCode, cycleId, newStatus) => {
    setReviewStatuses(prev => prev.map(rs => 
      rs.employeeCode === employeeCode && rs.cycleId === cycleId
        ? { 
            ...rs, 
            status: newStatus, 
            lastActionDate: new Date().toISOString(),
            ...(newStatus.includes('Pending') ? {} : { completedAt: new Date().toISOString() })
          }
        : rs
    ));
  };

  const calculateDaysPending = (lastActionDate, deadline) => {
    if (!lastActionDate) lastActionDate = new Date().toISOString();
    const last = new Date(lastActionDate);
    const now = new Date();
    return Math.floor((now - last) / (1000 * 60 * 60 * 24));
  };

  const checkOverdue = (deadline, thresholdDays) => {
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysUntilDeadline = Math.floor((deadlineDate - now) / (1000 * 60 * 60 * 24));
    return daysUntilDeadline < -thresholdDays;
  };

  // Calibration Operations
  const updateCalibrationRating = (employeeCode, cycleId, newRating, notes = '') => {
    setCalibrationData(prev => prev.map(cal => {
      if (cal.employeeCode === employeeCode && cal.cycleId === cycleId) {
        const oldRating = cal.finalProposedRating;
        const status = cal.status === 'Not Started' ? 'In Progress' : cal.status;
        
        // Log the change (draft)
        if (oldRating !== newRating) {
          const changeEntry = {
            id: `CALCHG-${Date.now()}`,
            employeeCode: cal.employeeCode,
            employeeName: cal.employeeName,
            department: cal.department,
            cycleId,
            fieldChanged: 'Final Proposed Rating',
            oldValue: oldRating,
            newValue: newRating,
            justification: notes,
            changedBy: currentUser.name,
            changedByCode: currentUser.employeeCode,
            changedAt: new Date().toISOString(),
            isDraft: status !== 'Confirmed'
          };
          setCalibrationChangeLog(prevLog => [changeEntry, ...prevLog]);
        }
        
        return {
          ...cal,
          finalProposedRating: newRating,
          calibrationNotes: notes,
          status,
          lastModifiedBy: currentUser.name,
          lastModifiedAt: new Date().toISOString()
        };
      }
      return cal;
    }));
  };

  const confirmCalibration = (cycleId, department) => {
    // Confirm all calibrations for the department in this cycle
    setCalibrationData(prev => prev.map(cal => {
      if (cal.cycleId === cycleId && cal.department === department && cal.status !== 'Confirmed') {
        // Log confirmation
        addAuditLog('Calibration Confirmed', 
          `Confirmed calibration for ${cal.employeeName} (${cal.department}). Final Rating: ${cal.finalProposedRating}`
        );
        
        return {
          ...cal,
          status: 'Confirmed',
          confirmedBy: currentUser.name,
          confirmedAt: new Date().toISOString()
        };
      }
      return cal;
    }));

    // Mark all draft changes as confirmed
    setCalibrationChangeLog(prev => prev.map(log => {
      if (log.cycleId === cycleId && log.department === department && log.isDraft) {
        return { ...log, isDraft: false };
      }
      return log;
    }));

    addAuditLog('Department Calibration Confirmed', 
      `Confirmed all calibrations for ${department} in cycle ${cycleId}`
    );
  };

  const resetCalibration = (employeeCode, cycleId) => {
    setCalibrationData(prev => prev.map(cal => {
      if (cal.employeeCode === employeeCode && cal.cycleId === cycleId) {
        return {
          ...cal,
          finalProposedRating: cal.originalFinalRating,
          calibrationNotes: '',
          status: 'Not Started',
          lastModifiedBy: null,
          lastModifiedAt: null
        };
      }
      return cal;
    }));
  };

  const getCalibrationStats = (cycleId, department) => {
    const deptData = calibrationData.filter(cal => 
      cal.cycleId === cycleId && cal.department === department
    );
    
    const ratingCounts = {};
    deptData.forEach(cal => {
      const rating = cal.finalProposedRating;
      ratingCounts[rating] = (ratingCounts[rating] || 0) + 1;
    });

    return {
      total: deptData.length,
      ratingCounts,
      notStarted: deptData.filter(cal => cal.status === 'Not Started').length,
      inProgress: deptData.filter(cal => cal.status === 'In Progress').length,
      confirmed: deptData.filter(cal => cal.status === 'Confirmed').length
    };
  };

  // Bell Curve Analytics Operations
  const calculateActualDistribution = (data, filterType = 'organization', filterValue = null) => {
    let filteredData = data;
    
    if (filterType === 'department' && filterValue) {
      filteredData = data.filter(d => d.department === filterValue);
    } else if (filterType === 'manager' && filterValue) {
      filteredData = data.filter(d => d.reviewerId === filterValue);
    } else if (filterType === 'hod' && filterValue) {
      filteredData = data.filter(d => d.hodId === filterValue);
    }

    const total = filteredData.length;
    if (total === 0) return [];

    const ratingCounts = {};
    filteredData.forEach(item => {
      const rating = item.finalProposedRating || item.finalRating;
      ratingCounts[rating] = (ratingCounts[rating] || 0) + 1;
    });

    return bellCurveReference.model.map(ref => {
      const actualCount = ratingCounts[ref.rating] || 0;
      const actualPercent = ((actualCount / total) * 100).toFixed(1);
      const variance = (parseFloat(actualPercent) - ref.referencePercent).toFixed(1);
      const isLargeVariance = Math.abs(parseFloat(variance)) > bellCurveReference.varianceThreshold;

      return {
        rating: ref.rating,
        actualCount,
        actualPercent: parseFloat(actualPercent),
        referencePercent: ref.referencePercent,
        variance: parseFloat(variance),
        isLargeVariance,
        description: ref.description
      };
    });
  };

  const getManagerAlignmentScore = (managerId, data) => {
    const managerData = data.filter(d => d.reviewerId === managerId);
    if (managerData.length === 0) return { score: 0, label: 'No Data', alignment: 'unknown' };

    const distribution = calculateActualDistribution(data, 'manager', managerId);
    
    // Calculate alignment score (0-100, where 100 is perfect alignment)
    const totalVariance = distribution.reduce((sum, item) => sum + Math.abs(item.variance), 0);
    const maxVariance = 100 * distribution.length; // Maximum possible variance
    const alignmentScore = Math.max(0, 100 - (totalVariance / maxVariance * 100));

    let label = 'Closely Aligned';
    let alignment = 'close';
    
    if (alignmentScore < 60) {
      label = 'Highly Skewed';
      alignment = 'high';
    } else if (alignmentScore < 80) {
      label = 'Moderately Skewed';
      alignment = 'moderate';
    }

    return {
      score: alignmentScore.toFixed(1),
      label,
      alignment,
      distribution
    };
  };

  const value = {
    employees,
    goals,
    reviews,
    cycles,
    auditLog,
    reminders,
    currentRole,
    currentUser,
    switchRole,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addGoal,
    updateGoal,
    submitGoal,
    addReview,
    updateReview,
    addReminder,
    addAuditLog,
    addCycle,
    updateCycle,
    deleteCycle,
    freezeCycle,
    unfreezeCycle,
    lockSubmissions,
    unlockSubmissions,
    toggleReview,
    addLateSubmissionOverride,
    setActiveCycle,
    setCycles,
    // RBAC
    userRoleMapping,
    rolePermissions,
    overrideActions,
    overrideAuditLog,
    assignUserRole,
    removeUserRole,
    updateRolePermission,
    updateOverrideAction,
    logOverride,
    checkPermission,
    canOverride,
    getUserActiveRoles,
    getUserRoleHistory,
    // Rating & Normalization
    ratingScales,
    scoreMappings,
    normalizationSettings,
    roundingRules,
    ratingOverrides,
    updateScoreMapping,
    updateNormalizationSettings,
    updateRoundingRule,
    overrideRating,
    getRatingForScore,
    applyRounding,
    // HR Dashboard
    overdueConfig,
    reviewStatuses,
    reminderHistory,
    reassignmentLog,
    extensionLog,
    updateOverdueConfig,
    sendReminder,
    reassignReviewer,
    extendDeadline,
    updateReviewStatus,
    calculateDaysPending,
    checkOverdue,
    // Calibration
    calibrationData,
    calibrationChangeLog,
    updateCalibrationRating,
    confirmCalibration,
    resetCalibration,
    getCalibrationStats,
    // Bell Curve Analytics
    bellCurveReference,
    calculateActualDistribution,
    getManagerAlignmentScore,
    // Soft KPIs
    softKPIMaster,
    // Goal Library
    goalLibrary,
    // Authentication
    isAuthenticated,
    login: (credentials) => {
      setIsAuthenticated(true);
      localStorage.setItem('pms_is_authenticated', JSON.stringify(true));
      // In production, this would validate credentials and set user data
    },
    logout: () => {
      setIsAuthenticated(false);
      localStorage.setItem('pms_is_authenticated', JSON.stringify(false));
      // Optionally clear other session data
    }
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
