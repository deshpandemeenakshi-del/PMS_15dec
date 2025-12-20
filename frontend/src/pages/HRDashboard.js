import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../components/ui/tabs';
import {
  AlertCircle,
  Bell,
  Users,
  Calendar,
  Filter,
  Send,
  UserCheck,
  Clock,
  Download,
  Settings
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const HRDashboard = () => {
  const {
    currentRole,
    cycles,
    employees,
    reviewStatuses,
    reminderHistory,
    reassignmentLog,
    extensionLog,
    overdueConfig,
    sendReminder,
    reassignReviewer,
    extendDeadline,
    updateOverdueConfig,
    checkPermission
  } = useApp();

  // Filters
  const [selectedCycle, setSelectedCycle] = useState(cycles.current);
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedOverdue, setSelectedOverdue] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Modal Data
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [reminderMessage, setReminderMessage] = useState('');
  const [reassignData, setReassignData] = useState({
    employeeCode: '',
    employeeName: '',
    oldReviewer: '',
    oldReviewerName: '',
    newReviewer: '',
    reason: ''
  });
  const [extensionData, setExtensionData] = useState({
    scope: 'Individual',
    target: '',
    targetName: '',
    newDate: '',
    reason: ''
  });
  const [configData, setConfigData] = useState({
    thresholdDays: overdueConfig.thresholdDays,
    cooldownHours: overdueConfig.reminderCooldownHours
  });

  // Check permission
  const hasAccess = checkPermission(currentRole, 'HR Dashboard', 'view') || 
                    currentRole === 'HR' || 
                    currentRole === 'Super HR' ||
                    currentRole === 'Super Admin';

  if (!hasAccess) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access HR Dashboard.</p>
      </div>
    );
  }

  // Get unique departments
  const departments = ['All', ...new Set(employees.map(e => e.department))];

  // Filter review statuses
  const filteredStatuses = useMemo(() => {
    return reviewStatuses.filter(rs => {
      // Cycle filter
      if (rs.cycleId !== selectedCycle) return false;

      // Department filter
      if (selectedDepartment !== 'All' && rs.department !== selectedDepartment) return false;

      // Role filter
      if (selectedRole !== 'All' && rs.reviewerRole !== selectedRole) return false;

      // Status filter
      if (selectedStatus !== 'All' && rs.status !== selectedStatus) return false;

      // Overdue filter
      if (selectedOverdue === 'Yes' && !rs.isOverdue) return false;
      if (selectedOverdue === 'No' && rs.isOverdue) return false;

      // Search filter
      if (searchTerm && !rs.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !rs.employeeCode.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [reviewStatuses, selectedCycle, selectedDepartment, selectedRole, selectedStatus, selectedOverdue, searchTerm]);

  const handleSendReminder = (isBulk = false) => {
    if (!reminderMessage.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a reminder message',
        variant: 'destructive'
      });
      return;
    }

    const recipients = isBulk ? selectedEmployees : selectedEmployees.slice(0, 1);
    if (recipients.length === 0) {
      toast({
        title: 'No Recipients',
        description: 'Please select at least one employee',
        variant: 'destructive'
      });
      return;
    }

    sendReminder(recipients, reminderMessage, selectedCycle);
    
    toast({
      title: 'Success',
      description: `Reminder sent to ${recipients.length} employee(s)`
    });

    setReminderMessage('');
    setSelectedEmployees([]);
    setIsReminderModalOpen(false);
  };

  const handleReassign = () => {
    if (!reassignData.newReviewer || !reassignData.reason.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please select new reviewer and provide reason',
        variant: 'destructive'
      });
      return;
    }

    const newReviewerEmp = employees.find(e => e.employeeCode === reassignData.newReviewer);
    
    reassignReviewer(
      reassignData.employeeCode,
      reassignData.employeeName,
      reassignData.oldReviewer,
      reassignData.oldReviewerName,
      reassignData.newReviewer,
      newReviewerEmp?.name || 'Unknown',
      reassignData.reason,
      selectedCycle
    );

    toast({
      title: 'Success',
      description: 'Reviewer reassigned successfully'
    });

    setReassignData({ employeeCode: '', employeeName: '', oldReviewer: '', oldReviewerName: '', newReviewer: '', reason: '' });
    setIsReassignModalOpen(false);
  };

  const handleExtendDeadline = () => {
    if (!extensionData.newDate || !extensionData.reason.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please select new date and provide reason',
        variant: 'destructive'
      });
      return;
    }

    const currentStatus = filteredStatuses.find(rs => 
      (extensionData.scope === 'Individual' && rs.employeeCode === extensionData.target) ||
      (extensionData.scope === 'Department' && rs.department === extensionData.target) ||
      extensionData.scope === 'Cycle'
    );

    extendDeadline(
      extensionData.scope,
      extensionData.target,
      extensionData.targetName,
      currentStatus?.deadline || new Date().toISOString(),
      extensionData.newDate,
      extensionData.reason,
      selectedCycle
    );

    toast({
      title: 'Success',
      description: 'Deadline extended successfully'
    });

    setExtensionData({ scope: 'Individual', target: '', targetName: '', newDate: '', reason: '' });
    setIsExtensionModalOpen(false);
  };

  const handleUpdateConfig = () => {
    updateOverdueConfig(configData.thresholdDays, configData.cooldownHours);
    toast({
      title: 'Success',
      description: 'Overdue configuration updated'
    });
    setIsConfigModalOpen(false);
  };

  const openReminderModal = (employee = null) => {
    if (employee) {
      setSelectedEmployees([{ employeeCode: employee.employeeCode, name: employee.employeeName, role: 'Employee' }]);
    } else {
      // Bulk: pre-select filtered employees
      const bulkSelection = filteredStatuses.map(rs => ({
        employeeCode: rs.employeeCode,
        name: rs.employeeName,
        role: 'Employee'
      }));
      setSelectedEmployees(bulkSelection);
    }
    setIsReminderModalOpen(true);
  };

  const openReassignModal = (review) => {
    setReassignData({
      employeeCode: review.employeeCode,
      employeeName: review.employeeName,
      oldReviewer: review.reviewerId,
      oldReviewerName: review.reviewerName,
      newReviewer: '',
      reason: ''
    });
    setIsReassignModalOpen(true);
  };

  const openExtensionModal = (review, scope = 'Individual') => {
    setExtensionData({
      scope,
      target: scope === 'Individual' ? review.employeeCode : scope === 'Department' ? review.department : selectedCycle,
      targetName: scope === 'Individual' ? review.employeeName : scope === 'Department' ? review.department : 'Entire Cycle',
      newDate: '',
      reason: ''
    });
    setIsExtensionModalOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportToCSV = () => {
    const headers = ['Employee Code', 'Employee Name', 'Department', 'Status', 'Reviewer', 'Deadline', 'Days Pending', 'Overdue'];
    const rows = filteredStatuses.map(rs => [
      rs.employeeCode,
      rs.employeeName,
      rs.department,
      rs.status,
      rs.reviewerName,
      formatDate(rs.deadline),
      rs.daysPending,
      rs.isOverdue ? 'Yes' : 'No'
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `review-status-${selectedCycle}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: 'Export Complete',
      description: 'Review status exported to CSV'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">HR Review Status Dashboard</h1>
          <p className="text-gray-600 mt-1">Monitor and manage review process in real-time</p>
        </div>
        <Button variant="outline" onClick={() => setIsConfigModalOpen(true)}>
          <Settings className="h-4 w-4 mr-2" />
          Overdue Config
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold">{filteredStatuses.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {filteredStatuses.filter(rs => rs.status.includes('Pending')).length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overdue</p>
                <p className="text-2xl font-bold text-red-600">
                  {filteredStatuses.filter(rs => rs.isOverdue).length}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Not Started</p>
                <p className="text-2xl font-bold text-gray-600">
                  {filteredStatuses.filter(rs => rs.status === 'Not Started').length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              <CardTitle>Filters</CardTitle>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => openReminderModal()}>
                <Bell className="h-4 w-4 mr-2" />
                Bulk Reminder
              </Button>
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <Label>Cycle</Label>
              <Select value={selectedCycle} onValueChange={setSelectedCycle}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cycles.cycles.map(cycle => (
                    <SelectItem key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Reviewer Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Reporting Manager">Reporting Manager</SelectItem>
                  <SelectItem value="Reviewer1">Reviewer1</SelectItem>
                  <SelectItem value="HOD">HOD</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                  <SelectItem value="Self-Review Pending">Self-Review Pending</SelectItem>
                  <SelectItem value="Reporting Manager Pending">Reporting Manager Pending</SelectItem>
                  <SelectItem value="HOD Pending">HOD Pending</SelectItem>
                  <SelectItem value="HR Admin Pending">HR Admin Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Overdue</Label>
              <Select value={selectedOverdue} onValueChange={setSelectedOverdue}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Yes">Yes</SelectItem>
                  <SelectItem value="No">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Search</Label>
              <Input
                placeholder="Employee name/code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review Status Table */}
      <Tabs defaultValue="reviews">
        <TabsList>
          <TabsTrigger value="reviews">Review Status</TabsTrigger>
          <TabsTrigger value="reminders">Reminder History</TabsTrigger>
          <TabsTrigger value="reassignments">Reassignments</TabsTrigger>
          <TabsTrigger value="extensions">Extensions</TabsTrigger>
        </TabsList>

        {/* Review Status Tab */}
        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Review Status ({filteredStatuses.length})</CardTitle>
              <CardDescription>Real-time review progress tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Reviewer</TableHead>
                      <TableHead>Deadline</TableHead>
                      <TableHead>Last Action</TableHead>
                      <TableHead className="text-right">Days Pending</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStatuses.map(rs => (
                      <TableRow key={rs.id} className={rs.isOverdue ? 'bg-red-50' : ''}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rs.employeeName}</p>
                            <p className="text-sm text-gray-600">{rs.employeeCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>{rs.department}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            rs.status === 'Not Started' ? 'bg-gray-100 text-gray-800' :
                            rs.status.includes('Pending') ? 'bg-orange-100 text-orange-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {rs.status}
                          </span>
                          {rs.isOverdue && (
                            <span className="ml-2 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                              Overdue
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm">{rs.reviewerName}</p>
                            <p className="text-xs text-gray-600">{rs.reviewerRole}</p>
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(rs.deadline)}</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {formatDate(rs.lastActionDate)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {rs.daysPending} days
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReminderModal(rs)}
                              title="Send Reminder"
                            >
                              <Bell className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReassignModal(rs)}
                              title="Reassign Reviewer"
                            >
                              <UserCheck className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openExtensionModal(rs)}
                              title="Extend Deadline"
                            >
                              <Clock className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reminder History Tab */}
        <TabsContent value="reminders">
          <Card>
            <CardHeader>
              <CardTitle>Reminder History</CardTitle>
              <CardDescription>All reminders sent for the selected cycle</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sent To</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Sent By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Message</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reminderHistory
                    .filter(rh => rh.cycleId === selectedCycle)
                    .map(rh => (
                      <TableRow key={rh.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rh.recipientName}</p>
                            <p className="text-sm text-gray-600">{rh.sentTo}</p>
                          </div>
                        </TableCell>
                        <TableCell>{rh.role}</TableCell>
                        <TableCell>{rh.sentBy}</TableCell>
                        <TableCell>{formatDateTime(rh.date)}</TableCell>
                        <TableCell>
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                            {rh.mode}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{rh.message}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reassignment Log Tab */}
        <TabsContent value="reassignments">
          <Card>
            <CardHeader>
              <CardTitle>Reviewer Reassignment Log</CardTitle>
              <CardDescription>History of all reviewer changes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Old Reviewer</TableHead>
                    <TableHead>New Reviewer</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Changed By</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reassignmentLog
                    .filter(ra => ra.cycleId === selectedCycle)
                    .map(ra => (
                      <TableRow key={ra.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{ra.employeeName}</p>
                            <p className="text-sm text-gray-600">{ra.employeeCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>{ra.oldReviewerName}</TableCell>
                        <TableCell className="font-medium text-green-700">{ra.newReviewerName}</TableCell>
                        <TableCell className="text-sm text-gray-600">{ra.reason}</TableCell>
                        <TableCell>{ra.changedBy}</TableCell>
                        <TableCell>{formatDateTime(ra.date)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Extension Log Tab */}
        <TabsContent value="extensions">
          <Card>
            <CardHeader>
              <CardTitle>Deadline Extension Log</CardTitle>
              <CardDescription>History of all deadline changes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scope</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Old Date</TableHead>
                    <TableHead>New Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Changed By</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {extensionLog
                    .filter(ext => ext.cycleId === selectedCycle)
                    .map(ext => (
                      <TableRow key={ext.id}>
                        <TableCell>
                          <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                            {ext.scope}
                          </span>
                        </TableCell>
                        <TableCell>{ext.targetName}</TableCell>
                        <TableCell>{formatDate(ext.oldDate)}</TableCell>
                        <TableCell className="font-medium text-green-700">{formatDate(ext.newDate)}</TableCell>
                        <TableCell className="text-sm text-gray-600">{ext.reason}</TableCell>
                        <TableCell>{ext.changedBy}</TableCell>
                        <TableCell>{formatDateTime(ext.date)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reminder Modal */}
      <Dialog open={isReminderModalOpen} onOpenChange={setIsReminderModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Send Reminder</DialogTitle>
            <DialogDescription>
              {selectedEmployees.length === 1 
                ? `Send reminder to ${selectedEmployees[0]?.name}`
                : `Send reminder to ${selectedEmployees.length} employees`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="message">Message *</Label>
              <Textarea
                id="message"
                placeholder="Please complete your review for H1 2025..."
                rows={4}
                value={reminderMessage}
                onChange={(e) => setReminderMessage(e.target.value)}
              />
            </div>
            <p className="text-xs text-gray-500">
              Recipients: {selectedEmployees.map(e => e.name).join(', ')}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReminderModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => handleSendReminder(selectedEmployees.length > 1)}>
              <Send className="h-4 w-4 mr-2" />
              Send Reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Modal */}
      <Dialog open={isReassignModalOpen} onOpenChange={setIsReassignModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reassign Reviewer</DialogTitle>
            <DialogDescription>
              Change reviewer for {reassignData.employeeName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Reviewer</Label>
              <Input value={reassignData.oldReviewerName} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newReviewer">New Reviewer *</Label>
              <Select
                value={reassignData.newReviewer}
                onValueChange={(value) => setReassignData({ ...reassignData, newReviewer: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select new reviewer" />
                </SelectTrigger>
                <SelectContent>
                  {employees.filter(e => e.employeeCode !== reassignData.employeeCode).map(emp => (
                    <SelectItem key={emp.employeeCode} value={emp.employeeCode}>
                      {emp.name} ({emp.employeeCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reassignReason">Reason *</Label>
              <Textarea
                id="reassignReason"
                placeholder="e.g., Manager exit, role change..."
                rows={3}
                value={reassignData.reason}
                onChange={(e) => setReassignData({ ...reassignData, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReassignModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReassign}>Reassign</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Extension Modal */}
      <Dialog open={isExtensionModalOpen} onOpenChange={setIsExtensionModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Extend Deadline</DialogTitle>
            <DialogDescription>
              Extend deadline for {extensionData.targetName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="extensionScope">Scope</Label>
              <Select
                value={extensionData.scope}
                onValueChange={(value) => setExtensionData({ ...extensionData, scope: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Individual">Individual</SelectItem>
                  <SelectItem value="Department">Department</SelectItem>
                  <SelectItem value="Cycle">Entire Cycle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="newDate">New Deadline *</Label>
              <Input
                id="newDate"
                type="date"
                value={extensionData.newDate}
                onChange={(e) => setExtensionData({ ...extensionData, newDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="extensionReason">Justification *</Label>
              <Textarea
                id="extensionReason"
                placeholder="Explain why extension is necessary..."
                rows={3}
                value={extensionData.reason}
                onChange={(e) => setExtensionData({ ...extensionData, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExtensionModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExtendDeadline}>Extend Deadline</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Config Modal */}
      <Dialog open={isConfigModalOpen} onOpenChange={setIsConfigModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Overdue Configuration</DialogTitle>
            <DialogDescription>
              Configure overdue thresholds and reminder cooldown
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="thresholdDays">Overdue Threshold (days)</Label>
              <Input
                id="thresholdDays"
                type="number"
                min="1"
                value={configData.thresholdDays}
                onChange={(e) => setConfigData({ ...configData, thresholdDays: parseInt(e.target.value) })}
              />
              <p className="text-xs text-gray-500">
                Reviews overdue by this many days will be flagged
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cooldownHours">Reminder Cooldown (hours)</Label>
              <Input
                id="cooldownHours"
                type="number"
                min="1"
                value={configData.cooldownHours}
                onChange={(e) => setConfigData({ ...configData, cooldownHours: parseInt(e.target.value) })}
              />
              <p className="text-xs text-gray-500">
                Prevent duplicate reminders within this time window
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfigModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateConfig}>Save Configuration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HRDashboard;
