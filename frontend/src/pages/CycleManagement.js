import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '../components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { Textarea } from '../components/ui/textarea';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Lock, 
  Unlock, 
  Snowflake, 
  Sun, 
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const CycleManagement = () => {
  const { 
    cycles, 
    currentRole,
    addCycle, 
    updateCycle, 
    deleteCycle, 
    freezeCycle, 
    unfreezeCycle,
    lockSubmissions,
    unlockSubmissions,
    toggleReview,
    addLateSubmissionOverride,
    setActiveCycle
  } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    reviewType: 'Half-yearly',
    startDate: '',
    endDate: ''
  });
  const [overrideData, setOverrideData] = useState({
    targetEmployee: '',
    reason: ''
  });

  const allCycles = cycles.cycles || [];

  const handleCreateCycle = () => {
    // Validation
    if (!formData.name || !formData.startDate || !formData.endDate) {
      toast({
        title: 'Validation Error',
        description: 'All fields are mandatory',
        variant: 'destructive'
      });
      return;
    }

    // Check unique name
    const nameExists = allCycles.some(c => c.name.toLowerCase() === formData.name.toLowerCase());
    if (nameExists) {
      toast({
        title: 'Validation Error',
        description: 'Cycle name must be unique',
        variant: 'destructive'
      });
      return;
    }

    // Validate dates
    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      toast({
        title: 'Validation Error',
        description: 'End date must be after start date',
        variant: 'destructive'
      });
      return;
    }

    addCycle({
      ...formData,
      period: `${formatDate(formData.startDate)} - ${formatDate(formData.endDate)}`,
      isActive: allCycles.length === 0 // First cycle is active by default
    });

    toast({
      title: 'Success',
      description: `Cycle "${formData.name}" created successfully`
    });

    setFormData({ name: '', reviewType: 'Half-yearly', startDate: '', endDate: '' });
    setIsCreateModalOpen(false);
  };

  const handleEditCycle = () => {
    // Validation
    if (!formData.name || !formData.startDate || !formData.endDate) {
      toast({
        title: 'Validation Error',
        description: 'All fields are mandatory',
        variant: 'destructive'
      });
      return;
    }

    // Check unique name (excluding current cycle)
    const nameExists = allCycles.some(
      c => c.id !== selectedCycle.id && c.name.toLowerCase() === formData.name.toLowerCase()
    );
    if (nameExists) {
      toast({
        title: 'Validation Error',
        description: 'Cycle name must be unique',
        variant: 'destructive'
      });
      return;
    }

    // Validate dates
    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      toast({
        title: 'Validation Error',
        description: 'End date must be after start date',
        variant: 'destructive'
      });
      return;
    }

    // Check if frozen
    if (selectedCycle.isFrozen) {
      toast({
        title: 'Cannot Edit',
        description: 'This cycle is frozen. Unfreeze it first to make changes.',
        variant: 'destructive'
      });
      return;
    }

    updateCycle(selectedCycle.id, {
      ...formData,
      period: `${formatDate(formData.startDate)} - ${formatDate(formData.endDate)}`
    });

    toast({
      title: 'Success',
      description: `Cycle "${formData.name}" updated successfully`
    });

    setIsEditModalOpen(false);
    setSelectedCycle(null);
  };

  const handleDeleteCycle = (cycle) => {
    if (cycle.isActive) {
      toast({
        title: 'Cannot Delete',
        description: 'Cannot delete the active cycle',
        variant: 'destructive'
      });
      return;
    }

    if (window.confirm(`Are you sure you want to delete cycle "${cycle.name}"?`)) {
      deleteCycle(cycle.id);
      toast({
        title: 'Success',
        description: `Cycle "${cycle.name}" deleted successfully`
      });
    }
  };

  const handleFreezeCycle = (cycle) => {
    if (window.confirm(`Are you sure you want to freeze cycle "${cycle.name}"? All edits will be blocked.`)) {
      freezeCycle(cycle.id);
      toast({
        title: 'Success',
        description: `Cycle "${cycle.name}" has been frozen`
      });
    }
  };

  const handleUnfreezeCycle = (cycle) => {
    unfreezeCycle(cycle.id);
    toast({
      title: 'Success',
      description: `Cycle "${cycle.name}" has been unfrozen`
    });
  };

  const handleLateSubmissionOverride = () => {
    if (!overrideData.targetEmployee || !overrideData.reason.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Employee code and reason are mandatory',
        variant: 'destructive'
      });
      return;
    }

    addLateSubmissionOverride(selectedCycle.id, overrideData.targetEmployee, overrideData.reason);
    
    toast({
      title: 'Success',
      description: 'Late submission override recorded'
    });

    setOverrideData({ targetEmployee: '', reason: '' });
    setIsOverrideModalOpen(false);
    setSelectedCycle(null);
  };

  const openEditModal = (cycle) => {
    if (cycle.isFrozen) {
      toast({
        title: 'Cannot Edit',
        description: 'This cycle is frozen. Unfreeze it first to make changes.',
        variant: 'destructive'
      });
      return;
    }
    setSelectedCycle(cycle);
    setFormData({
      name: cycle.name,
      reviewType: cycle.reviewType || 'Half-yearly',
      startDate: cycle.startDate,
      endDate: cycle.endDate
    });
    setIsEditModalOpen(true);
  };

  const openOverrideModal = (cycle) => {
    setSelectedCycle(cycle);
    setIsOverrideModalOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const handleSetActive = (cycle) => {
    if (window.confirm(`Set "${cycle.name}" as the active cycle?`)) {
      setActiveCycle(cycle.id);
      toast({
        title: 'Success',
        description: `"${cycle.name}" is now the active cycle`
      });
    }
  };

  // Check authorization
  if (currentRole !== 'HR' && currentRole !== 'Super Admin') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">PMS Cycle Management</h1>
          <p className="text-gray-600 mt-1">Create and manage performance review cycles</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create New Cycle
        </Button>
      </div>

      {/* Cycles List */}
      <div className="space-y-4">
        {allCycles.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No cycles created yet</h3>
              <p className="text-gray-600 mb-4">Get started by creating your first PMS cycle</p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Cycle
              </Button>
            </CardContent>
          </Card>
        ) : (
          allCycles.map(cycle => (
            <Card key={cycle.id} className={cycle.isFrozen ? 'border-blue-300 bg-blue-50/30' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-xl">{cycle.name}</CardTitle>
                      {cycle.isActive && (
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                          Active
                        </span>
                      )}
                      {cycle.isFrozen && (
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded flex items-center gap-1">
                          <Snowflake className="h-3 w-3" />
                          Frozen
                        </span>
                      )}
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded">
                        {cycle.reviewType || 'Half-yearly'}
                      </span>
                    </div>
                    <CardDescription className="mt-2">
                      {cycle.period || `${formatDate(cycle.startDate)} - ${formatDate(cycle.endDate)}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {!cycle.isActive && (
                      <Button variant="outline" size="sm" onClick={() => handleSetActive(cycle)}>
                        Set Active
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => openEditModal(cycle)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    {cycle.isFrozen ? (
                      <Button variant="outline" size="sm" onClick={() => handleUnfreezeCycle(cycle)}>
                        <Sun className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => handleFreezeCycle(cycle)}>
                        <Snowflake className="h-4 w-4" />
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleDeleteCycle(cycle)}
                      disabled={cycle.isActive}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Submission Locks */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm text-gray-700">Submission Controls</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-gray-600">Lock Employee Submissions</label>
                        <Switch
                          checked={cycle.submissionLocks?.employees || false}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              lockSubmissions(cycle.id, 'employees');
                            } else {
                              unlockSubmissions(cycle.id, 'employees');
                            }
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-gray-600">Lock Manager Submissions</label>
                        <Switch
                          checked={cycle.submissionLocks?.managers || false}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              lockSubmissions(cycle.id, 'managers');
                            } else {
                              unlockSubmissions(cycle.id, 'managers');
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Review Toggles */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm text-gray-700">Review Settings</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-gray-600">Self Review</label>
                        <Switch
                          checked={cycle.reviewToggles?.selfReview !== false}
                          onCheckedChange={(checked) => toggleReview(cycle.id, 'selfReview', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-gray-600">Manager Review</label>
                        <Switch
                          checked={cycle.reviewToggles?.managerReview !== false}
                          onCheckedChange={(checked) => toggleReview(cycle.id, 'managerReview', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <label className="text-sm text-gray-600">Skip-level Review</label>
                        <Switch
                          checked={cycle.reviewToggles?.skipLevelReview || false}
                          onCheckedChange={(checked) => toggleReview(cycle.id, 'skipLevelReview', checked)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Late Submission Override */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm text-gray-700">Late Submissions</h4>
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={() => openOverrideModal(cycle)}
                    >
                      <Unlock className="h-4 w-4 mr-2" />
                      Override for Employee
                    </Button>
                    {cycle.lateSubmissionOverrides && cycle.lateSubmissionOverrides.length > 0 && (
                      <div className="text-xs text-gray-600">
                        {cycle.lateSubmissionOverrides.length} override(s) recorded
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Cycle Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New PMS Cycle</DialogTitle>
            <DialogDescription>
              Add a new performance management cycle with dates and settings
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Cycle Name *</Label>
              <Input
                id="name"
                placeholder="e.g., H1 2025 (Apr-Sep)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reviewType">Review Type *</Label>
              <Select
                value={formData.reviewType}
                onValueChange={(value) => setFormData({ ...formData, reviewType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Annual">Annual</SelectItem>
                  <SelectItem value="Half-yearly">Half-yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCycle}>Create Cycle</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Cycle Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit PMS Cycle</DialogTitle>
            <DialogDescription>
              Update cycle details and settings
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Cycle Name *</Label>
              <Input
                id="edit-name"
                placeholder="e.g., H1 2025 (Apr-Sep)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-reviewType">Review Type *</Label>
              <Select
                value={formData.reviewType}
                onValueChange={(value) => setFormData({ ...formData, reviewType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Annual">Annual</SelectItem>
                  <SelectItem value="Half-yearly">Half-yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-startDate">Start Date *</Label>
              <Input
                id="edit-startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-endDate">End Date *</Label>
              <Input
                id="edit-endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditCycle}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Late Submission Override Modal */}
      <Dialog open={isOverrideModalOpen} onOpenChange={setIsOverrideModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Late Submission Override</DialogTitle>
            <DialogDescription>
              Reopen submission for an employee post-deadline
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="targetEmployee">Employee Code *</Label>
              <Input
                id="targetEmployee"
                placeholder="e.g., EMP001"
                value={overrideData.targetEmployee}
                onChange={(e) => setOverrideData({ ...overrideData, targetEmployee: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Override *</Label>
              <Textarea
                id="reason"
                placeholder="Explain why this override is necessary..."
                rows={4}
                value={overrideData.reason}
                onChange={(e) => setOverrideData({ ...overrideData, reason: e.target.value })}
              />
              <p className="text-xs text-gray-500">
                This action will be logged in the audit trail with your user details and timestamp.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOverrideModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleLateSubmissionOverride}>Record Override</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CycleManagement;
