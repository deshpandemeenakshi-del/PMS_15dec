import React from 'react';
import { useApp } from '../context/AppContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Building2 } from 'lucide-react';

const ROLES = [
  'Employee',
  'Reporting Manager',
  'Reviewer1',
  'Reviewer2',
  'Reviewer3',
  'Reviewer4',
  'Functional Head',
  'HR',
  'Super HR',
  'Super Admin',
  'CEO'
];

const Header = () => {
  const { currentRole, currentUser, switchRole, employees } = useApp();

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const handleEmployeeChange = (employeeCode) => {
    const selectedEmployee = employees.find(emp => emp.employeeCode === employeeCode);
    if (selectedEmployee) {
      switchRole(currentRole, selectedEmployee);
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">PMS Portal</h1>
              <p className="text-xs text-gray-500">Performance Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Role:</span>
              <Select value={currentRole} onValueChange={(value) => switchRole(value, currentUser)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(role => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">User:</span>
              <Select value={currentUser?.employeeCode} onValueChange={handleEmployeeChange}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {employees.map(emp => (
                    <SelectItem key={emp.employeeCode} value={emp.employeeCode}>
                      {emp.name} ({emp.employeeCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{currentUser?.name}</p>
                <p className="text-xs text-gray-500">{currentUser?.employeeCode}</p>
              </div>
              <Avatar>
                <AvatarFallback className="bg-blue-100 text-blue-600">
                  {getInitials(currentUser?.name || 'U')}
                </AvatarFallback>
              </Avatar>
              <button
                onClick={() => {
                  if (window.confirm('Logout and return to login page?')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="ml-2 text-xs text-gray-500 hover:text-red-600 underline"
                title="Logout"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
