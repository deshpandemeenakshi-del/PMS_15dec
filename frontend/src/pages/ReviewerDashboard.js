import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import StatusBadge from '../components/StatusBadge';
import { 
  Eye, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Users,
  Filter,
  ChevronRight,
  BarChart3,
  MessageSquare,
  Award,
  Target
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const ReviewerDashboard = () => {
  const { employees, goals, reviews, currentUser, currentRole, updateGoal, updateReview } = useApp();
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [filterDept, setFilterDept] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDesignation, setFilterDesignation] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Get mapped employees based on reviewer role
  const mappedEmployees = useMemo(() => {
    let mapped = [];
    
    if (currentRole === 'Reviewer1' || currentRole === 'Reporting Manager') {
      mapped = employees.filter(emp => emp.reviewer1 === currentUser.employeeCode);
    } else if (currentRole === 'Reviewer2') {
      mapped = employees.filter(emp => emp.reviewer2 === currentUser.employeeCode);
    } else if (currentRole === 'Reviewer3') {
      mapped = employees.filter(emp => emp.reviewer3 === currentUser.employeeCode);
    } else if (currentRole === 'Reviewer4') {
      mapped = employees.filter(emp => emp.reviewer4 === currentUser.employeeCode);
    } else if (currentRole === 'Functional Head') {
      mapped = employees.filter(emp => emp.functionalHead === currentUser.employeeCode);
    }

    // Enrich with goal and review data
    return mapped.map(emp => {
      const empGoals = goals.filter(g => g.employeeCode === emp.employeeCode);
      const empReviews = reviews.filter(r => r.employeeCode === emp.employeeCode);
      const currentGoal = empGoals.find(g => g.status === 'Submitted' || g.status === 'Draft' || g.status === 'Approved');
      const currentReview = empReviews.find(r => r.finalStatus === 'In Progress');
      
      return {
        ...emp,
        currentGoal,
        currentReview,
        goalStatus: currentGoal?.status || 'Not Started',
        reviewStatus: currentReview?.finalStatus || 'Not Started'
      };
    });
  }, [employees, goals, reviews, currentUser, currentRole]);

  // Apply filters
  const filteredEmployees = useMemo(() => {
    return mappedEmployees.filter(emp => {
      const matchesDept = filterDept === 'all' || emp.dept === filterDept;
      const matchesDesignation = filterDesignation === 'all' || emp.designation === filterDesignation;
      const matchesSearch = searchTerm === '' || 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employeeCode.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesStatus = true;
      if (filterStatus !== 'all') {
        if (filterStatus === 'goal-pending') matchesStatus = emp.goalStatus === 'Submitted';
        if (filterStatus === 'goal-approved') matchesStatus = emp.goalStatus === 'Approved';
        if (filterStatus === 'review-pending') matchesStatus = emp.reviewStatus === 'In Progress';
        if (filterStatus === 'review-completed') matchesStatus = emp.reviewStatus === 'Completed';
      }
      
      return matchesDept && matchesDesignation && matchesSearch && matchesStatus;
    });
  }, [mappedEmployees, filterDept, filterDesignation, filterStatus, searchTerm]);

  // Get unique departments and designations
  const departments = [...new Set(mappedEmployees.map(e => e.dept))];
  const designations = [...new Set(mappedEmployees.map(e => e.designation))];

  // Calculate scoreboard stats
  const scoreboard = useMemo(() => {
    return {
      goalPending: mappedEmployees.filter(e => e.goalStatus === 'Submitted').length,
      goalApproved: mappedEmployees.filter(e => e.goalStatus === 'Approved').length,
      reviewPending: mappedEmployees.filter(e => e.reviewStatus === 'In Progress').length,
      reviewCompleted: mappedEmployees.filter(e => e.reviewStatus === 'Completed').length,
      total: mappedEmployees.length
    };
  }, [mappedEmployees]);

  // Get pending actions
  const pendingActions = useMemo(() => {
    const actions = [];
    
    const goalsToReview = mappedEmployees.filter(e => e.goalStatus === 'Submitted');
    if (goalsToReview.length > 0) {
      actions.push({
        type: 'goal-approval',
        count: goalsToReview.length,
        message: `${goalsToReview.length} goal(s) pending approval`,
        employees: goalsToReview
      });
    }
    
    const reviewsPending = mappedEmployees.filter(e => e.reviewStatus === 'In Progress');
    if (reviewsPending.length > 0) {
      actions.push({
        type: 'review-pending',
        count: reviewsPending.length,
        message: `${reviewsPending.length} review(s) pending feedback`,
        employees: reviewsPending
      });
    }
    
    return actions;
  }, [mappedEmployees]);

  // Mock past performance data
  const getPastPerformance = (employeeCode) => {
    return [
      { cycle: 'H2-2024', rating: 4, status: 'Completed' },
      { cycle: 'H1-2024', rating: 3.5, status: 'Completed' },
      { cycle: 'H2-2023', rating: 4, status: 'Completed' }
    ];
  };

  const handleApproveGoal = (goalId, employeeCode) => {
    updateGoal(goalId, { status: 'Approved', reviewer1Status: 'Approved', approvedAt: new Date().toISOString() });
    toast({ title: 'Success', description: 'Goal approved successfully' });
  };

  const handleRejectGoal = (goalId, employeeCode) => {
    const reason = prompt('Please provide rejection reason:');
    if (reason) {
      updateGoal(goalId, { 
        status: 'Rejected', 
        reviewer1Status: 'Rejected',
        rejectionReason: reason 
      });
      toast({ title: 'Success', description: 'Goal rejected with feedback' });
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reviewer Dashboard</h2>
          <p className="text-sm text-gray-600">{currentRole} - {currentUser?.name}</p>
        </div>
      </div>

      {/* Scoreboard */}
      <div className="grid grid-cols-5 gap-3">
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total Employees</p>
                <p className="text-2xl font-bold text-blue-600">{scoreboard.total}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600 opacity-30" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Goals Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{scoreboard.goalPending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600 opacity-30" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Goals Approved</p>
                <p className="text-2xl font-bold text-green-600">{scoreboard.goalApproved}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600 opacity-30" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Assessments Pending</p>
                <p className="text-2xl font-bold text-orange-600">{scoreboard.reviewPending}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-600 opacity-30" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Assessments Done</p>
                <p className="text-2xl font-bold text-purple-600">{scoreboard.reviewCompleted}</p>
              </div>
              <Award className="h-8 w-8 text-purple-600 opacity-30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Actions */}
      {pendingActions.length > 0 && (
        <Card className="border-orange-300 bg-orange-50">
          <CardHeader className="py-3">
            <CardTitle className="text-sm font-semibold text-orange-800">
              <AlertCircle className="inline h-4 w-4 mr-1" />
              Pending Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            {pendingActions.map((action, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                <span className="text-sm text-orange-900">{action.message}</span>
                <Button size="sm" variant="outline" onClick={() => {
                  // Auto-apply filter
                  if (action.type === 'goal-approval') setFilterStatus('goal-pending');
                  if (action.type === 'review-pending') setFilterStatus('review-pending');
                }}>
                  View <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="py-3">
          <div className="flex gap-3 items-center">
            <Filter className="h-4 w-4 text-gray-600" />
            <Input
              placeholder="Search by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-xs h-9"
            />
            <Select value={filterDept} onValueChange={setFilterDept}>
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterDesignation} onValueChange={setFilterDesignation}>
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Designation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Designations</SelectItem>
                {designations.map(des => (
                  <SelectItem key={des} value={des}>{des}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="goal-pending">Goal Pending</SelectItem>
                <SelectItem value="goal-approved">Goal Approved</SelectItem>
                <SelectItem value="review-pending">Assessment Pending</SelectItem>
                <SelectItem value="review-completed">Assessment Completed</SelectItem>
              </SelectContent>
            </Select>
            {(filterDept !== 'all' || filterStatus !== 'all' || filterDesignation !== 'all' || searchTerm) && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setFilterDept('all');
                  setFilterStatus('all');
                  setFilterDesignation('all');
                  setSearchTerm('');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Employee List */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg">
            Mapped Employees ({filteredEmployees.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-y">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">Employee</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">Department</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">Designation</th>
                  <th className="px-3 py-2 text-center font-semibold text-gray-700">Goal Status</th>
                  <th className="px-3 py-2 text-center font-semibold text-gray-700">Assessment Status</th>
                  <th className="px-3 py-2 text-center font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredEmployees.map(emp => (
                  <tr key={emp.employeeCode} className="hover:bg-gray-50">
                    <td className="px-3 py-2">
                      <p className="font-medium text-gray-900">{emp.name}</p>
                      <p className="text-xs text-gray-600">{emp.employeeCode}</p>
                    </td>
                    <td className="px-3 py-2">{emp.dept}</td>
                    <td className="px-3 py-2">{emp.designation}</td>
                    <td className="px-3 py-2 text-center">
                      <StatusBadge status={emp.goalStatus} />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <StatusBadge status={emp.reviewStatus} />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setSelectedEmployee(emp)}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredEmployees.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No employees found matching the filters
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employee Detail Dialog */}
      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedEmployee?.name} ({selectedEmployee?.employeeCode})
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="goals" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="goals">Goals Review</TabsTrigger>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
              <TabsTrigger value="profile">Profile & History</TabsTrigger>
            </TabsList>

            {/* Goals Review Tab */}
            <TabsContent value="goals" className="space-y-4">
              {selectedEmployee?.currentGoal ? (
                <>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold">Goal Status</h3>
                      <StatusBadge status={selectedEmployee.currentGoal.status} />
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600">Total KRAs</p>
                        <p className="font-bold">{selectedEmployee.currentGoal.kras?.length || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Total Weightage</p>
                        <p className="font-bold">
                          {selectedEmployee.currentGoal.kras?.reduce((sum, k) => sum + (k.weightage || 0), 0) || 0}%
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Submitted</p>
                        <p className="text-xs">{selectedEmployee.currentGoal.submittedAt ? new Date(selectedEmployee.currentGoal.submittedAt).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  {/* KRA Details */}
                  {selectedEmployee.currentGoal.kras?.map((kra, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-semibold">{idx + 1}. {kra.kra}</p>
                        <span className="font-bold text-blue-600">{kra.weightage}%</span>
                      </div>
                      {kra.description && (
                        <p className="text-xs text-gray-600 mb-2">{kra.description}</p>
                      )}
                      <div className="ml-4 space-y-1">
                        {kra.kpis?.map((kpi, kpiIdx) => (
                          <div key={kpiIdx} className="text-sm border-l-2 border-blue-300 pl-2">
                            <p className="font-medium">{kpiIdx + 1}. {kpi.kpi} ({kpi.weightage}%)</p>
                            <p className="text-xs text-gray-600">→ {kpi.target}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Action Buttons */}
                  {selectedEmployee.currentGoal.status === 'Submitted' && (
                    <div className="flex gap-2 pt-4 border-t">
                      <Button onClick={() => handleApproveGoal(selectedEmployee.currentGoal.id, selectedEmployee.employeeCode)}>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve Goals
                      </Button>
                      <Button variant="destructive" onClick={() => handleRejectGoal(selectedEmployee.currentGoal.id, selectedEmployee.employeeCode)}>
                        Reject & Request Revision
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  No goals submitted yet
                </div>
              )}
            </TabsContent>

            {/* Comparison Tab */}
            <TabsContent value="comparison" className="space-y-4">
              {selectedEmployee?.currentReview ? (
                <>
                  {/* Rating Comparison */}
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">Rating Comparison</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="border rounded p-3 bg-blue-50">
                        <p className="text-xs text-gray-600 mb-1">Self Rating</p>
                        <p className="text-3xl font-bold text-blue-600">
                          {selectedEmployee.currentReview.selfRating || '-'}/5
                        </p>
                      </div>
                      <div className="border rounded p-3 bg-green-50">
                        <p className="text-xs text-gray-600 mb-1">Reviewer Rating</p>
                        <p className="text-3xl font-bold text-green-600">
                          {selectedEmployee.currentReview.reviewer1?.rating || '-'}/5
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Comments Comparison */}
                  <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-3">Comments Comparison</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Employee Comments
                        </p>
                        <div className="bg-blue-50 rounded p-3 text-sm">
                          {selectedEmployee.currentReview.selfRemarks || 'No comments provided'}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Reviewer Comments
                        </p>
                        <div className="bg-green-50 rounded p-3 text-sm">
                          {selectedEmployee.currentReview.reviewer1?.remarks || 'No feedback provided yet'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* KPI Performance */}
                  {selectedEmployee.currentGoal?.kras && (
                    <div className="border rounded-lg p-4">
                      <h3 className="font-semibold mb-3">KRA Weightage Impact</h3>
                      {selectedEmployee.currentGoal.kras.map((kra, idx) => (
                        <div key={idx} className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>{kra.kra}</span>
                            <span className="font-bold">{kra.weightage}%</span>
                          </div>
                          <Progress value={kra.weightage} className="h-2" />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  No review data available yet
                </div>
              )}
            </TabsContent>

            {/* Profile & History Tab */}
            <TabsContent value="profile" className="space-y-4">
              {/* Employee Snapshot */}
              <div className="border rounded-lg p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
                <h3 className="font-semibold mb-3">Employee Profile</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Department</p>
                    <p className="font-semibold">{selectedEmployee?.dept}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Sub-Department</p>
                    <p className="font-semibold">{selectedEmployee?.subDept}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Designation</p>
                    <p className="font-semibold">{selectedEmployee?.designation}</p>
                  </div>
                </div>
              </div>

              {/* Past Performance */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Past Performance Trend
                </h3>
                <div className="space-y-3">
                  {getPastPerformance(selectedEmployee?.employeeCode).map((perf, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div className="flex-1">
                        <p className="font-medium">{perf.cycle}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Award 
                                key={star}
                                className={`h-4 w-4 ${star <= perf.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-bold">{perf.rating}/5</span>
                        </div>
                      </div>
                      <StatusBadge status={perf.status} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Tenure & History */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Tenure & Designation History</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Current Role</span>
                    <span className="font-semibold">{selectedEmployee?.designation}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Reporting Manager</span>
                    <span className="font-semibold">{selectedEmployee?.reportingManager}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">Functional Head</span>
                    <span className="font-semibold">{selectedEmployee?.functionalHead}</span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReviewerDashboard;
