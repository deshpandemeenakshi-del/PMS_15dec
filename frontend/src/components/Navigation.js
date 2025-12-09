import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Users, Target, ClipboardCheck, BarChart3, Bell, FileText } from 'lucide-react';

const Navigation = () => {
  const { currentRole } = useApp();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['HR', 'CEO', 'Reporting Manager', 'Reviewer1', 'Reviewer2', 'Reviewer3', 'Reviewer4', 'Functional Head'] },
    { path: '/my-goals', label: 'My Goals', icon: Target, roles: ['Employee'] },
    { path: '/employees', label: 'Employees', icon: Users, roles: ['HR'] },
    { path: '/goal-setting', label: 'Goal Setting', icon: Target, roles: ['Reviewer1', 'Reporting Manager'] },
    { path: '/reviews', label: 'Reviews', icon: ClipboardCheck, roles: ['Employee', 'Reporting Manager', 'Reviewer1', 'Reviewer2', 'Reviewer3', 'Reviewer4', 'Functional Head'] },
    { path: '/reports', label: 'Reports', icon: BarChart3, roles: ['HR', 'CEO', 'Functional Head'] },
    { path: '/reminders', label: 'Reminders', icon: Bell, roles: ['HR'] },
    { path: '/audit', label: 'Audit Log', icon: FileText, roles: ['HR'] }
  ];

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes('all') || item.roles.includes(currentRole)
  );

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1">
          {filteredNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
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
