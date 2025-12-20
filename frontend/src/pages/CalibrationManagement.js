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
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const CalibrationManagement = () => {
  const {
    currentRole,
    cycles,
    calibrationData,
    calibrationChangeLog,
    updateCalibrationRating,
    confirmCalibration,
    resetCalibration,
    getCalibrationStats,
    checkPermission
  } = useApp();

  const [selectedCycle, setSelectedCycle] = useState(cycles.current);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [newRating, setNewRating] = useState('');
  const [justification, setJustification] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

  // Access Control - Only HR Admin and Super Admin
  const hasAccess = currentRole === 'HR' || 
                    currentRole === 'Super HR' || 
                    currentRole === 'Super Admin' ||
                    checkPermission(currentRole, 'Calibration', 'view');

  if (!hasAccess) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access Calibration Management.</p>
        <p className="text-sm text-gray-500 mt-2">This module is restricted to HR Admin and Super Admin only.</p>
      </div>
    );
  }

  // Get unique departments from calibration data
  const departments = useMemo(() => {
    const depts = [...new Set(calibrationData
      .filter(cal => cal.cycleId === selectedCycle)
      .map(cal => cal.department))];
    return depts;
  }, [calibrationData, selectedCycle]);

  // Auto-select first department if none selected
  if (departments.length > 0 && !selectedDepartment) {
    setSelectedDepartment(departments[0]);
  }

  // Filter calibration data for selected cycle and department
  const filteredData = useMemo(() => {
    return calibrationData.filter(cal => 
      cal.cycleId === selectedCycle && 
      cal.department === selectedDepartment
    );
  }, [calibrationData, selectedCycle, selectedDepartment]);

  // Calculate stats
  const stats = useMemo(() => {
    if (!selectedDepartment) return null;
    return getCalibrationStats(selectedCycle, selectedDepartment);
  }, [selectedCycle, selectedDepartment, calibrationData]);

  // Check if any calibration is confirmed
  const hasConfirmedCalibrations = filteredData.some(cal => cal.status === 'Confirmed');

  const openEditModal = (employee) => {
    if (employee.status === 'Confirmed') {
      toast({
        title: 'Cannot Edit',
        description: 'This calibration has been confirmed and is locked.',
        variant: 'destructive'
      });
      return;
    }

    setEditingEmployee(employee);
    setNewRating(employee.finalProposedRating);
    setJustification(employee.calibrationNotes || '');
    setIsEditModalOpen(true);
  };

  const handleSaveRating = () => {
    if (!newRating) {
      toast({
        title: 'Validation Error',
        description: 'Please select a rating',
        variant: 'destructive'
      });
      return;
    }

    if (!justification.trim()) {
      toast({
        title: 'Justification Required',
        description: 'Please provide a reason for this rating change',
        variant: 'destructive'
      });
      return;
    }

    updateCalibrationRating(
      editingEmployee.employeeCode,
      selectedCycle,
      newRating,
      justification
    );

    toast({
      title: 'Rating Updated',
      description: 'Changes saved as draft. Click "Confirm Calibration" to finalize.'
    });

    setIsEditModalOpen(false);
    setEditingEmployee(null);
    setNewRating('');
    setJustification('');
  };

  const handleConfirmCalibration = () => {
    const inProgressCount = filteredData.filter(cal => cal.status === 'In Progress').length;
    
    if (inProgressCount === 0) {
      toast({
        title: 'No Changes',
        description: 'No ratings have been modified. Nothing to confirm.',
        variant: 'destructive'
      });
      return;
    }

    setIsConfirmDialogOpen(true);
  };

  const handleConfirmDialogSubmit = () => {
    confirmCalibration(selectedCycle, selectedDepartment);
    
    toast({
      title: 'Calibration Confirmed',
      description: `Calibration for ${selectedDepartment} has been finalized and locked.`
    });

    setIsConfirmDialogOpen(false);
  };

  const getRatingVariance = (selfRating, managerRating, finalRating) => {
    const ratings = { 'R1': 1, 'R2': 2, 'R3': 3, 'R4': 4, 'R5': 5 };
    const selfNum = ratings[selfRating];
    const managerNum = ratings[managerRating];
    const finalNum = ratings[finalRating];

    const variance = Math.abs(selfNum - managerNum);
    const finalVariance = Math.abs(finalNum - managerNum);

    if (variance === 0) return { type: 'match', color: 'text-green-600' };
    if (variance === 1) return { type: 'minor', color: 'text-yellow-600' };
    return { type: 'major', color: 'text-red-600' };
  };

  const getRatingColor = (rating) => {
    const colors = {
      'R1': 'bg-green-100 text-green-800',     // Best - Outstanding
      'R2': 'bg-blue-100 text-blue-800',       // Exceeds Expectations
      'R3': 'bg-yellow-100 text-yellow-800',   // Meets Expectations
      'R4': 'bg-orange-100 text-orange-800',   // Meets Some Expectations
      'R5': 'bg-red-100 text-red-800'          // Worst - Needs Improvement
    };
    return colors[rating] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadge = (status) => {
    const badges = {
      'Not Started': { color: 'bg-gray-100 text-gray-800', icon: Clock },
      'In Progress': { color: 'bg-orange-100 text-orange-800', icon: TrendingUp },
      'Confirmed': { color: 'bg-green-100 text-green-800', icon: CheckCircle }
    };
    const badge = badges[status] || badges['Not Started'];
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {status}
      </span>
    );
  };

  // Heatmap data
  const heatmapData = useMemo(() => {
    if (!stats) return [];
    return [
      { rating: 'R1', count: stats.ratingCounts['R1'] || 0, percentage: ((stats.ratingCounts['R1'] || 0) / stats.total * 100).toFixed(1) },
      { rating: 'R2', count: stats.ratingCounts['R2'] || 0, percentage: ((stats.ratingCounts['R2'] || 0) / stats.total * 100).toFixed(1) },
      { rating: 'R3', count: stats.ratingCounts['R3'] || 0, percentage: ((stats.ratingCounts['R3'] || 0) / stats.total * 100).toFixed(1) },
      { rating: 'R4', count: stats.ratingCounts['R4'] || 0, percentage: ((stats.ratingCounts['R4'] || 0) / stats.total * 100).toFixed(1) },
      { rating: 'R5', count: stats.ratingCounts['R5'] || 0, percentage: ((stats.ratingCounts['R5'] || 0) / stats.total * 100).toFixed(1) }
    ];
  }, [stats]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Calibration Management</h1>
        <p className="text-gray-600 mt-1">HR-led calibration of performance ratings</p>
      </div>

      {/* Cycle & Department Selection */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Select Cycle</Label>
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
              <Label>Select Department</Label>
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
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Employees</p>
                <p className="text-3xl font-bold">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Not Started</p>
                <p className="text-3xl font-bold text-gray-600">{stats.notStarted}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-3xl font-bold text-orange-600">{stats.inProgress}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Confirmed</p>
                <p className="text-3xl font-bold text-green-600">{stats.confirmed}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Rating Distribution Heatmap */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Rating Distribution Heatmap</CardTitle>
            <CardDescription>
              Visual representation of final proposed ratings (updates dynamically)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {heatmapData.map(item => (
                <div key={item.rating} className="flex items-center gap-4">
                  <div className="w-16 font-medium">{item.rating}</div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-8 relative">
                      <div
                        className={`h-8 rounded-full flex items-center justify-end px-3 text-sm font-medium transition-all ${
                          item.rating === 'R1' ? 'bg-green-500 text-white' :      // Best
                          item.rating === 'R2' ? 'bg-blue-500 text-white' :       // Exceeds
                          item.rating === 'R3' ? 'bg-yellow-500 text-gray-900' :  // Meets
                          item.rating === 'R4' ? 'bg-orange-500 text-white' :     // Some
                          'bg-red-500 text-white'                                  // Needs Improvement
                        }`}
                        style={{ width: `${Math.max(item.percentage, 5)}%` }}
                      >
                        {item.count > 0 && `${item.count} (${item.percentage}%)`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-900">
              <AlertCircle className="h-4 w-4 inline mr-2" />
              This heatmap is a decision support tool only. It does not auto-adjust ratings.
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calibration Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Department-wise Calibration View</CardTitle>
              <CardDescription>
                Side-by-side rating comparison with editable final ratings
              </CardDescription>
            </div>
            <Button 
              onClick={handleConfirmCalibration}
              disabled={hasConfirmedCalibrations || filteredData.filter(d => d.status === 'In Progress').length === 0}
            >
              {hasConfirmedCalibrations ? (
                <>
                  <Lock className="h-4 w-4 mr-2" />
                  Calibration Locked
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirm Calibration
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {filteredData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p>No calibration data available for this department</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-center">Self Rating</TableHead>
                    <TableHead className="text-center">Manager Rating</TableHead>
                    <TableHead className="text-center">Final Proposed Rating</TableHead>
                    <TableHead className="text-center">Variance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map(employee => {
                    const variance = getRatingVariance(employee.selfRating, employee.managerRating, employee.finalProposedRating);
                    return (
                      <TableRow key={employee.id} className={employee.status === 'Confirmed' ? 'bg-green-50' : ''}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{employee.employeeName}</p>
                            <p className="text-sm text-gray-600">{employee.employeeCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>{employee.department}</TableCell>
                        <TableCell className="text-center">
                          <span className={`px-3 py-1 rounded font-medium ${getRatingColor(employee.selfRating)}`}>
                            {employee.selfRating}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`px-3 py-1 rounded font-medium ${getRatingColor(employee.managerRating)}`}>
                            {employee.managerRating}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`px-3 py-1 rounded font-medium ${getRatingColor(employee.finalProposedRating)}`}>
                            {employee.finalProposedRating}
                          </span>
                          {employee.finalProposedRating !== employee.originalFinalRating && (
                            <span className="ml-2 text-xs text-orange-600">
                              (Modified)
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`font-medium ${variance.color}`}>
                            {employee.selfRating === employee.managerRating ? '✓ Match' : '△ Variance'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(employee.status)}
                        </TableCell>
                        <TableCell>
                          {employee.status !== 'Confirmed' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(employee)}
                            >
                              Edit Rating
                            </Button>
                          ) : (
                            <span className="text-xs text-gray-500">
                              <Lock className="h-3 w-3 inline mr-1" />
                              Locked
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-orange-900">
                <p className="font-medium mb-1">Data Protection:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Original self and manager ratings are never overwritten</li>
                  <li>All ratings remain viewable for comparison</li>
                  <li>Calibration affects final proposed rating only</li>
                  <li>Changes are saved as draft until explicitly confirmed</li>
                  <li>Once confirmed, ratings are locked and pushed to final review</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Log */}
      <Card>
        <CardHeader>
          <CardTitle>Calibration Change Log</CardTitle>
          <CardDescription>Complete audit trail of all calibration changes</CardDescription>
        </CardHeader>
        <CardContent>
          {calibrationChangeLog.filter(log => log.cycleId === selectedCycle && log.department === selectedDepartment).length === 0 ? (
            <p className="text-center text-gray-500 py-4">No changes recorded yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Field Changed</TableHead>
                  <TableHead>Old Value</TableHead>
                  <TableHead>New Value</TableHead>
                  <TableHead>Justification</TableHead>
                  <TableHead>Changed By</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {calibrationChangeLog
                  .filter(log => log.cycleId === selectedCycle && log.department === selectedDepartment)
                  .map(log => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{log.employeeName}</p>
                          <p className="text-sm text-gray-600">{log.employeeCode}</p>
                        </div>
                      </TableCell>
                      <TableCell>{log.fieldChanged}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${getRatingColor(log.oldValue)}`}>
                          {log.oldValue}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${getRatingColor(log.newValue)}`}>
                          {log.newValue}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600 max-w-xs truncate">
                        {log.justification}
                      </TableCell>
                      <TableCell className="text-sm">{log.changedBy}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {new Date(log.changedAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          log.isDraft ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {log.isDraft ? 'Draft' : 'Confirmed'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Rating Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Final Proposed Rating</DialogTitle>
            <DialogDescription>
              Employee: {editingEmployee?.employeeName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded">
              <div>
                <p className="text-sm text-gray-600">Self Rating</p>
                <span className={`inline-block px-3 py-1 rounded font-medium mt-1 ${getRatingColor(editingEmployee?.selfRating)}`}>
                  {editingEmployee?.selfRating}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Manager Rating</p>
                <span className={`inline-block px-3 py-1 rounded font-medium mt-1 ${getRatingColor(editingEmployee?.managerRating)}`}>
                  {editingEmployee?.managerRating}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newRating">New Final Rating *</Label>
              <Select value={newRating} onValueChange={setNewRating}>
                <SelectTrigger>
                  <SelectValue placeholder="Select rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="R1">R1</SelectItem>
                  <SelectItem value="R2">R2</SelectItem>
                  <SelectItem value="R3">R3</SelectItem>
                  <SelectItem value="R4">R4</SelectItem>
                  <SelectItem value="R5">R5</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="justification">Justification *</Label>
              <Textarea
                id="justification"
                placeholder="Explain the reason for this rating..."
                rows={4}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
              />
              <p className="text-xs text-gray-500">
                This will be logged in the audit trail
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveRating}>Save as Draft</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Calibration Dialog */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Calibration</DialogTitle>
            <DialogDescription>
              Are you sure you want to confirm the calibration for {selectedDepartment}?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
              <AlertTriangle className="h-5 w-5 text-yellow-600 inline mr-2" />
              <span className="text-sm text-yellow-900">
                <strong>Warning:</strong> Once confirmed, ratings will be locked and pushed to the final review stage. This action cannot be undone.
              </span>
            </div>
            {stats && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium">Summary:</p>
                <ul className="text-sm space-y-1 text-gray-600">
                  <li>• Total employees: {stats.total}</li>
                  <li>• Changes to confirm: {stats.inProgress}</li>
                  <li>• Already confirmed: {stats.confirmed}</li>
                </ul>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmDialogSubmit}>
              Confirm Calibration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalibrationManagement;
