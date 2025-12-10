import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Edit, Trash2, Send, AlertCircle, CheckCircle, Clock, Upload, FileText } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const MyGoals = () => {
  const { goals, addGoal, updateGoal, submitGoal, currentUser, employees, cycles, reviews, addReview, updateReview } = useApp();
  const [isAddKRAModalOpen, setIsAddKRAModalOpen] = useState(false);
  const [editingKRAIndex, setEditingKRAIndex] = useState(null);
  const [kraFormData, setKraFormData] = useState({
    kra: '',
    weightage: 0,
    description: '',
    kpis: [{ kpi: '', target: '', weightage: 0 }]
  });
  const [kras, setKras] = useState([]);
  const [currentGoal, setCurrentGoal] = useState(null);
  const [selfAssessment, setSelfAssessment] = useState({
    rating: '',
    summary: '',
    evidence: []
  });

  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoals = goals.filter(g => g.employeeCode === currentUser.employeeCode);
  const myCurrentGoal = myGoals.find(g => g.cycle === currentCycle?.id);
  const myReview = reviews.find(r => r.employeeCode === currentUser.employeeCode && r.cycle === currentCycle?.id);

  // Initialize from existing goal
  useEffect(() => {
    if (myCurrentGoal) {
      setCurrentGoal(myCurrentGoal);
      setKras(myCurrentGoal.kras || []);
    }
  }, [myCurrentGoal]);

  // Get reviewers
  const getReviewers = () => {
    const reviewers = [];
    if (currentUser.reviewer1) {
      const r1 = employees.find(e => e.employeeCode === currentUser.reviewer1);
      if (r1) reviewers.push({ role: 'Reviewer 1', name: r1.name, code: r1.employeeCode });
    }
    if (currentUser.reviewer2) {
      const r2 = employees.find(e => e.employeeCode === currentUser.reviewer2);
      if (r2) reviewers.push({ role: 'Reviewer 2', name: r2.name, code: r2.employeeCode });
    }
    if (currentUser.reviewer3) {
      const r3 = employees.find(e => e.employeeCode === currentUser.reviewer3);
      if (r3) reviewers.push({ role: 'Reviewer 3', name: r3.name, code: r3.employeeCode });
    }
    if (currentUser.reviewer4) {
      const r4 = employees.find(e => e.employeeCode === currentUser.reviewer4);
      if (r4) reviewers.push({ role: 'Reviewer 4', name: r4.name, code: r4.employeeCode });
    }
    return reviewers;
  };

  const reviewers = getReviewers();

  // Calculate progress
  const getProgress = () => {
    if (!kras.length) return 0;
    const completedKRAs = kras.filter(k => k.status === 'Approved' || k.status === 'Submitted').length;
    return Math.round((completedKRAs / kras.length) * 100);
  };

  // Get current stage
  const getCurrentStage = () => {
    if (!currentGoal) return 'goal-setting';
    if (currentGoal.status === 'Draft') return 'goal-setting';
    if (currentGoal.status === 'Submitted') return 'reviewer-approval';
    if (currentGoal.status === 'Approved' && !myReview?.selfRating) return 'self-assessment';
    if (myReview?.selfRating) return 'final-review';
    return 'goal-setting';
  };

  const currentStage = getCurrentStage();

  // Timeline stages
  const stages = [
    { id: 'goal-setting', label: 'Goal Setting', icon: FileText },
    { id: 'reviewer-approval', label: 'Reviewer Approval', icon: Clock },
    { id: 'self-assessment', label: 'Self Assessment', icon: Edit },
    { id: 'final-review', label: 'Final Review', icon: CheckCircle }
  ];

  // Pending actions
  const getPendingActions = () => {
    const actions = [];
    
    if (!currentGoal || currentGoal.status === 'Draft') {
      actions.push('Define Goals and Submit for Review');
    }
    
    if (currentGoal?.status === 'Rejected') {
      actions.push('Revise Rejected Goals');
    }
    
    if (currentGoal?.status === 'Approved' && !myReview?.selfRating) {
      actions.push('Complete Self-Assessment');
    }
    
    if (kras.length === 0) {
      actions.push('Add your first KRA');
    }
    
    return actions;
  };

  const pendingActions = getPendingActions();

  // KRA Modal handlers
  const handleOpenAddKRAModal = () => {
    if (kras.length >= 10) {
      toast({ 
        title: 'Maximum KRAs Reached', 
        description: 'You can add a maximum of 10 KRAs',
        variant: 'destructive'
      });
      return;
    }
    
    setEditingKRAIndex(null);
    setKraFormData({
      kra: '',
      weightage: 0,
      description: '',
      kpis: [{ kpi: '', target: '', weightage: 0 }]
    });
    setIsAddKRAModalOpen(true);
  };

  const handleEditKRA = (index) => {
    setEditingKRAIndex(index);
    setKraFormData({ ...kras[index] });
    setIsAddKRAModalOpen(true);
  };

  const handleDeleteKRA = (index) => {
    const newKras = kras.filter((_, i) => i !== index);
    setKras(newKras);
    
    if (currentGoal) {
      updateGoal(currentGoal.id, { kras: newKras });
    }
    
    toast({ title: 'Success', description: 'KRA deleted' });
  };

  const handleAddKPI = () => {
    setKraFormData({
      ...kraFormData,
      kpis: [...kraFormData.kpis, { kpi: '', target: '', weightage: 0 }]
    });
  };

  const handleRemoveKPI = (index) => {
    setKraFormData({
      ...kraFormData,
      kpis: kraFormData.kpis.filter((_, i) => i !== index)
    });
  };

  const handleSaveKRA = () => {
    // Validate
    const kraWeightage = parseFloat(kraFormData.weightage) || 0;
    const kpiTotal = kraFormData.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0);
    
    if (kraWeightage > 100) {
      toast({ title: 'Error', description: 'KRA weightage cannot exceed 100%', variant: 'destructive' });
      return;
    }
    
    if (kpiTotal !== kraWeightage) {
      toast({ 
        title: 'Error', 
        description: `KPI weightages (${kpiTotal}%) must equal KRA weightage (${kraWeightage}%)`,
        variant: 'destructive'
      });
      return;
    }

    if (!kraFormData.kra.trim()) {
      toast({ title: 'Error', description: 'KRA title is required', variant: 'destructive' });
      return;
    }

    // Add status to KRA
    const kraWithStatus = {
      ...kraFormData,
      id: editingKRAIndex !== null ? kras[editingKRAIndex].id : `KRA${Date.now()}`,
      status: editingKRAIndex !== null ? kras[editingKRAIndex].status : 'Draft'
    };

    let newKras;
    if (editingKRAIndex !== null) {
      newKras = [...kras];
      newKras[editingKRAIndex] = kraWithStatus;
    } else {
      newKras = [...kras, kraWithStatus];
    }

    setKras(newKras);
    setIsAddKRAModalOpen(false);
    
    // Auto-save to goal
    if (currentGoal) {
      updateGoal(currentGoal.id, { kras: newKras });
    } else {
      const newGoal = addGoal({
        employeeCode: currentUser.employeeCode,
        employeeName: currentUser.name,
        cycle: currentCycle.id,
        kras: newKras
      });
      setCurrentGoal(newGoal);
    }
    
    toast({ title: 'Success', description: editingKRAIndex !== null ? 'KRA updated' : 'KRA added' });
  };

  const handleSaveDraft = () => {
    if (currentGoal) {
      updateGoal(currentGoal.id, { kras, status: 'Draft' });
    } else {
      const newGoal = addGoal({
        employeeCode: currentUser.employeeCode,
        employeeName: currentUser.name,
        cycle: currentCycle.id,
        kras,
        status: 'Draft'
      });
      setCurrentGoal(newGoal);
    }
    toast({ title: 'Success', description: 'Goal saved as draft' });
  };

  const handleSubmitToReviewer = () => {
    // Validate KRA count
    if (kras.length < 2) {
      toast({ 
        title: 'Validation Error', 
        description: 'You must add at least 2 KRAs before submission',
        variant: 'destructive'
      });
      return;
    }

    if (kras.length > 10) {
      toast({ 
        title: 'Validation Error', 
        description: 'You cannot submit more than 10 KRAs',
        variant: 'destructive'
      });
      return;
    }

    // Validate total weightage
    const totalWeightage = kras.reduce((sum, kra) => sum + (parseFloat(kra.weightage) || 0), 0);
    
    if (totalWeightage !== 100) {
      toast({ 
        title: 'Validation Error', 
        description: `Total KRA weightage must be 100% (currently ${totalWeightage}%)`,
        variant: 'destructive'
      });
      return;
    }

    if (currentGoal) {
      submitGoal(currentGoal.id);
      const updatedGoal = { ...currentGoal, status: 'Submitted' };
      setCurrentGoal(updatedGoal);
    }
    
    toast({ title: 'Success', description: 'Goals submitted to Reviewer 1' });
  };

  const handleSubmitSelfAssessment = () => {
    if (!selfAssessment.rating) {
      toast({ title: 'Error', description: 'Please provide a self-rating', variant: 'destructive' });
      return;
    }

    if (myReview) {
      updateReview(myReview.id, {
        selfRating: parseInt(selfAssessment.rating),
        selfRemarks: selfAssessment.summary,
        evidence: selfAssessment.evidence
      });
    } else {
      addReview({
        goalId: currentGoal.id,
        employeeCode: currentUser.employeeCode,
        cycle: currentCycle.id,
        selfRating: parseInt(selfAssessment.rating),
        selfRemarks: selfAssessment.summary,
        evidence: selfAssessment.evidence,
        reviewer1: { status: 'Pending' },
        reviewer2: { status: 'Not Started' },
        reviewer3: { status: 'Not Started' },
        reviewer4: { status: 'Not Started' }
      });
    }

    toast({ title: 'Success', description: 'Self-assessment submitted' });
  };

  const totalWeightage = kras.reduce((sum, kra) => sum + (parseFloat(kra.weightage) || 0), 0);
  const canSubmit = totalWeightage === 100 && kras.length >= 2 && kras.length <= 10;

  return (
    <div className="space-y-6">
      {/* Header with Employee Info */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Welcome, {currentUser?.name}
              </h2>
              <p className="text-lg text-gray-700 mt-1">
                {currentUser?.dept} - {currentUser?.subDept}
              </p>
              <p className="text-md text-gray-600 mt-1">
                Performance Cycle: {currentCycle?.name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Employee Code</p>
              <p className="text-xl font-bold text-blue-600">{currentUser?.employeeCode}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Goal Setting</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {kras.length} KRAs
                </p>
                <StatusBadge status={currentGoal?.status || 'Draft'} />
              </div>
              <FileText className="h-10 w-10 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Self-Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {myReview?.selfRating ? `${myReview.selfRating}/5` : 'Pending'}
                </p>
                <StatusBadge status={myReview?.selfRating ? 'Completed' : 'Not Started'} />
              </div>
              <Edit className="h-10 w-10 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Reviewer Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {currentGoal?.status === 'Submitted' ? 'In Review' : 
                   currentGoal?.status === 'Approved' ? 'Approved' : 'Not Submitted'}
                </p>
                <StatusBadge status={currentGoal?.reviewer1Status || 'Not Started'} />
              </div>
              <CheckCircle className="h-10 w-10 text-purple-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Actions */}
      {pendingActions.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertCircle className="h-5 w-5" />
              Pending Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {pendingActions.map((action, idx) => (
                <li key={idx} className="flex items-center gap-2 text-orange-900">
                  <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
                  {action}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>PMS Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = stage.id === currentStage;
              const isCompleted = stages.findIndex(s => s.id === currentStage) > idx;
              
              return (
                <React.Fragment key={stage.id}>
                  <div className="flex flex-col items-center">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-blue-600 text-white' :
                      isCompleted ? 'bg-green-600 text-white' :
                      'bg-gray-200 text-gray-500'
                    }`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <p className={`mt-2 text-xs text-center ${
                      isActive ? 'font-bold text-blue-600' :
                      isCompleted ? 'text-green-600' :
                      'text-gray-500'
                    }`}>
                      {stage.label}
                    </p>
                  </div>
                  {idx < stages.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 ${
                      isCompleted ? 'bg-green-600' : 'bg-gray-200'
                    }`}></div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* My Reviewers */}
      <Card>
        <CardHeader>
          <CardTitle>My Reviewers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {reviewers.map((reviewer, idx) => (
              <div key={idx} className="border rounded-lg p-3 bg-gray-50">
                <p className="text-xs text-gray-500">{reviewer.role}</p>
                <p className="font-medium text-sm">{reviewer.name}</p>
                <p className="text-xs text-gray-600">{reviewer.code}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progress Indicator */}
      {kras.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Goal Completion Progress</span>
              <span className="text-sm font-bold text-blue-600">{getProgress()}%</span>
            </div>
            <Progress value={getProgress()} className="h-3" />
            <p className="text-xs text-gray-600 mt-2">
              {kras.filter(k => k.status === 'Approved' || k.status === 'Submitted').length} of {kras.length} KRAs completed
            </p>
          </CardContent>
        </Card>
      )}

      {/* KRA Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>My KRAs & KPIs</CardTitle>
              <CardDescription>
                <span className={`font-bold ${kras.length >= 2 && kras.length <= 10 ? 'text-green-600' : 'text-orange-600'}`}>
                  {kras.length} KRAs
                </span> (Min: 2, Max: 10) | 
                Total Weightage: <span className={`font-bold ${totalWeightage === 100 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalWeightage}%
                </span> / 100%
              </CardDescription>
            </div>
            {(!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected') && (
              <Dialog open={isAddKRAModalOpen} onOpenChange={setIsAddKRAModalOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={handleOpenAddKRAModal}
                    disabled={kras.length >= 10}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add KRA {kras.length >= 10 ? '(Max Reached)' : `(${kras.length}/10)`}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingKRAIndex !== null ? 'Edit KRA' : 'Add New KRA'}</DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-2">
                        <Label>KRA Title</Label>
                        <Input
                          placeholder="e.g., Customer Satisfaction Enhancement"
                          value={kraFormData.kra}
                          onChange={(e) => setKraFormData({ ...kraFormData, kra: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Weightage %</Label>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={kraFormData.weightage}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val > 100) {
                              toast({ title: 'Error', description: 'Weightage cannot exceed 100%', variant: 'destructive' });
                              return;
                            }
                            setKraFormData({ ...kraFormData, weightage: val });
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <Label>Description</Label>
                      <Textarea
                        rows={2}
                        placeholder="Brief description of this KRA..."
                        value={kraFormData.description}
                        onChange={(e) => setKraFormData({ ...kraFormData, description: e.target.value })}
                      />
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-3">
                        <Label className="text-lg">KPIs (Key Performance Indicators)</Label>
                        <p className="text-sm">
                          Total: <span className={`font-bold ${
                            kraFormData.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0) === kraFormData.weightage
                            ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {kraFormData.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0)}%
                          </span> / {kraFormData.weightage}%
                        </p>
                      </div>

                      {kraFormData.kpis.map((kpi, kpiIdx) => (
                        <div key={kpiIdx} className="border rounded-lg p-3 mb-3 bg-gray-50">
                          <div className="flex justify-between items-center mb-2">
                            <Label className="font-medium">KPI {kpiIdx + 1}</Label>
                            {kraFormData.kpis.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveKPI(kpiIdx)}
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <Input
                              placeholder="KPI Name"
                              value={kpi.kpi}
                              onChange={(e) => {
                                const newKpis = [...kraFormData.kpis];
                                newKpis[kpiIdx].kpi = e.target.value;
                                setKraFormData({ ...kraFormData, kpis: newKpis });
                              }}
                            />
                            <Textarea
                              rows={2}
                              placeholder="Target & Measurement Criteria"
                              value={kpi.target}
                              onChange={(e) => {
                                const newKpis = [...kraFormData.kpis];
                                newKpis[kpiIdx].target = e.target.value;
                                setKraFormData({ ...kraFormData, kpis: newKpis });
                              }}
                            />
                            <Input
                              type="number"
                              min="0"
                              max={kraFormData.weightage}
                              placeholder="Weightage %"
                              value={kpi.weightage}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                if (val > kraFormData.weightage) {
                                  toast({ 
                                    title: 'Error', 
                                    description: `KPI weightage cannot exceed KRA weightage (${kraFormData.weightage}%)`,
                                    variant: 'destructive'
                                  });
                                  return;
                                }
                                const newKpis = [...kraFormData.kpis];
                                newKpis[kpiIdx].weightage = val;
                                setKraFormData({ ...kraFormData, kpis: newKpis });
                              }}
                            />
                          </div>
                        </div>
                      ))}

                      <Button variant="outline" size="sm" onClick={handleAddKPI}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add KPI
                      </Button>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => setIsAddKRAModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleSaveKRA}>
                        Save KRA
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {kras.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">No KRAs defined yet</p>
              <Button onClick={handleOpenAddKRAModal}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First KRA
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {kras.map((kra, kraIdx) => (
                <div key={kraIdx} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-lg">{kra.kra}</h4>
                        <StatusBadge status={kra.status || 'Draft'} />
                        <span className="text-sm font-bold text-blue-600">{kra.weightage}%</span>
                      </div>
                      {kra.description && (
                        <p className="text-sm text-gray-600 mt-1">{kra.description}</p>
                      )}
                    </div>
                    
                    {(!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected') && (
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditKRA(kraIdx)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteKRA(kraIdx)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="ml-4 space-y-2">
                    {kra.kpis.map((kpi, kpiIdx) => (
                      <div key={kpiIdx} className="border-l-2 border-blue-300 pl-3 py-1">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{kpi.kpi}</p>
                            <p className="text-xs text-gray-600">Target: {kpi.target}</p>
                          </div>
                          <span className="text-sm font-medium text-gray-700">{kpi.weightage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {kra.status === 'Rejected' && kra.rejectionReason && (
                    <Alert variant="destructive" className="mt-3">
                      <AlertDescription>
                        <strong>Rejection Reason:</strong> {kra.rejectionReason}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          {kras.length > 0 && (!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected') && (
            <div className="flex gap-2 mt-6 pt-6 border-t">
              <Button variant="outline" onClick={handleSaveDraft}>
                Save as Draft
              </Button>
              <Button 
                onClick={() => {
                  if (!canSubmit) {
                    const errors = [];
                    if (kras.length < 2) errors.push('Add at least 2 KRAs');
                    if (kras.length > 10) errors.push('Maximum 10 KRAs allowed');
                    if (totalWeightage !== 100) errors.push(`Total weightage must be 100% (currently ${totalWeightage}%)`);
                    
                    toast({ 
                      title: 'Cannot Submit', 
                      description: errors.join('. '),
                      variant: 'destructive'
                    });
                  } else {
                    handleSubmitToReviewer();
                  }
                }}
                disabled={!canSubmit}
                className={!canSubmit ? 'opacity-50' : ''}
              >
                <Send className="h-4 w-4 mr-2" />
                Submit to Reviewer 1
              </Button>
            </div>
          )}

          {currentGoal?.status === 'Submitted' && (
            <Alert className="mt-6">
              <Clock className="h-4 w-4" />
              <AlertDescription>
                <strong>Status:</strong> In Review with Reviewer 1 ({reviewers[0]?.name})
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Self-Assessment Section */}
      {currentGoal?.status === 'Approved' && currentStage === 'self-assessment' && (
        <Card>
          <CardHeader>
            <CardTitle>Self-Assessment</CardTitle>
            <CardDescription>Evaluate your performance against the defined KRAs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Self-Rating (1-5)</Label>
              <Select value={selfAssessment.rating} onValueChange={(val) => setSelfAssessment({ ...selfAssessment, rating: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 - Needs Improvement</SelectItem>
                  <SelectItem value="2">2 - Below Expectations</SelectItem>
                  <SelectItem value="3">3 - Meets Expectations</SelectItem>
                  <SelectItem value="4">4 - Exceeds Expectations</SelectItem>
                  <SelectItem value="5">5 - Outstanding</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Achievement Summary</Label>
              <Textarea
                rows={6}
                placeholder="Describe your achievements, challenges faced, and learnings..."
                value={selfAssessment.summary}
                onChange={(e) => setSelfAssessment({ ...selfAssessment, summary: e.target.value })}
              />
            </div>

            <div>
              <Label>Upload Evidence (Mock)</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Upload supporting documents</p>
                <Input type="file" multiple className="max-w-xs mx-auto" />
                <p className="text-xs text-gray-500 mt-2">
                  PDF, DOC, XLSX, Images (Max 10MB each)
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline">Save Draft</Button>
              <Button onClick={handleSubmitSelfAssessment}>
                <Send className="h-4 w-4 mr-2" />
                Submit Self-Assessment
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MyGoals;
