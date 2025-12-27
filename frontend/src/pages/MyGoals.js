import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Edit, Trash2, Send, AlertCircle, CheckCircle, Clock, Upload, FileText, ChevronRight } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const MyGoals = () => {
  const { goals, addGoal, updateGoal, submitGoal, currentUser, employees, cycles, reviews, addReview, updateReview, softKPIMaster } = useApp();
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
  const [softKPISelfRatings, setSoftKPISelfRatings] = useState([]);
  const [showSubmitSummary, setShowSubmitSummary] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());

  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoals = goals.filter(g => g.employeeCode === currentUser.employeeCode);
  const myCurrentGoal = myGoals.find(g => g.cycle === currentCycle?.id);
  const myReview = reviews.find(r => r.employeeCode === currentUser.employeeCode && r.cycle === currentCycle?.id);

  useEffect(() => {
    if (myCurrentGoal) {
      setCurrentGoal(myCurrentGoal);
      setKras(myCurrentGoal.kras || []);
    }
  }, [myCurrentGoal]);

  // Initialize Soft KPI ratings from review or create empty array
  useEffect(() => {
    if (myReview && myReview.softKPISelfRatings && myReview.softKPISelfRatings.length > 0) {
      setSoftKPISelfRatings(myReview.softKPISelfRatings);
    } else if (softKPIMaster && softKPIMaster.kpis) {
      // Initialize empty ratings for all active Soft KPIs
      const initialRatings = softKPIMaster.kpis
        .filter(kpi => kpi.isActive)
        .map(kpi => ({
          kpiId: kpi.id,
          kpiName: kpi.name,
          rating: null,
          example: ''
        }));
      setSoftKPISelfRatings(initialRatings);
    }
  }, [myReview, softKPIMaster]);

  // Auto-save after 60 seconds of inactivity
  useEffect(() => {
    const autoSaveTimer = setInterval(() => {
      const timeSinceLastActivity = Date.now() - lastActivity;
      
      // Auto-save if inactive for 60 seconds and there are unsaved changes
      if (timeSinceLastActivity >= 60000 && kras.length > 0 && (!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected')) {
        handleSaveDraft();
        toast({ 
          title: 'Auto-saved', 
          description: 'Your draft has been automatically saved',
          duration: 2000
        });
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(autoSaveTimer);
  }, [lastActivity, kras, currentGoal]);

  // Track activity
  const trackActivity = () => {
    setLastActivity(Date.now());
  };

  const getReviewers = () => {
    const reviewers = [];
    if (currentUser.reviewer1) {
      const r1 = employees.find(e => e.employeeCode === currentUser.reviewer1);
      if (r1) reviewers.push({ role: 'R1', name: r1.name, code: r1.employeeCode });
    }
    if (currentUser.reviewer2) {
      const r2 = employees.find(e => e.employeeCode === currentUser.reviewer2);
      if (r2) reviewers.push({ role: 'R2', name: r2.name, code: r2.employeeCode });
    }
    if (currentUser.reviewer3) {
      const r3 = employees.find(e => e.employeeCode === currentUser.reviewer3);
      if (r3) reviewers.push({ role: 'R3', name: r3.name, code: r3.employeeCode });
    }
    if (currentUser.reviewer4) {
      const r4 = employees.find(e => e.employeeCode === currentUser.reviewer4);
      if (r4) reviewers.push({ role: 'R4', name: r4.name, code: r4.employeeCode });
    }
    return reviewers;
  };

  const reviewers = getReviewers();

  // Calculate totals early for use in other functions
  const totalWeightage = kras.reduce((sum, kra) => sum + (parseFloat(kra.weightage) || 0), 0);
  const canSubmit = totalWeightage === 60 && kras.length >= 2 && kras.length <= 10; // Changed from 100 to 60 (Role KRAs)
  const progress = kras.length > 0 ? Math.round((kras.filter(k => k.status === 'Approved' || k.status === 'Submitted').length / kras.length) * 100) : 0;

  const getCurrentStage = () => {
    if (!currentGoal) return 'goal-setting';
    if (currentGoal.status === 'Draft') return 'goal-setting';
    if (currentGoal.status === 'Submitted') return 'reviewer-approval';
    if (currentGoal.status === 'Approved' && !myReview?.selfRating) return 'self-assessment';
    if (myReview?.selfRating) return 'final-review';
    return 'goal-setting';
  };

  const currentStage = getCurrentStage();
  const stages = [
    { id: 'goal-setting', label: 'Goal Setting' },
    { id: 'reviewer-approval', label: 'Review' },
    { id: 'self-assessment', label: 'Self-Assess' },
    { id: 'final-review', label: 'Final' }
  ];

  const getPendingActions = () => {
    const actions = [];
    
    // Before submission
    if (!currentGoal || currentGoal.status === 'Draft') {
      if (kras.length < 2) actions.push('Add at least 2 KRAs (min required)');
      if (totalWeightage !== 60) actions.push(`Adjust KRA weightages to total 60% (currently ${totalWeightage}%)`); // Changed from 100% to 60%
      if (kras.length >= 2 && totalWeightage === 60) actions.push('Submit goals to Reviewer 1 for approval'); // Changed from 100 to 60
    }
    
    // After rejection
    if (currentGoal?.status === 'Rejected') {
      actions.push('Revise rejected goals and resubmit');
    }
    
    // Waiting for approval
    if (currentGoal?.status === 'Submitted') {
      actions.push('Waiting for Reviewer 1 approval - No action required');
    }
    
    // After approval
    if (currentGoal?.status === 'Approved' && !myReview?.selfRating) {
      actions.push('Goals approved! Complete your self-assessment below');
    }
    
    return actions;
  };

  const pendingActions = getPendingActions();

  const handleOpenAddKRAModal = () => {
    if (kras.length >= 10) {
      toast({ title: 'Maximum KRAs Reached', description: 'You can add a maximum of 10 KRAs', variant: 'destructive' });
      return;
    }
    setEditingKRAIndex(null);
    setKraFormData({ kra: '', weightage: 0, description: '', kpis: [{ kpi: '', target: '', weightage: 0 }] });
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
    if (currentGoal) updateGoal(currentGoal.id, { kras: newKras });
    toast({ title: 'Success', description: 'KRA deleted' });
  };

  const handleAddKPI = () => {
    setKraFormData({ ...kraFormData, kpis: [...kraFormData.kpis, { kpi: '', target: '', weightage: 0 }] });
  };

  const handleRemoveKPI = (index) => {
    setKraFormData({ ...kraFormData, kpis: kraFormData.kpis.filter((_, i) => i !== index) });
  };

  const handleSaveKRA = () => {
    const kraWeightage = parseFloat(kraFormData.weightage) || 0;
    const kpiTotal = kraFormData.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0);
    
    if (kraWeightage > 100) {
      toast({ title: 'Error', description: 'KRA weightage cannot exceed 100%', variant: 'destructive' });
      return;
    }
    
    if (kpiTotal !== kraWeightage) {
      toast({ title: 'Error', description: `KPI weightages (${kpiTotal}%) must equal KRA weightage (${kraWeightage}%)`, variant: 'destructive' });
      return;
    }

    if (!kraFormData.kra.trim()) {
      toast({ title: 'Error', description: 'KRA title is required', variant: 'destructive' });
      return;
    }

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
    trackActivity();
    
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
    if (kras.length < 2) {
      toast({ title: 'Validation Error', description: 'You must add at least 2 KRAs before submission', variant: 'destructive' });
      return;
    }

    if (kras.length > 10) {
      toast({ title: 'Validation Error', description: 'You cannot submit more than 10 KRAs', variant: 'destructive' });
      return;
    }

    const totalWeightage = kras.reduce((sum, kra) => sum + (parseFloat(kra.weightage) || 0), 0);
    
    if (totalWeightage !== 60) { // Changed from 100 to 60
      toast({ title: 'Validation Error', description: `Total KRA weightage must be 60% (currently ${totalWeightage}%). Soft KPIs account for the remaining 40%.`, variant: 'destructive' });
      return;
    }

    // Show summary before submission
    setShowSubmitSummary(true);
  };

  const confirmSubmitToReviewer = () => {
    if (currentGoal) {
      submitGoal(currentGoal.id);
      const updatedGoal = { ...currentGoal, status: 'Submitted' };
      setCurrentGoal(updatedGoal);
    }
    
    setShowSubmitSummary(false);
    toast({ title: 'Success', description: 'Goals submitted to Reviewer 1' });
  };

  const handleSoftKPIRatingChange = (kpiId, rating) => {
    setSoftKPISelfRatings(prev => 
      prev.map(item => 
        item.kpiId === kpiId ? { ...item, rating: parseInt(rating) } : item
      )
    );
  };

  const handleSoftKPIExampleChange = (kpiId, example) => {
    setSoftKPISelfRatings(prev => 
      prev.map(item => 
        item.kpiId === kpiId ? { ...item, example } : item
      )
    );
  };

  const handleSubmitSelfAssessment = () => {
    // Validate Role KRA rating
    if (!selfAssessment.rating) {
      toast({ title: 'Error', description: 'Please provide a self-rating for Role KRAs', variant: 'destructive' });
      return;
    }

    // Validate Soft KPI ratings and examples (MANDATORY)
    const incompleteSoftKPIs = softKPISelfRatings.filter(rating => 
      !rating.rating || !rating.example || rating.example.trim() === ''
    );

    if (incompleteSoftKPIs.length > 0) {
      const missingItems = incompleteSoftKPIs.map(r => r.kpiName).join(', ');
      toast({ 
        title: 'Soft KPIs Incomplete', 
        description: `Please provide ratings and examples for all Soft KPIs. Missing: ${missingItems}`,
        variant: 'destructive' 
      });
      return;
    }

    if (myReview) {
      updateReview(myReview.id, {
        selfRating: parseInt(selfAssessment.rating),
        selfRemarks: selfAssessment.summary,
        evidence: selfAssessment.evidence,
        softKPISelfRatings: softKPISelfRatings
      });
    } else {
      addReview({
        goalId: currentGoal.id,
        employeeCode: currentUser.employeeCode,
        cycle: currentCycle.id,
        selfRating: parseInt(selfAssessment.rating),
        selfRemarks: selfAssessment.summary,
        evidence: selfAssessment.evidence,
        softKPISelfRatings: softKPISelfRatings,
        softKPIManagerRatings: [],
        reviewer1: { status: 'Pending' },
        reviewer2: { status: 'Not Started' },
        reviewer3: { status: 'Not Started' },
        reviewer4: { status: 'Not Started' }
      });
    }

    toast({ title: 'Success', description: 'Self-assessment submitted' });
  };

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{currentUser?.name}</h2>
            <p className="text-sm text-gray-600">{currentUser?.dept} - {currentUser?.subDept} | {currentUser?.employeeCode}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-blue-600">{currentCycle?.name}</p>
            <p className="text-xs text-gray-600">{currentCycle?.period}</p>
          </div>
        </div>
      </div>

      {/* Compact Status Row */}
      <div className="grid grid-cols-4 gap-3">
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">KRAs</p>
          <div className="flex items-center justify-between">
            <p className="text-xl font-bold">{kras.length}</p>
            <StatusBadge status={currentGoal?.status || 'Draft'} />
          </div>
        </div>
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">Role KRAs Weightage</p>
          <p className={`text-xl font-bold ${totalWeightage === 60 ? 'text-green-600' : 'text-red-600'}`}>
            {totalWeightage}% / 60%
          </p>
        </div>
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">Self-Rating</p>
          <p className="text-xl font-bold">{myReview?.selfRating ? `${myReview.selfRating}/5` : '-'}</p>
        </div>
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">Progress</p>
          <p className="text-xl font-bold">{progress}%</p>
        </div>
      </div>

      {/* Timeline & Actions Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="border rounded p-3 bg-white">
          <p className="text-xs font-semibold text-gray-700 mb-2">PMS Stage</p>
          <div className="flex items-center gap-2">
            {stages.map((stage, idx) => {
              const isActive = stage.id === currentStage;
              const isCompleted = stages.findIndex(s => s.id === currentStage) > idx;
              return (
                <React.Fragment key={stage.id}>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    isActive ? 'bg-blue-600 text-white' : isCompleted ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {stage.label}
                  </div>
                  {idx < stages.length - 1 && <ChevronRight className="h-3 w-3 text-gray-400" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="border rounded p-3 bg-white">
          <p className="text-xs font-semibold text-gray-700 mb-2">Reviewers</p>
          <div className="flex gap-2">
            {reviewers.map((r, idx) => (
              <div key={idx} className="px-2 py-1 bg-gray-100 rounded text-xs">
                <span className="font-semibold">{r.role}:</span> {r.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weightage Alert */}
      {kras.length > 0 && totalWeightage !== 60 && (!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected') && (
        <Alert variant="destructive" className="border-red-300 bg-red-50 py-2">
          <AlertDescription className="text-sm text-red-800">
            <AlertCircle className="h-4 w-4 inline mr-1" />
            <strong>Weightage Alert:</strong> Total Role KRA weightage is {totalWeightage}%. It must equal 60% before submission (Soft KPIs account for 40%).
            {totalWeightage < 60 && ` Add ${60 - totalWeightage}% more.`}
            {totalWeightage > 60 && ` Reduce by ${totalWeightage - 60}%.`}
          </AlertDescription>
        </Alert>
      )}

      {/* Workflow Info */}
      {(!currentGoal || currentGoal.status === 'Draft') && (
        <Alert className="border-blue-300 bg-blue-50 py-2">
          <AlertDescription className="text-xs text-blue-800">
            <strong>Workflow:</strong> Section A: Add 2-10 Role KRAs (total 60% weightage) + Section B: Soft KPIs (40% weightage, auto-applied) → Submit to Reviewer 1 → 
            After approval, KRAs are locked (view-only) → Complete self-assessment
          </AlertDescription>
        </Alert>
      )}

      {/* Pending Actions */}
      {pendingActions.length > 0 && (
        <Alert className={`py-2 ${
          currentGoal?.status === 'Submitted' ? 'border-blue-300 bg-blue-50' :
          currentGoal?.status === 'Approved' ? 'border-green-300 bg-green-50' :
          currentGoal?.status === 'Rejected' ? 'border-red-300 bg-red-50' :
          'border-orange-300 bg-orange-50'
        }`}>
          <AlertDescription className="text-sm">
            <strong className={
              currentGoal?.status === 'Submitted' ? 'text-blue-800' :
              currentGoal?.status === 'Approved' ? 'text-green-800' :
              currentGoal?.status === 'Rejected' ? 'text-red-800' :
              'text-orange-800'
            }>
              {currentGoal?.status === 'Submitted' ? 'Status:' : 
               currentGoal?.status === 'Approved' ? 'Next Step:' :
               currentGoal?.status === 'Rejected' ? 'Action Required:' : 'Pending:'}
            </strong> {pendingActions.join(' • ')}
          </AlertDescription>
        </Alert>
      )}

      {/* KRA Table - Section A */}
      <Card>
        <CardHeader className="py-3 bg-blue-50 border-b-2 border-blue-600">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg text-blue-900">
                Section A: Role / Profile KRAs - 60%
              </CardTitle>
              <p className="text-xs text-blue-700 mt-1">Key Result Areas specific to your role</p>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-sm ${kras.length >= 2 && kras.length <= 10 ? 'text-green-600' : 'text-orange-600'}`}>
                KRAs: {kras.length}/10
              </span>
              <span className={`text-sm font-bold ${totalWeightage === 60 ? 'text-green-600' : 'text-red-600'}`}>
                {totalWeightage}% / 60%
              </span>
            </div>
          </div>
        </CardHeader>
        <CardHeader className="py-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg">
              KRAs & KPIs 
              {currentGoal?.status === 'Approved' && (
                <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                  Approved - View Only
                </span>
              )}
            </CardTitle>
            <div className="flex gap-2">
              {currentGoal?.status === 'Approved' ? (
                <Alert className="border-green-300 bg-green-50 py-2 px-3">
                  <AlertDescription className="text-xs text-green-800">
                    <CheckCircle className="h-3 w-3 inline mr-1" />
                    KRAs approved by manager. You can now submit self-assessment.
                  </AlertDescription>
                </Alert>
              ) : (!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected') && (
                <>
                  <Dialog open={isAddKRAModalOpen} onOpenChange={setIsAddKRAModalOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" onClick={handleOpenAddKRAModal} disabled={kras.length >= 10}>
                        <Plus className="h-3 w-3 mr-1" />
                        Add KRA
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingKRAIndex !== null ? 'Edit KRA' : 'Add New KRA'}</DialogTitle>
                      </DialogHeader>
                      
                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-3">
                          <div className="col-span-2">
                            <Label className="text-sm">KRA Title</Label>
                            <Input
                              placeholder="e.g., Customer Satisfaction Enhancement"
                              value={kraFormData.kra}
                              onChange={(e) => {
                                setKraFormData({ ...kraFormData, kra: e.target.value });
                                trackActivity();
                              }}
                            />
                          </div>
                          <div>
                            <Label className="text-sm">Weightage %</Label>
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
                          <Label className="text-sm">Description</Label>
                          <Textarea
                            rows={2}
                            placeholder="Brief description..."
                            value={kraFormData.description}
                            onChange={(e) => setKraFormData({ ...kraFormData, description: e.target.value })}
                          />
                        </div>

                        <div className="border-t pt-3">
                          <div className="flex justify-between items-center mb-2">
                            <Label className="text-sm font-semibold">KPIs</Label>
                            <p className="text-xs">
                              Total: <span className={`font-bold ${
                                kraFormData.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0) === kraFormData.weightage
                                ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {kraFormData.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0)}%
                              </span> / {kraFormData.weightage}%
                            </p>
                          </div>

                          {kraFormData.kpis.map((kpi, kpiIdx) => (
                            <div key={kpiIdx} className="border rounded p-2 mb-2 bg-gray-50">
                              <div className="flex justify-between items-center mb-2">
                                <Label className="text-xs font-medium">KPI {kpiIdx + 1}</Label>
                                {kraFormData.kpis.length > 1 && (
                                  <Button variant="ghost" size="sm" onClick={() => handleRemoveKPI(kpiIdx)}>
                                    <Trash2 className="h-3 w-3 text-red-600" />
                                  </Button>
                                )}
                              </div>
                              
                              <div className="space-y-2">
                                <Input
                                  placeholder="KPI Name"
                                  className="text-sm"
                                  value={kpi.kpi}
                                  onChange={(e) => {
                                    const newKpis = [...kraFormData.kpis];
                                    newKpis[kpiIdx].kpi = e.target.value;
                                    setKraFormData({ ...kraFormData, kpis: newKpis });
                                  }}
                                />
                                <Textarea
                                  rows={2}
                                  placeholder="Target"
                                  className="text-sm"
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
                                  className="text-sm"
                                  value={kpi.weightage}
                                  onChange={(e) => {
                                    const val = parseFloat(e.target.value) || 0;
                                    if (val > kraFormData.weightage) {
                                      toast({ title: 'Error', description: `KPI weightage cannot exceed KRA weightage (${kraFormData.weightage}%)`, variant: 'destructive' });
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
                            <Plus className="h-3 w-3 mr-1" />
                            Add KPI
                          </Button>
                        </div>

                        <div className="flex justify-end gap-2 pt-3">
                          <Button variant="outline" size="sm" onClick={() => setIsAddKRAModalOpen(false)}>Cancel</Button>
                          <Button size="sm" onClick={handleSaveKRA}>Save KRA</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button size="sm" variant="outline" onClick={handleSaveDraft}>Save Draft</Button>
                  <Button 
                    size="sm"
                    onClick={() => {
                      if (!canSubmit) {
                        const errors = [];
                        if (kras.length < 2) errors.push('Add at least 2 KRAs');
                        if (kras.length > 10) errors.push('Max 10 KRAs');
                        if (totalWeightage !== 100) errors.push(`Total must be 100% (${totalWeightage}%)`);
                        toast({ title: 'Cannot Submit', description: errors.join('. '), variant: 'destructive' });
                      } else {
                        handleSubmitToReviewer();
                      }
                    }}
                    disabled={!canSubmit}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Submit
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {kras.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              No KRAs defined. Click "Add KRA" to start.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-y">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700 w-8">#</th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">KRA</th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">KPIs & Targets</th>
                    <th className="px-3 py-2 text-center font-semibold text-gray-700 w-24">Weight %</th>
                    <th className="px-3 py-2 text-center font-semibold text-gray-700 w-28">Status</th>
                    {currentGoal?.status !== 'Approved' && currentGoal?.status !== 'Submitted' && (
                      <th className="px-3 py-2 text-center font-semibold text-gray-700 w-24">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {kras.map((kra, kraIdx) => (
                    <tr key={kraIdx} className={`hover:bg-gray-50 ${currentGoal?.status === 'Approved' ? 'bg-gray-50' : ''}`}>
                      <td className="px-3 py-2 text-gray-600">{kraIdx + 1}</td>
                      <td className="px-3 py-2">
                        <p className="font-semibold text-gray-900">{kra.kra}</p>
                        {kra.description && <p className="text-xs text-gray-600 mt-1">{kra.description}</p>}
                        {kra.status === 'Rejected' && kra.rejectionReason && (
                          <p className="text-xs text-red-600 mt-1 italic">Rejected: {kra.rejectionReason}</p>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {kra.kpis.map((kpi, kpiIdx) => (
                          <div key={kpiIdx} className="mb-1">
                            <p className="font-medium text-gray-800">{kpiIdx + 1}. {kpi.kpi} <span className="text-gray-600">({kpi.weightage}%)</span></p>
                            <p className="text-xs text-gray-600">→ {kpi.target}</p>
                          </div>
                        ))}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className="font-bold text-blue-600">{kra.weightage}%</span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <StatusBadge status={currentGoal?.status === 'Approved' ? 'Approved' : (kra.status || 'Draft')} />
                      </td>
                      {currentGoal?.status !== 'Approved' && currentGoal?.status !== 'Submitted' && (
                        <td className="px-3 py-2 text-center">
                          <div className="flex gap-1 justify-center">
                            <Button variant="ghost" size="sm" onClick={() => handleEditKRA(kraIdx)}>
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteKRA(kraIdx)}>
                              <Trash2 className="h-3 w-3 text-red-600" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {currentGoal?.status === 'Submitted' && (
            <div className="px-3 py-2 bg-blue-50 border-t text-sm text-blue-800">
              <Clock className="h-4 w-4 inline mr-1" />
              <strong>In Review</strong> with {reviewers[0]?.name} ({reviewers[0]?.code})
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section B: Soft KPIs (Values) - Mandatory */}
      <Card>
        <CardHeader className="py-3 bg-purple-50 border-b-2 border-purple-600">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg text-purple-900">
                Section B: Soft KPIs (Values) - 40% (Mandatory)
              </CardTitle>
              <p className="text-xs text-purple-700 mt-1">Standard competencies for all employees - Read Only</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-purple-600">
                40% (Auto-applied)
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <Alert className="border-purple-300 bg-purple-50 mb-4">
            <AlertDescription className="text-sm text-purple-900">
              <strong>Note:</strong> Soft KPIs are standard for all employees and account for 40% of your total appraisal. 
              You will rate yourself on these during the review phase.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            {softKPIMaster.kpis.filter(kpi => kpi.isActive).map((kpi, idx) => (
              <div key={kpi.id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-600">#{idx + 1}</span>
                      <h4 className="text-base font-bold text-gray-900">{kpi.name}</h4>
                    </div>
                    <p className="text-sm text-gray-700 mt-2 ml-8">{kpi.description}</p>
                  </div>
                  <div className="ml-4">
                    <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-sm font-semibold rounded">
                      {kpi.weightage}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-900">
              <strong>Total Appraisal Structure:</strong> Section A (Role KRAs) = 60% + Section B (Soft KPIs) = 40% = 100%
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Self-Assessment - Only available after KRAs are approved */}
      {currentGoal?.status === 'Approved' && (
        <>
          {/* Section A: Role KRA Self-Assessment */}
          <Card>
            <CardHeader className="py-3 bg-blue-50 border-b-2 border-blue-600">
              <CardTitle className="text-lg text-blue-900">Section A: Role KRA Self-Assessment (60%)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm">Self-Rating (Overall for Role KRAs)</Label>
                  <Select value={selfAssessment.rating} onValueChange={(val) => setSelfAssessment({ ...selfAssessment, rating: val })}>
                    <SelectTrigger className="h-9">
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
                  <Label className="text-sm">Evidence (Mock)</Label>
                  <Input type="file" multiple className="h-9 text-sm" />
                </div>
              </div>

              <div>
                <Label className="text-sm">Achievement Summary</Label>
                <Textarea
                  rows={4}
                  placeholder="Describe your achievements across all Role KRAs..."
                  className="text-sm"
                  value={selfAssessment.summary}
                  onChange={(e) => setSelfAssessment({ ...selfAssessment, summary: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Section B: Soft KPI Self-Assessment (Mandatory) */}
          <Card>
            <CardHeader className="py-3 bg-purple-50 border-b-2 border-purple-600">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg text-purple-900">Section B: Soft KPI (Values) Self-Assessment (40%)</CardTitle>
                  <p className="text-xs text-purple-700 mt-1">Mandatory: Rate and provide examples for all Soft KPIs</p>
                </div>
                <span className="text-sm font-bold text-purple-600">Required</span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <Alert className="border-purple-300 bg-purple-50 mb-4">
                <AlertDescription className="text-sm text-purple-900">
                  <strong>Important:</strong> You must rate all Soft KPIs (1-5 scale) and provide a specific example/justification for each. 
                  Submission will be blocked if any Soft KPI is incomplete.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                {softKPISelfRatings.map((rating, idx) => {
                  const kpiData = softKPIMaster.kpis.find(k => k.id === rating.kpiId);
                  if (!kpiData) return null;
                  
                  const hasRating = rating.rating !== null && rating.rating !== undefined;
                  const hasExample = rating.example && rating.example.trim() !== '';
                  const isComplete = hasRating && hasExample;

                  return (
                    <div 
                      key={rating.kpiId} 
                      className={`border-2 rounded-lg p-4 ${
                        isComplete ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-600">#{idx + 1}</span>
                            <h4 className="text-base font-bold text-gray-900">{kpiData.name}</h4>
                            <span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded">
                              {kpiData.weightage}%
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mt-1 ml-8">{kpiData.description}</p>
                        </div>
                        {isComplete ? (
                          <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded">
                            ✓ Complete
                          </span>
                        ) : (
                          <span className="ml-2 px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded">
                            ⚠ Required
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 ml-8">
                        <div>
                          <Label className="text-sm font-medium">
                            Your Rating <span className="text-red-600">*</span>
                          </Label>
                          <Select 
                            value={rating.rating?.toString() || ''} 
                            onValueChange={(val) => handleSoftKPIRatingChange(rating.kpiId, val)}
                          >
                            <SelectTrigger className="h-9 mt-1">
                              <SelectValue placeholder="Select rating (1-5)" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1 - Needs Improvement</SelectItem>
                              <SelectItem value="2">2 - Below Expectations</SelectItem>
                              <SelectItem value="3">3 - Meets Expectations</SelectItem>
                              <SelectItem value="4">4 - Exceeds Expectations</SelectItem>
                              <SelectItem value="5">5 - Outstanding</SelectItem>
                            </SelectContent>
                          </Select>
                          {!hasRating && (
                            <p className="text-xs text-red-600 mt-1">⚠ Rating is required</p>
                          )}
                        </div>

                        <div>
                          <Label className="text-sm font-medium">
                            Example / Justification <span className="text-red-600">*</span>
                          </Label>
                          <Textarea
                            rows={3}
                            placeholder="Provide a specific example of how you demonstrate this value in your work..."
                            className="text-sm mt-1"
                            value={rating.example}
                            onChange={(e) => handleSoftKPIExampleChange(rating.kpiId, e.target.value)}
                          />
                          {!hasExample && (
                            <p className="text-xs text-red-600 mt-1">⚠ Example is required (minimum 10 characters)</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            {rating.example.length} characters
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary of completion */}
              <div className="mt-4 p-3 border rounded">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Soft KPI Completion Status:
                  </span>
                  <span className={`text-sm font-bold ${
                    softKPISelfRatings.every(r => r.rating && r.example && r.example.trim() !== '') 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {softKPISelfRatings.filter(r => r.rating && r.example && r.example.trim() !== '').length} / {softKPISelfRatings.length} Complete
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSubmitSelfAssessment}>
              <Send className="h-3 w-3 mr-1" />
              Submit Self-Assessment
            </Button>
          </div>
        </>
      )}

      {/* Submission Summary Modal */}
      <Dialog open={showSubmitSummary} onOpenChange={setShowSubmitSummary}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review Before Submission</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <Alert className="border-blue-300 bg-blue-50">
              <AlertDescription className="text-sm text-blue-800">
                Please review your goals before submitting to Reviewer 1. Once submitted, you cannot edit until approved or rejected.
              </AlertDescription>
            </Alert>

            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-3">
              <div className="border rounded p-3 bg-gray-50">
                <p className="text-xs text-gray-600">Total KRAs</p>
                <p className="text-2xl font-bold">{kras.length}</p>
              </div>
              <div className="border rounded p-3 bg-gray-50">
                <p className="text-xs text-gray-600">Total KPIs</p>
                <p className="text-2xl font-bold">
                  {kras.reduce((sum, kra) => sum + kra.kpis.length, 0)}
                </p>
              </div>
              <div className="border rounded p-3 bg-green-50">
                <p className="text-xs text-gray-600">Total Weightage</p>
                <p className="text-2xl font-bold text-green-600">{totalWeightage}%</p>
              </div>
              <div className="border rounded p-3 bg-gray-50">
                <p className="text-xs text-gray-600">Cycle</p>
                <p className="text-sm font-bold">{currentCycle?.name}</p>
              </div>
            </div>

            {/* KRA Details */}
            <div className="border rounded-lg">
              <div className="bg-gray-50 px-4 py-2 border-b">
                <h3 className="font-semibold text-sm">KRA Summary</h3>
              </div>
              <div className="p-4 space-y-4">
                {kras.map((kra, kraIdx) => (
                  <div key={kraIdx} className="border-l-4 border-blue-500 pl-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {kraIdx + 1}. {kra.kra}
                        </p>
                        {kra.description && (
                          <p className="text-xs text-gray-600 mt-1">{kra.description}</p>
                        )}
                      </div>
                      <span className="font-bold text-blue-600 ml-2">{kra.weightage}%</span>
                    </div>
                    
                    <div className="ml-3 space-y-1">
                      {kra.kpis.map((kpi, kpiIdx) => (
                        <div key={kpiIdx} className="text-sm">
                          <p className="font-medium text-gray-800">
                            {kpiIdx + 1}. {kpi.kpi} <span className="text-gray-600">({kpi.weightage}%)</span>
                          </p>
                          <p className="text-xs text-gray-600 ml-3">→ {kpi.target}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Checklist */}
            <div className="border rounded-lg p-4 bg-green-50">
              <h3 className="font-semibold text-sm mb-3 text-green-800">Submission Checklist</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Minimum 2 KRAs defined</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Total weightage equals 100%</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">All KRAs have descriptions</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">All KPIs have targets defined</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">KPI weightages match their KRA weightages</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowSubmitSummary(false)}>
                Cancel
              </Button>
              <Button onClick={confirmSubmitToReviewer}>
                <Send className="h-4 w-4 mr-2" />
                Confirm & Submit to Reviewer 1
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyGoals;
