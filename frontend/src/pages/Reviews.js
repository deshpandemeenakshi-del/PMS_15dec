import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { AlertCircle, Send, Lock, CheckCircle, FileText, Upload } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const Reviews = () => {
  const { reviews, updateReview, addReview, currentUser, currentRole, goals, cycles, softKPIMaster } = useApp();
  const [selectedReview, setSelectedReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [activeTab, setActiveTab] = useState('approved-kras');
  
  // Validation state - only show warnings after submit attempt
  const [showValidation, setShowValidation] = useState(false);
  
  // Self-assessment overall state (for old UI compatibility)
  const [selfAssessment, setSelfAssessment] = useState({
    rating: '',
    summary: '',
    evidence: []
  });
  
  // Individual KRA ratings state
  const [kraRatings, setKraRatings] = useState([]);
  
  // Soft KPI ratings state
  const [softKPISelfRatings, setSoftKPISelfRatings] = useState([]);
  
  // Reviewer Soft KPI ratings state
  const [reviewerSoftKPIRatings, setReviewerSoftKPIRatings] = useState([]);

  // Get current cycle and goal
  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoal = goals.find(g => g.employeeCode === currentUser.employeeCode && g.cycle === currentCycle?.id);
  const myReview = reviews.find(r => r.employeeCode === currentUser.employeeCode && r.cycle === currentCycle?.id);

  // Initialize individual KRA ratings from goal
  useEffect(() => {
    if (myGoal && myGoal.kras) {
      const initialKraRatings = myGoal.kras.map(kra => ({
        kraId: kra.id,
        kraTitle: kra.kra,
        rating: null,
        achievement: '',
        documents: []
      }));
      setKraRatings(initialKraRatings);
    }
  }, [myGoal]);

  // Initialize Soft KPI ratings
  useEffect(() => {
    if (myReview && myReview.softKPISelfRatings && myReview.softKPISelfRatings.length > 0) {
      setSoftKPISelfRatings(myReview.softKPISelfRatings);
    } else if (softKPIMaster && softKPIMaster.kpis) {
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

  // Initialize reviewer Soft KPI ratings when review is selected
  useEffect(() => {
    if (selectedReview && currentRole !== 'Employee' && softKPIMaster && softKPIMaster.kpis) {
      const reviewerKey = currentRole.toLowerCase().replace(' ', '');
      const softKPIReviewerKey = `softKPI${reviewerKey.charAt(0).toUpperCase() + reviewerKey.slice(1)}Ratings`;
      
      // Check if reviewer has already rated
      if (selectedReview[softKPIReviewerKey] && selectedReview[softKPIReviewerKey].length > 0) {
        setReviewerSoftKPIRatings(selectedReview[softKPIReviewerKey]);
      } else {
        // Initialize from employee's self-ratings
        const initialRatings = (selectedReview.softKPISelfRatings || []).map(selfRating => ({
          kpiId: selfRating.kpiId,
          kpiName: selfRating.kpiName,
          rating: null,
          remarks: ''
        }));
        setReviewerSoftKPIRatings(initialRatings);
      }
    }
  }, [selectedReview, currentRole, softKPIMaster]);

  // Handlers for Soft KPI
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

  // Handlers for Reviewer Soft KPI ratings
  const handleReviewerSoftKPIRatingChange = (kpiId, rating) => {
    setReviewerSoftKPIRatings(prev => 
      prev.map(item => 
        item.kpiId === kpiId ? { ...item, rating: parseInt(rating) } : item
      )
    );
  };

  const handleReviewerSoftKPIRemarksChange = (kpiId, remarks) => {
    setReviewerSoftKPIRatings(prev => 
      prev.map(item => 
        item.kpiId === kpiId ? { ...item, remarks } : item
      )
    );
  };

  // Handlers for individual KRA ratings
  const handleKRARatingChange = (kraId, rating) => {
    setKraRatings(prev =>
      prev.map(item =>
        item.kraId === kraId ? { ...item, rating: parseInt(rating) } : item
      )
    );
  };

  const handleKRAAchievementChange = (kraId, achievement) => {
    setKraRatings(prev =>
      prev.map(item =>
        item.kraId === kraId ? { ...item, achievement } : item
      )
    );
  };

  // Comprehensive validation for Assessment submission
  const validateAssessmentCompletion = () => {
    const validation = {
      kraSection: {
        isComplete: false,
        issues: []
      },
      softKPISection: {
        isComplete: false,
        issues: []
      }
    };

    // KRA Section Validation (60% contribution)
    const incompleteKRAs = kraRatings.filter(kra => !kra.rating || !kra.achievement || kra.achievement.trim() === '');
    
    if (incompleteKRAs.length > 0) {
      validation.kraSection.issues.push(`${incompleteKRAs.length} KRA(s) not completed`);
    }

    // Check KRA internal weightage (should total to 60%)
    const kraWeightageTotal = myGoal.kras.reduce((sum, kra) => sum + (kra.weightage || 0), 0);
    if (kraWeightageTotal !== 60) {
      validation.kraSection.issues.push(`KRA weightage is ${kraWeightageTotal}% (should be 60%)`);
    }

    // KRA section is complete if no issues
    validation.kraSection.isComplete = validation.kraSection.issues.length === 0;

    // Soft KPI Section Validation (40% contribution)
    const incompleteSoftKPIs = softKPISelfRatings.filter(rating => 
      !rating.rating || !rating.example || rating.example.trim() === '' || rating.example.length < 10
    );
    
    if (incompleteSoftKPIs.length > 0) {
      validation.softKPISection.issues.push(`${incompleteSoftKPIs.length} Soft KPI(s) not completed`);
    }

    // Check Soft KPI internal weightage (should total to 100% internally, represents 40% of final score)
    const softKPIWeightageTotal = softKPIMaster.kpis
      .filter(kpi => kpi.isActive)
      .reduce((sum, kpi) => sum + (kpi.weightage || 0), 0);
    
    if (softKPIWeightageTotal !== 100) {
      validation.softKPISection.issues.push(`Soft KPI weightage is ${softKPIWeightageTotal}% (should be 100%)`);
    }

    // Soft KPI section is complete if no issues
    validation.softKPISection.isComplete = validation.softKPISection.issues.length === 0;

    // Overall assessment is complete only if BOTH sections are complete
    validation.isComplete = validation.kraSection.isComplete && validation.softKPISection.isComplete;

    return validation;
  };

  const handleSubmitSelfAssessment = () => {
    // Show validation messages
    setShowValidation(true);
    
    // Comprehensive validation
    const validation = validateAssessmentCompletion();

    if (!validation.isComplete) {
      const errorMessages = [];
      
      if (!validation.kraSection.isComplete) {
        errorMessages.push('KRA Section Issues: ' + validation.kraSection.issues.join(', '));
      }
      
      if (!validation.softKPISection.isComplete) {
        errorMessages.push('Soft KPI Section Issues: ' + validation.softKPISection.issues.join(', '));
      }

      toast({ 
        title: 'Assessment Incomplete', 
        description: errorMessages.join(' | '),
        variant: 'destructive' 
      });
      return;
    }

    // Validate all KRAs are rated
    const incompleteKRAs = kraRatings.filter(kra => !kra.rating || !kra.achievement || kra.achievement.trim() === '');
    
    if (incompleteKRAs.length > 0) {
      const missingKRAs = incompleteKRAs.map(k => k.kraTitle).join(', ');
      toast({ 
        title: 'KRAs Incomplete', 
        description: `Please provide ratings and achievements for all KRAs. Missing: ${missingKRAs}`,
        variant: 'destructive' 
      });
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

    // Calculate overall KRA rating (average of individual KRA ratings)
    const avgKRArating = kraRatings.reduce((sum, kra) => sum + kra.rating, 0) / kraRatings.length;

    if (myReview) {
      updateReview(myReview.id, {
        selfRating: Math.round(avgKRArating),
        selfRemarks: 'Completed individual KRA assessments',
        kraRatings: kraRatings,
        softKPISelfRatings: softKPISelfRatings
      });
    } else {
      addReview({
        goalId: myGoal.id,
        employeeCode: currentUser.employeeCode,
        cycle: currentCycle.id,
        selfRating: Math.round(avgKRArating),
        selfRemarks: 'Completed individual KRA assessments',
        kraRatings: kraRatings,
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

    toast({ title: 'Success', description: 'Self-assessment submitted successfully' });
    setShowValidation(false); // Reset validation state
  };

  const relevantReviews = currentRole === 'Employee'
    ? reviews.filter(r => r.employeeCode === currentUser.employeeCode)
    : reviews.filter(r => {
        const reviewerKey = currentRole.toLowerCase().replace(' ', '');
        return r[reviewerKey]?.status === 'Pending';
      });

  const handleReviewerSubmit = (reviewId) => {
    // Show validation messages
    setShowValidation(true);
    
    // Validate Soft KPI ratings
    const incompleteSoftKPIs = reviewerSoftKPIRatings.filter(rating => 
      !rating.rating || !rating.remarks || rating.remarks.trim() === ''
    );

    if (incompleteSoftKPIs.length > 0) {
      const missingItems = incompleteSoftKPIs.map(r => r.kpiName).join(', ');
      toast({ 
        title: 'Soft KPIs Incomplete', 
        description: `Please provide ratings and remarks for all Soft KPIs. Missing: ${missingItems}`,
        variant: 'destructive' 
      });
      return;
    }

    const reviewerKey = currentRole.toLowerCase().replace(' ', '');
    const nextReviewerKey = `reviewer${parseInt(reviewerKey.replace('reviewer', '')) + 1}`;
    
    // Prepare Soft KPI reviewer ratings field name
    const softKPIReviewerKey = `softKPI${reviewerKey.charAt(0).toUpperCase() + reviewerKey.slice(1)}Ratings`;
    
    updateReview(reviewId, {
      [reviewerKey]: {
        rating,
        remarks,
        status: 'Completed',
        reviewedAt: new Date().toISOString()
      },
      [softKPIReviewerKey]: reviewerSoftKPIRatings,
      [nextReviewerKey]: selectedReview[nextReviewerKey] 
        ? { ...selectedReview[nextReviewerKey], status: 'Pending' }
        : undefined
    });
    
    setSelectedReview(null);
    setRating(0);
    setRemarks('');
    setReviewerSoftKPIRatings([]);
    setShowValidation(false); // Reset validation state
    toast({ title: 'Success', description: 'Assessment submitted successfully' });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Performance Assessment</h2>

      {/* Employee View - Self Assessment */}
      {currentRole === 'Employee' && (
        <>
          {!myGoal || myGoal.status !== 'Approved' ? (
            <Alert className="border-orange-300 bg-orange-50">
              <Lock className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-sm text-orange-800">
                <strong>Assessment Locked</strong> - Goals must be approved first. Current Status: {myGoal?.status || 'Not Submitted'}
              </AlertDescription>
            </Alert>
          ) : (
            <Tabs value={activeTab} onValueChange={(val) => {
              setActiveTab(val);
              setShowValidation(false); // Reset validation when switching tabs
            }} className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-md">
                <TabsTrigger value="approved-kras">
                  <FileText className="h-4 w-4 mr-2" />
                  KRA Assessment
                </TabsTrigger>
                <TabsTrigger value="self-assessment">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Soft KPI Assessment
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: Approved KRAs - Read Only */}
              <TabsContent value="approved-kras" className="mt-3 space-y-3">
                <Card>
                  <CardHeader className="bg-blue-50 border-b border-blue-600 py-2">
                    <CardTitle className="text-base text-blue-900">Role KRA Self-Assessment</CardTitle>
                    <p className="text-xs text-blue-700 mt-0.5">Rate each KRA individually and provide achievement details</p>
                  </CardHeader>
                  <CardContent className="pt-3">
                    <div className="space-y-3">
                      {myGoal.kras && myGoal.kras.map((kra, idx) => {
                        const kraRating = kraRatings.find(r => r.kraId === kra.id);
                        const hasRating = kraRating && kraRating.rating;
                        const hasAchievement = kraRating && kraRating.achievement && kraRating.achievement.trim() !== '';
                        const isComplete = hasRating && hasAchievement;

                        return (
                          <Card key={kra.id} className="border-2 border-gray-200 bg-white">
                            <CardHeader className="bg-gray-50 py-3">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <CardTitle className="text-base font-bold text-gray-900">
                                    {idx + 1}. {kra.kra}
                                  </CardTitle>
                                  <p className="text-sm text-gray-600 mt-1">{kra.description}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-semibold rounded">
                                    {kra.weightage}%
                                  </span>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-3 space-y-4">
                              {/* Rating Section */}
                              <div className="bg-white p-4 rounded border-2 border-blue-200">
                                <Label className="text-sm font-semibold text-gray-900 mb-2 block">
                                  Your Self-Rating <span className="text-red-600">*</span>
                                </Label>
                                
                                {/* Rating Buttons 1-5 with Labels */}
                                <div className="flex gap-3 mb-4">
                                  {[
                                    { val: 1, label: 'Below Average' },
                                    { val: 2, label: 'Average' },
                                    { val: 3, label: 'Good' },
                                    { val: 4, label: 'Very Good' },
                                    { val: 5, label: 'Excellent' }
                                  ].map(({ val, label }) => (
                                    <div key={val} className="flex flex-col items-center">
                                      <Button
                                        type="button"
                                        variant={kraRating?.rating === val ? 'default' : 'outline'}
                                        className={`w-14 h-14 rounded-full text-lg font-bold ${
                                          kraRating?.rating === val 
                                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                            : 'hover:bg-blue-100 hover:border-blue-400'
                                        }`}
                                        onClick={() => handleKRARatingChange(kra.id, val)}
                                      >
                                        {val}
                                      </Button>
                                      <span className="text-xs text-gray-600 mt-1 text-center leading-tight">
                                        {label}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                {showValidation && !hasRating && (
                                  <p className="text-xs text-red-600 mb-2">⚠ Rating is required</p>
                                )}

                                {/* Achievement / Comments */}
                                <div className="mb-3">
                                  <Label className="text-sm font-medium text-gray-900 mb-1 block">
                                    Achievement / Comments <span className="text-red-600">*</span>
                                  </Label>
                                  <Textarea
                                    rows={4}
                                    placeholder="Describe what you achieved for this KRA, challenges faced, and outcomes..."
                                    className="text-sm"
                                    value={kraRating?.achievement || ''}
                                    onChange={(e) => handleKRAAchievementChange(kra.id, e.target.value)}
                                  />
                                  {showValidation && !hasAchievement && (
                                    <p className="text-xs text-red-600 mt-1">⚠ Achievement description is required</p>
                                  )}
                                  <p className="text-xs text-gray-500 mt-1">
                                    {kraRating?.achievement?.length || 0} characters
                                  </p>
                                </div>

                                {/* Supporting Documents */}
                                <div>
                                  <Label className="text-sm font-medium text-gray-900 mb-1 block">
                                    Supporting Documents (Optional)
                                  </Label>
                                  <Input 
                                    type="file" 
                                    accept=".xlsx,.xls,.doc,.docx,.pdf"
                                    className="text-sm"
                                    multiple
                                  />
                                  <p className="text-xs text-gray-500 mt-1">
                                    Upload Excel, Word, or PDF files
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>

                    <Alert className="mt-3 border-blue-300 bg-blue-50 py-2">
                      <CheckCircle className="h-3 w-3 text-blue-600" />
                      <AlertDescription className="text-xs text-blue-800">
                        <strong>Progress:</strong> {kraRatings.filter(r => r.rating && r.achievement && r.achievement.trim() !== '').length} / {myGoal.kras.length} KRAs completed
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tab 2: Self-Assessment Forms */}
              <TabsContent value="self-assessment" className="mt-3 space-y-3">
              
              {/* Soft KPI Self-Assessment */}
              <Card>
                <CardHeader className="py-2 bg-purple-50 border-b border-purple-600">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-base text-purple-900">Soft KPI Self-Assessment</CardTitle>
                      <p className="text-xs text-purple-700 mt-0.5">Rate and provide examples for all Soft KPIs</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-3">
                  <div className="space-y-3">
                    {softKPISelfRatings.map((rating, idx) => {
                      const kpiData = softKPIMaster.kpis.find(k => k.id === rating.kpiId);
                      if (!kpiData) return null;
                      
                      const hasRating = rating.rating !== null && rating.rating !== undefined;
                      const hasExample = rating.example && rating.example.trim() !== '';
                      const isComplete = hasRating && hasExample;

                      return (
                        <div 
                          key={rating.kpiId} 
                          className="border rounded-lg p-4 bg-white"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-base font-bold text-gray-900">{kpiData.name}</h4>
                                <span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded">
                                  {kpiData.weightage}%
                                </span>
                              </div>
                              <p className="text-sm text-gray-700 mt-1">{kpiData.description}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                            <div>
                              <Label className="text-sm font-medium">
                                Your Rating <span className="text-red-600">*</span>
                              </Label>
                              
                              {/* Rating Buttons 1-5 with Labels */}
                              <div className="flex gap-3 mb-2 mt-2">
                                {[
                                  { val: 1, label: 'Below Average' },
                                  { val: 2, label: 'Average' },
                                  { val: 3, label: 'Good' },
                                  { val: 4, label: 'Very Good' },
                                  { val: 5, label: 'Excellent' }
                                ].map(({ val, label }) => (
                                  <div key={val} className="flex flex-col items-center">
                                    <Button
                                      type="button"
                                      variant={rating.rating === val ? 'default' : 'outline'}
                                      className={`w-14 h-14 rounded-full text-lg font-bold ${
                                        rating.rating === val 
                                          ? 'bg-purple-600 text-white hover:bg-purple-700' 
                                          : 'hover:bg-purple-100 hover:border-purple-400'
                                      }`}
                                      onClick={() => handleSoftKPIRatingChange(rating.kpiId, val)}
                                    >
                                      {val}
                                    </Button>
                                    <span className="text-xs text-gray-600 mt-1 text-center leading-tight">
                                      {label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {showValidation && !hasRating && (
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
                              {showValidation && !hasExample && (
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

              {/* Submit Button with Validation */}
              <div className="space-y-3">
                {/* Validation Summary */}
                {(() => {
                  const validation = validateAssessmentCompletion();
                  const hasIssues = !validation.isComplete;
                  
                  return hasIssues ? (
                    <Alert className="border-red-300 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-sm text-red-800">
                        <strong>Assessment Incomplete</strong>
                        <p className="mt-2">Assessment can be submitted only when both KRA and Soft KPI sections are fully completed.</p>
                        
                        {!validation.kraSection.isComplete && (
                          <div className="mt-2">
                            <strong>KRA Section (60%):</strong>
                            <ul className="list-disc ml-5 mt-1">
                              {validation.kraSection.issues.map((issue, idx) => (
                                <li key={idx}>{issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {!validation.softKPISection.isComplete && (
                          <div className="mt-2">
                            <strong>Soft KPI Section (40%):</strong>
                            <ul className="list-disc ml-5 mt-1">
                              {validation.softKPISection.issues.map((issue, idx) => (
                                <li key={idx}>{issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Alert className="border-green-300 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-sm text-green-800">
                        <strong>Assessment Ready</strong>
                        <p className="mt-1">Both KRA and Soft KPI sections are complete. You can now submit your assessment.</p>
                      </AlertDescription>
                    </Alert>
                  );
                })()}

                {/* Submit Button */}
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    onClick={handleSubmitSelfAssessment}
                    disabled={!validateAssessmentCompletion().isComplete}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Submit Self-Assessment
                  </Button>
                </div>

                {/* Calculation Note */}
                <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded border">
                  <strong>Final Score Calculation:</strong>
                  <p className="mt-1">
                    Your final score will be calculated as: <strong>(KRA Score × 60%) + (Soft KPI Score × 40%)</strong>
                  </p>
                  <p className="mt-1">
                    • KRA Section contributes 60% to final score (internal weightage: 60%)
                  </p>
                  <p>
                    • Soft KPI Section contributes 40% to final score (internal weightage: 100%)
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          )}
        </>
      )}

      {/* Manager/Reviewer View - Existing review list */}
      {currentRole !== 'Employee' && !selectedReview && (
        <Card>
          <CardHeader>
            <CardTitle>{currentRole === 'Employee' ? 'My Assessments' : 'Pending Assessments'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {relevantReviews.map(review => (
                <div key={review.id} className="border p-4 rounded-lg hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold">{review.employeeCode} - {review.cycle}</h4>
                      <p className="text-sm text-gray-600">Assessment ID: {review.id}</p>
                    </div>
                    <StatusBadge status={review.finalStatus} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                    <div>
                      <span className="text-gray-600">Self Assessment:</span>
                      <StatusBadge status={review.selfRating ? 'Completed' : 'Pending'} />
                    </div>
                    <div>
                      <span className="text-gray-600">Reviewer 1:</span>
                      <StatusBadge status={review.reviewer1.status} />
                    </div>
                    <div>
                      <span className="text-gray-600">Reviewer 2:</span>
                      <StatusBadge status={review.reviewer2.status} />
                    </div>
                    <div>
                      <span className="text-gray-600">Reviewer 3:</span>
                      <StatusBadge status={review.reviewer3.status} />
                    </div>
                  </div>
                  
                  <Button onClick={() => setSelectedReview(review)}>
                    {currentRole === 'Employee' ? 'View/Complete' : 'Review'}
                  </Button>
                </div>
              ))}
              {relevantReviews.length === 0 && (
                <p className="text-center text-gray-500 py-8">No reviews found</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manager Review Detail - When a review is selected */}
      {currentRole !== 'Employee' && selectedReview && (
        <div className="space-y-3">
          <Card>
            <CardHeader className="py-2">
              <CardTitle className="text-lg">Assessment for {selectedReview.employeeCode}</CardTitle>
              <p className="text-xs text-gray-600">Review employee's performance on KRAs and Soft KPIs</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* KRA Overall Rating */}
              <div className="border border-blue-200 rounded-lg p-3 bg-blue-50">
                <h3 className="text-base font-semibold text-blue-900 mb-2">Role KRA Rating</h3>
                <div className="bg-white rounded p-3 space-y-2">
                  <div>
                    <Label className="text-sm font-medium">Employee Self-Rating: <span className="text-blue-600 font-bold">{selectedReview.selfRating || 'Not provided'}/5</span></Label>
                    {selectedReview.selfRemarks && (
                      <p className="text-sm text-gray-600 mt-1">Employee Remarks: {selectedReview.selfRemarks}</p>
                    )}
                  </div>
                  
                  {/* Display individual KRA ratings from employee */}
                  {selectedReview.kraRatings && selectedReview.kraRatings.length > 0 && (
                    <div className="mt-3 border-t pt-3">
                      <Label className="text-sm font-semibold text-gray-700 mb-2 block">Individual KRA Ratings</Label>
                      <div className="space-y-2">
                        {selectedReview.kraRatings.map((kra, idx) => (
                          <div key={kra.kraId} className="bg-gray-50 p-3 rounded">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{idx + 1}. {kra.kraTitle}</p>
                                <p className="text-xs text-gray-600 mt-1">{kra.achievement}</p>
                              </div>
                              <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-700 font-bold rounded">
                                {kra.rating}/5
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-3 mt-3">
                    <Label className="text-sm font-medium mb-2 block">Your Overall KRA Rating (1-5) <span className="text-red-600">*</span></Label>
                    <div className="flex gap-3">
                      {[
                        { val: 1, label: 'Below Average' },
                        { val: 2, label: 'Average' },
                        { val: 3, label: 'Good' },
                        { val: 4, label: 'Very Good' },
                        { val: 5, label: 'Excellent' }
                      ].map(({ val, label }) => (
                        <div key={val} className="flex flex-col items-center">
                          <Button
                            variant={rating === val ? 'default' : 'outline'}
                            onClick={() => setRating(val)}
                            className={`w-12 h-12 rounded-full text-base font-bold ${
                              rating === val 
                                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                : 'hover:bg-blue-100 hover:border-blue-400'
                            }`}
                          >
                            {val}
                          </Button>
                          <span className="text-xs text-gray-600 mt-1 text-center leading-tight">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Overall Remarks on KRAs <span className="text-red-600">*</span></Label>
                    <Textarea
                      rows={4}
                      placeholder="Enter your detailed feedback on employee's KRA performance..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Soft KPI Ratings */}
              <div className="border border-purple-200 rounded-lg p-3 bg-purple-50">
                <h3 className="text-base font-semibold text-purple-900 mb-2">Soft KPI Rating</h3>
                <p className="text-xs text-purple-700 mb-3">Rate each Soft KPI based on employee's demonstration of organizational values</p>
                
                {reviewerSoftKPIRatings.length === 0 ? (
                  <Alert className="border-orange-300 bg-orange-50 py-2">
                    <AlertCircle className="h-3 w-3 text-orange-600" />
                    <AlertDescription className="text-xs text-orange-800">
                      Employee has not completed Soft KPI self-assessment yet.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-3">
                    {reviewerSoftKPIRatings.map((rating, idx) => {
                      const kpiData = softKPIMaster.kpis.find(k => k.id === rating.kpiId);
                      const selfRating = selectedReview.softKPISelfRatings?.find(sr => sr.kpiId === rating.kpiId);
                      const hasRating = rating.rating !== null && rating.rating !== undefined;
                      const hasRemarks = rating.remarks && rating.remarks.trim() !== '';
                      const isComplete = hasRating && hasRemarks;

                      return (
                        <div 
                          key={rating.kpiId} 
                          className="bg-white border rounded-lg p-4"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-base font-bold text-gray-900">{kpiData?.name || rating.kpiName}</h4>
                                <span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded">
                                  {kpiData?.weightage}%
                                </span>
                              </div>
                              <p className="text-sm text-gray-700 mt-1">{kpiData?.description}</p>
                            </div>
                          </div>

                          {/* Employee's Self-Rating */}
                          {selfRating && (
                            <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded">
                              <div className="flex items-center justify-between mb-2">
                                <Label className="text-sm font-medium text-blue-900">Employee Self-Rating</Label>
                                <span className="px-3 py-1 bg-blue-600 text-white font-bold rounded">
                                  {selfRating.rating}/5
                                </span>
                              </div>
                              <p className="text-sm text-gray-700">
                                <span className="font-medium">Example: </span>{selfRating.example}
                              </p>
                            </div>
                          )}

                          {/* Reviewer's Rating */}
                          <div className="space-y-3">
                            <div>
                              <Label className="text-sm font-medium">
                                Your Rating <span className="text-red-600">*</span>
                              </Label>
                              <div className="flex gap-3 mt-2">
                                {[
                                  { val: 1, label: 'Below Average' },
                                  { val: 2, label: 'Average' },
                                  { val: 3, label: 'Good' },
                                  { val: 4, label: 'Very Good' },
                                  { val: 5, label: 'Excellent' }
                                ].map(({ val, label }) => (
                                  <div key={val} className="flex flex-col items-center">
                                    <Button
                                      type="button"
                                      variant={rating.rating === val ? 'default' : 'outline'}
                                      className={`w-12 h-12 rounded-full text-lg font-bold ${
                                        rating.rating === val 
                                          ? 'bg-purple-600 text-white hover:bg-purple-700' 
                                          : 'hover:bg-purple-100 hover:border-purple-400'
                                      }`}
                                      onClick={() => handleReviewerSoftKPIRatingChange(rating.kpiId, val)}
                                    >
                                      {val}
                                    </Button>
                                    <span className="text-xs text-gray-600 mt-1 text-center leading-tight">
                                      {label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {showValidation && !hasRating && (
                                <p className="text-xs text-red-600 mt-1">⚠ Rating is required</p>
                              )}
                            </div>

                            <div>
                              <Label className="text-sm font-medium">
                                Your Remarks <span className="text-red-600">*</span>
                              </Label>
                              <Textarea
                                rows={3}
                                placeholder="Provide your assessment and justification for this rating..."
                                className="text-sm mt-1"
                                value={rating.remarks}
                                onChange={(e) => handleReviewerSoftKPIRemarksChange(rating.kpiId, e.target.value)}
                              />
                              {showValidation && !hasRemarks && (
                                <p className="text-xs text-red-600 mt-1">⚠ Remarks are required</p>
                              )}
                              <p className="text-xs text-gray-500 mt-1">
                                {rating.remarks?.length || 0} characters
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Completion Status */}
                    <div className="p-3 border-2 rounded bg-white">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          Soft KPI Review Completion:
                        </span>
                        <span className={`text-sm font-bold ${
                          reviewerSoftKPIRatings.every(r => r.rating && r.remarks && r.remarks.trim() !== '') 
                            ? 'text-green-600' 
                            : 'text-red-600'
                        }`}>
                          {reviewerSoftKPIRatings.filter(r => r.rating && r.remarks && r.remarks.trim() !== '').length} / {reviewerSoftKPIRatings.length} Complete
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Actions */}
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  onClick={() => handleReviewerSubmit(selectedReview.id)}
                  disabled={!rating || !remarks || reviewerSoftKPIRatings.some(r => !r.rating || !r.remarks)}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Submit Assessment
                </Button>
                <Button variant="outline" onClick={() => {
                  setSelectedReview(null);
                  setRating(0);
                  setRemarks('');
                  setReviewerSoftKPIRatings([]);
                  setShowValidation(false);
                }}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Reviews;
