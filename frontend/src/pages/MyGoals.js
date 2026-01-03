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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Plus, Edit, Trash2, Send, AlertCircle, CheckCircle, Clock, Upload, FileText, ChevronRight, Lock, Library } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const MyGoals = () => {
  const { goals, addGoal, updateGoal, submitGoal, currentUser, employees, cycles, reviews, addReview, updateReview, softKPIMaster, goalLibrary } = useApp();
  const [isAddKRAModalOpen, setIsAddKRAModalOpen] = useState(false);
  const [isGoalLibraryModalOpen, setIsGoalLibraryModalOpen] = useState(false);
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
  const [activeTab, setActiveTab] = useState('goals');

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
  const canSubmit = totalWeightage === 100 && kras.length >= 2 && kras.length <= 10; // KRA weightage must total 100%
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
    { id: 'self-assessment', label: 'Self-Assess' }
  ];

  const getPendingActions = () => {
    const actions = [];
    
    // Before submission
    if (!currentGoal || currentGoal.status === 'Draft') {
      if (kras.length < 2) actions.push('Add at least 2 KRAs (min required)');
      if (totalWeightage !== 100) actions.push(`Adjust KRA weightages to total 100% (currently ${totalWeightage}%)`);
      if (kras.length >= 2 && totalWeightage === 100) actions.push('Submit goals to Reviewer 1 for approval');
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
    
    if (totalWeightage !== 100) {
      toast({ title: 'Validation Error', description: `Total KRA weightage must be 100% (currently ${totalWeightage}%).`, variant: 'destructive' });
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

  // Goal Library: Auto-fill KRAs from library
  const handleAutoFillFromLibrary = (libraryEntry) => {
    const newKRAs = libraryEntry.kras.map(kra => ({
      ...kra,
      id: `KRA${Date.now()}_${Math.random()}`,
      status: 'Draft',
      autoFilled: true, // Flag to indicate this was auto-filled from Goal Library
      autoFilledFrom: `${libraryEntry.department} - ${libraryEntry.subDepartment} - ${libraryEntry.designation}` // Source info
    }));

    // Add all KRAs from library to current goals
    const updatedKRAs = [...kras, ...newKRAs];
    
    if (currentGoal) {
      updateGoal(currentGoal.id, { kras: updatedKRAs });
    } else {
      const newGoal = {
        id: `GOAL${Date.now()}`,
        employeeCode: currentUser.employeeCode,
        cycle: currentCycle.id,
        kras: updatedKRAs,
        status: 'Draft',
        createdAt: new Date().toISOString()
      };
      addGoal(newGoal);
      setCurrentGoal(newGoal);
    }

    setIsGoalLibraryModalOpen(false);
    toast({ 
      title: 'Success', 
      description: `Added ${newKRAs.length} KRAs from Goal Library. You can now edit them as needed.` 
    });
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
        softKPIReviewer1Ratings: [],
        softKPIReviewer2Ratings: [],
        softKPIReviewer3Ratings: [],
        softKPIReviewer4Ratings: [],
        reviewer1: { status: 'Pending' },
        reviewer2: { status: 'Not Started' },
        reviewer3: { status: 'Not Started' },
        reviewer4: { status: 'Not Started' }
      });
    }

    toast({ title: 'Success', description: 'Self-assessment submitted' });
  };

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{currentUser?.name}</h2>
            <p className="text-xs text-gray-600">{currentUser?.dept} - {currentUser?.subDept} | {currentUser?.employeeCode}</p>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold text-blue-600">{currentCycle?.name}</p>
            <p className="text-xs text-gray-600">{currentCycle?.period}</p>
          </div>
        </div>
      </div>

      {/* Compact Status Row with Reviewers */}
      <div className="grid grid-cols-4 gap-3">
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">KRAs</p>
          <div className="flex items-center justify-between">
            <p className="text-xl font-bold">{kras.length}</p>
            <StatusBadge status={currentGoal?.status || 'Draft'} />
          </div>
        </div>
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">Self-Rating</p>
          <p className="text-xl font-bold">{myReview?.selfRating ? `${myReview.selfRating}/5` : '-'}</p>
        </div>
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">Progress</p>
          <p className="text-xl font-bold">{progress}%</p>
        </div>
        <div className="border rounded p-3 bg-white">
          <p className="text-xs text-gray-600 mb-1">Reviewers</p>
          <div className="flex gap-1 flex-wrap mt-1">
            {reviewers.map((r, idx) => (
              <div key={idx} className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">
                <span className="font-semibold">{r.role}:</span> {r.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KRA Table */}
      <Card>
        <CardHeader className="py-2 bg-blue-50 border-b border-blue-600">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-base text-blue-900">
                Role / Profile KRAs
              </CardTitle>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs ${kras.length >= 2 && kras.length <= 10 ? 'text-green-600' : 'text-orange-600'}`}>
                {kras.length}/10 KRAs
              </span>
            </div>
          </div>
        </CardHeader>
        <CardHeader className="py-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-base">
              KRAs & KPIs 
              {currentGoal?.status === 'Approved' && (
                <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                  Approved
                </span>
              )}
            </CardTitle>
            <div className="flex gap-2">
              {currentGoal?.status === 'Approved' ? null : (!currentGoal || currentGoal.status === 'Draft' || currentGoal.status === 'Rejected') && (
                <>
                  {/* Goal Library Button */}
                  <Dialog open={isGoalLibraryModalOpen} onOpenChange={setIsGoalLibraryModalOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Library className="h-3 w-3 mr-1" />
                        Goal Library
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Goal Library - Auto-fill KRAs</DialogTitle>
                        <p className="text-sm text-gray-600">Select pre-defined KRAs based on your role</p>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        {/* Edit Flexibility Notice */}
                        <Alert className="border-green-300 bg-green-50">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <AlertDescription className="text-sm text-green-800">
                            <strong>Full Edit Flexibility:</strong> After auto-fill, you can freely edit targets, weightages, add/remove KRAs or KPIs. 
                            Auto-filled goals behave exactly like manually created goals.
                          </AlertDescription>
                        </Alert>

                        {/* User's Current Role Info */}
                        <div className="bg-blue-50 border border-blue-200 rounded p-3">
                          <Label className="text-sm font-semibold text-blue-900 block mb-1">Your Role</Label>
                          <div className="text-sm text-blue-800">
                            <p><strong>Department:</strong> {currentUser.dept}</p>
                            <p><strong>Sub-Department:</strong> {currentUser.subDept}</p>
                            <p><strong>Designation:</strong> {currentUser.designation}</p>
                          </div>
                        </div>

                        {/* Available Goal Library Templates */}
                        <div className="space-y-3">
                          {goalLibrary
                            .filter(lib => 
                              lib.department === currentUser.dept &&
                              lib.subDepartment === currentUser.subDept &&
                              lib.designation === currentUser.designation &&
                              lib.isActive
                            )
                            .map(lib => (
                              <Card key={lib.id} className="border-2 border-purple-200">
                                <CardHeader className="bg-purple-50 py-3">
                                  <CardTitle className="text-base">
                                    {lib.department} - {lib.subDepartment} - {lib.designation}
                                  </CardTitle>
                                  <p className="text-xs text-gray-600">{lib.kras.length} KRAs available</p>
                                </CardHeader>
                                <CardContent className="pt-3">
                                  <div className="space-y-2 mb-3">
                                    {lib.kras.map((kra, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
                                        <div className="flex-1">
                                          <p className="text-sm font-semibold text-gray-900">
                                            {idx + 1}. {kra.kra} ({kra.weightage}%)
                                          </p>
                                          <p className="text-xs text-gray-600">{kra.description}</p>
                                          <p className="text-xs text-gray-500 mt-1">
                                            <strong>Target:</strong> {kra.target}
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <Button 
                                    onClick={() => handleAutoFillFromLibrary(lib)}
                                    className="w-full"
                                  >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add These {lib.kras.length} KRAs
                                  </Button>
                                </CardContent>
                              </Card>
                            ))}

                          {/* No templates found */}
                          {goalLibrary.filter(lib => 
                            lib.department === currentUser.dept &&
                            lib.subDepartment === currentUser.subDept &&
                            lib.designation === currentUser.designation &&
                            lib.isActive
                          ).length === 0 && (
                            <Alert className="border-orange-300 bg-orange-50">
                              <AlertCircle className="h-4 w-4 text-orange-600" />
                              <AlertDescription className="text-sm text-orange-800">
                                <strong>No templates available</strong> for your role ({currentUser.dept} - {currentUser.subDept} - {currentUser.designation}). 
                                Please add KRAs manually or contact HR to create a template.
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>

                        <div className="flex gap-2 pt-2 border-t">
                          <Button variant="outline" onClick={() => setIsGoalLibraryModalOpen(false)}>
                            Close
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {/* Manual Add KRA Button */}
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
                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{kra.kra}</p>
                            {kra.description && <p className="text-xs text-gray-600 mt-1">{kra.description}</p>}
                            {kra.autoFilled && (
                              <div className="mt-1.5">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700 border border-purple-300">
                                  <Library className="h-3 w-3 mr-1" />
                                  Auto-filled from Goal Library
                                </span>
                                {kra.autoFilledFrom && (
                                  <p className="text-xs text-gray-500 mt-1 italic">Source: {kra.autoFilledFrom}</p>
                                )}
                              </div>
                            )}
                            {kra.status === 'Rejected' && kra.rejectionReason && (
                              <p className="text-xs text-red-600 mt-1 italic">Rejected: {kra.rejectionReason}</p>
                            )}
                          </div>
                        </div>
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

      {/* Message when goals are approved - REMOVED to declutter */}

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
