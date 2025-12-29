import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Users, 
  Target, 
  ClipboardCheck, 
  BarChart3, 
  Bell, 
  FileText, 
  Calendar, 
  Shield, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

const Sidebar = () => {
  const { currentRole, checkPermission } = useApp();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const stored = localStorage.getItem('pms_sidebar_collapsed');
    return stored ? JSON.parse(stored) : false;
  });

  // Persist sidebar state
  useEffect(() => {
    localStorage.setItem('pms_sidebar_collapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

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
    { path: '/reviews', label: 'Assessment', icon: ClipboardCheck, module: 'Self Review' },
    { path: '/reports', label: 'Reports', icon: BarChart3, module: 'Reports' },
    { path: '/reminders', label: 'Reminders', icon: Bell, module: 'Reminders' },
    { path: '/audit', label: 'Audit Log', icon: FileText, module: 'Audit Log' },
    { path: '/role-management', label: 'Role Management', icon: Shield, module: 'Role Management' },
    { path: '/permissions', label: 'Permissions', icon: Settings, module: 'Permissions' }
  ];

  // Filter nav items based on permissions
  const filteredNavItems = navItems.filter(item => {
    return checkPermission(currentRole, item.module, 'view');
  });

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const NavItem = ({ item }) => {
    const Icon = item.icon;
    
    if (isCollapsed) {
      return (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-center h-12 w-full transition-colors relative group ${
                    isActive
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r" />
                    )}
                    <Icon className="h-5 w-5" />
                  </>
                )}
              </NavLink>
            </TooltipTrigger>
            <TooltipContent side="right" className="ml-2">
              <p>{item.label}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return (
      <NavLink
        to={item.path}
        className={({ isActive }) =>
          `flex items-center gap-3 px-4 h-12 transition-colors relative group ${
            isActive
              ? 'bg-blue-100 text-blue-600'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r" />
            )}
            <Icon className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium truncate">{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-16 bottom-0 bg-white border-r border-gray-200 transition-all duration-300 ease-in-out z-40 flex flex-col ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-1">
          {filteredNavItems.map(item => (
            <NavItem key={item.path} item={item} />
          ))}
        </div>
      </nav>

      {/* Toggle Button */}
      <div className="border-t border-gray-200 p-2">
        <button
          onClick={toggleSidebar}
          className="w-full h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded transition-colors"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <div className="flex items-center gap-2">
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm font-medium">Collapse</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
