import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Users, Target, ClipboardCheck, BarChart3, Bell, FileText, Calendar, Shield, Settings } from 'lucide-react';

const Navigation = () => {
  const { currentRole, checkPermission } = useApp();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, module: 'Dashboard' },
    { path: '/hr-dashboard', label: 'HR Dashboard', icon: LayoutDashboard, module: 'HR Dashboard' },
    { path: '/reviewer-dashboard', label: 'Reviewer Dashboard', icon: LayoutDashboard, module: 'Dashboard' },
    { path: '/my-goals', label: 'My Goals', icon: Target, module: 'My Goals' },
    { path: '/employees', label: 'Employees', icon: Users, module: 'Employees' },
    { path: '/cycles', label: 'PMS Cycles', icon: Calendar, module: 'PMS Cycles' },
    { path: '/rating-config', label: 'Rating Config', icon: Settings, module: 'PMS Cycles' },
    { path: '/calibration', label: 'Calibration', icon: Settings, module: 'Calibration' },
    { path: '/analytics', label: 'Analytics', icon: BarChart3, module: 'Analytics' },
    { path: '/reviews', label: 'Reviews', icon: ClipboardCheck, module: 'Self Review' },
    { path: '/reports', label: 'Reports', icon: BarChart3, module: 'Reports' },
    { path: '/reminders', label: 'Reminders', icon: Bell, module: 'Reminders' },
    { path: '/audit', label: 'Audit Log', icon: FileText, module: 'Audit Log' },
    { path: '/role-management', label: 'Role Management', icon: Shield, module: 'Role Management' },
    { path: '/permissions', label: 'Permissions', icon: Settings, module: 'Permissions' }
  ];

  // Filter nav items based on permissions
  const filteredNavItems = navItems.filter(item => {
    // Check if user has view permission for this module
    return checkPermission(currentRole, item.module, 'view');
  });

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 overflow-x-auto">
          {filteredNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;