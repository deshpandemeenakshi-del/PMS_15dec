import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Download, TrendingUp } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from '../hooks/use-toast';

const Reports = () => {
  const { employees, goals, reviews } = useApp();
  const [filterDept, setFilterDept] = useState('all');
  
  const departments = [...new Set(employees.map(e => e.dept))];

  const filteredEmployees = filterDept === 'all' 
    ? employees 
    : employees.filter(e => e.dept === filterDept);

  const stats = {
    totalEmployees: filteredEmployees.length,
    goalsCompleted: goals.filter(g => g.status === 'Approved').length,
    goalsPending: goals.filter(g => g.status === 'Submitted').length,
    reviewsInProgress: reviews.filter(r => r.finalStatus === 'In Progress').length,
    reviewsCompleted: reviews.filter(r => r.finalStatus === 'Completed').length
  };

  const deptStats = departments.map(dept => {
    const deptEmployees = employees.filter(e => e.dept === dept);
    const deptGoals = goals.filter(g => 
      deptEmployees.some(emp => emp.employeeCode === g.employeeCode)
    );
    return {
      dept,
      employees: deptEmployees.length,
      goals: deptGoals.length,
      approved: deptGoals.filter(g => g.status === 'Approved').length
    };
  });

  const handleExportReport = () => {
    const reportData = filteredEmployees.map(emp => {
      const empGoals = goals.filter(g => g.employeeCode === emp.employeeCode);
      const empReviews = reviews.filter(r => r.employeeCode === emp.employeeCode);
      
      return {
        'Employee Code': emp.employeeCode,
        'Name': emp.name,
        'Department': emp.dept,
        'Designation': emp.designation,
        'Total Goals': empGoals.length,
        'Goals Approved': empGoals.filter(g => g.status === 'Approved').length,
        'Reviews Pending': empReviews.filter(r => r.finalStatus === 'In Progress').length,
        'Reviews Completed': empReviews.filter(r => r.finalStatus === 'Completed').length
      };
    });

    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Performance Report');
    XLSX.writeFile(wb, `performance_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast({ title: 'Success', description: 'Report exported successfully' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Reports & Analytics</h2>
        <div className="flex gap-2 items-center">
          <Select value={filterDept} onValueChange={setFilterDept}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleExportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Employees', value: stats.totalEmployees, color: 'blue' },
          { label: 'Goals Completed', value: stats.goalsCompleted, color: 'green' },
          { label: 'Goals Pending', value: stats.goalsPending, color: 'yellow' },
          { label: 'Reviews In Progress', value: stats.reviewsInProgress, color: 'purple' },
          { label: 'Reviews Completed', value: stats.reviewsCompleted, color: 'green' }
        ].map((stat, idx) => (
          <Card key={idx}>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Department Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Department-wise Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Department</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Employees</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Total Goals</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Goals Approved</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Completion %</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {deptStats.map((dept, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{dept.dept}</td>
                    <td className="px-4 py-3 text-right">{dept.employees}</td>
                    <td className="px-4 py-3 text-right">{dept.goals}</td>
                    <td className="px-4 py-3 text-right">{dept.approved}</td>
                    <td className="px-4 py-3 text-right">
                      {dept.goals > 0 ? Math.round((dept.approved / dept.goals) * 100) : 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Employee List */}
      <Card>
        <CardHeader>
          <CardTitle>Employee Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Department</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Goals</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Reviews</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredEmployees.map(emp => {
                  const empGoals = goals.filter(g => g.employeeCode === emp.employeeCode);
                  const empReviews = reviews.filter(r => r.employeeCode === emp.employeeCode);
                  
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{emp.name}</p>
                          <p className="text-xs text-gray-500">{emp.employeeCode}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">{emp.dept}</td>
                      <td className="px-4 py-3 text-right">{empGoals.length}</td>
                      <td className="px-4 py-3 text-right">{empReviews.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
