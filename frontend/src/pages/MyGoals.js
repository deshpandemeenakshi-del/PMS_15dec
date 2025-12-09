import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Plus, Trash2, Send, AlertCircle, Users } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const MyGoals = () => {
  const { goals, addGoal, updateGoal, submitGoal, currentUser, employees, cycles } = useApp();
  const [activeTab, setActiveTab] = useState('current');
  const [editingGoal, setEditingGoal] = useState(null);
  const [kras, setKras] = useState([{ kra: '', weightage: 0, kpis: [{ kpi: '', target: '', weightage: 0 }] }]);
  const [validationErrors, setValidationErrors] = useState([]);

  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoals = goals.filter(g => g.employeeCode === currentUser.employeeCode);
  const currentGoals = myGoals.filter(g => g.cycle === currentCycle?.id);
  const pastGoals = myGoals.filter(g => g.cycle !== currentCycle?.id);

  // Get reviewers list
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

  // Load draft goal if exists
  useEffect(() => {
    const draftGoal = currentGoals.find(g => g.status === 'Draft' || g.status === 'Rejected');
    if (draftGoal && !editingGoal) {
      setEditingGoal(draftGoal);
      setKras(draftGoal.kras);
    }
  }, [currentGoals, editingGoal]);

  // Validation
  const validateGoal = () => {
    const errors = [];
    
    // Check total KRA weightage = 100
    const totalKRAWeightage = kras.reduce((sum, kra) => sum + (parseFloat(kra.weightage) || 0), 0);
    if (totalKRAWeightage !== 100) {
      errors.push(`Total KRA weightage must be exactly 100% (currently ${totalKRAWeightage}%)`);
    }

    // Check each KRA's KPI weightages match KRA weightage
    kras.forEach((kra, kraIdx) => {
      const kraWeightage = parseFloat(kra.weightage) || 0;
      const totalKPIWeightage = kra.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0);
      
      if (kraWeightage > 0 && totalKPIWeightage !== kraWeightage) {
        errors.push(`KRA ${kraIdx + 1}: KPI weightages (${totalKPIWeightage}%) must equal KRA weightage (${kraWeightage}%)`);
      }

      if (!kra.kra.trim()) {
        errors.push(`KRA ${kraIdx + 1}: Description is required`);
      }

      kra.kpis.forEach((kpi, kpiIdx) => {
        if (!kpi.kpi.trim()) {
          errors.push(`KRA ${kraIdx + 1}, KPI ${kpiIdx + 1}: Description is required`);
        }
        if (!kpi.target.trim()) {
          errors.push(`KRA ${kraIdx + 1}, KPI ${kpiIdx + 1}: Target is required`);
        }
      });
    });

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleAddKRA = () => {
    setKras([...kras, { kra: '', weightage: 0, kpis: [{ kpi: '', target: '', weightage: 0 }] }]);
  };

  const handleRemoveKRA = (kraIndex) => {
    setKras(kras.filter((_, idx) => idx !== kraIndex));
  };

  const handleAddKPI = (kraIndex) => {
    const newKras = [...kras];
    newKras[kraIndex].kpis.push({ kpi: '', target: '', weightage: 0 });
    setKras(newKras);
  };

  const handleRemoveKPI = (kraIndex, kpiIndex) => {
    const newKras = [...kras];
    newKras[kraIndex].kpis = newKras[kraIndex].kpis.filter((_, idx) => idx !== kpiIndex);
    setKras(newKras);
  };

  const handleSaveGoal = () => {
    if (editingGoal) {
      updateGoal(editingGoal.id, { kras });
      toast({ title: 'Success', description: 'Goal saved as draft' });
    } else {
      const newGoal = {
        employeeCode: currentUser.employeeCode,
        employeeName: currentUser.name,
        cycle: currentCycle.id,
        kras: kras.map((kra, idx) => ({ ...kra, id: `KRA${idx + 1}` }))
      };
      const goal = addGoal(newGoal);
      setEditingGoal(goal);
      toast({ title: 'Success', description: 'Goal saved as draft' });
    }
  };

  const handleSubmitGoal = () => {
    if (!validateGoal()) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please fix the errors before submitting',
        variant: 'destructive'
      });
      return;
    }

    if (editingGoal) {
      submitGoal(editingGoal.id);
      setEditingGoal(null);
      setKras([{ kra: '', weightage: 0, kpis: [{ kpi: '', target: '', weightage: 0 }] }]);
      toast({ title: 'Success', description: 'Goal submitted for review' });
    }
  };

  const getCyclePeriodText = (cycleId) => {
    const cycle = cycles.cycles.find(c => c.id === cycleId);
    if (!cycle) return cycleId;
    
    const isH1 = cycleId.includes('H1');
    const year = cycleId.split('-')[1];
    
    if (isH1) {
      return `H1 - April ${year} to September ${year}`;
    } else {
      return `H2 - October ${year} to March ${parseInt(year) + 1}`;
    }
  };

  const canEditGoal = (goal) => {
    return goal.status === 'Draft' || goal.status === 'Rejected';
  };

  const totalKRAWeightage = kras.reduce((sum, kra) => sum + (parseFloat(kra.weightage) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Goals</h2>
          <p className="text-gray-600 mt-1">Current Cycle: {getCyclePeriodText(currentCycle?.id)}</p>
        </div>
      </div>

      {/* Reviewers Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            My Reviewers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {reviewers.map((reviewer, idx) => (
              <div key={idx} className="border rounded-lg p-3">
                <p className="text-xs text-gray-500">{reviewer.role}</p>
                <p className="font-medium text-sm">{reviewer.name}</p>
                <p className="text-xs text-gray-600">{reviewer.code}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="current">Current Goals</TabsTrigger>
          <TabsTrigger value="past">Past Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="space-y-6">
          {/* Goal Setting Form - Only show if no submitted goal or if rejected */}
          {(!currentGoals.some(g => g.status === 'Submitted' || g.status === 'Approved') || 
            currentGoals.some(g => g.status === 'Rejected')) && (
            <Card>
              <CardHeader>
                <CardTitle>Goal Setting - {getCyclePeriodText(currentCycle?.id)}</CardTitle>
                <CardDescription>
                  Define your Key Result Areas (KRAs) and Key Performance Indicators (KPIs)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {validationErrors.length > 0 && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc ml-4 mt-2 space-y-1">
                        {validationErrors.map((error, idx) => (
                          <li key={idx}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium">Total KRA Weightage:</span>
                  <span className={`text-lg font-bold ${totalKRAWeightage === 100 ? 'text-green-600' : 'text-red-600'}`}>
                    {totalKRAWeightage}%
                  </span>
                </div>

                {kras.map((kra, kraIndex) => {
                  const kpiTotal = kra.kpis.reduce((sum, kpi) => sum + (parseFloat(kpi.weightage) || 0), 0);
                  const kraWeightage = parseFloat(kra.weightage) || 0;
                  
                  return (
                    <div key={kraIndex} className="border-2 border-blue-200 p-4 rounded-lg space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-lg">KRA {kraIndex + 1}</h4>
                        {kras.length > 1 && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleRemoveKRA(kraIndex)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-4">
                        <div className="col-span-3">
                          <Label>KRA Description</Label>
                          <Input
                            placeholder="e.g., System Performance Improvement"
                            value={kra.kra}
                            onChange={(e) => {
                              const newKras = [...kras];
                              newKras[kraIndex].kra = e.target.value;
                              setKras(newKras);
                            }}
                          />
                        </div>
                        <div>
                          <Label>Weightage %</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="0"
                            value={kra.weightage}
                            onChange={(e) => {
                              const value = parseFloat(e.target.value) || 0;
                              // Prevent exceeding 100%
                              if (value > 100) {
                                toast({ 
                                  title: 'Invalid Weightage', 
                                  description: 'KRA weightage cannot exceed 100%',
                                  variant: 'destructive'
                                });
                                return;
                              }
                              const newKras = [...kras];
                              newKras[kraIndex].weightage = value;
                              setKras(newKras);
                            }}
                          />
                        </div>
                      </div>

                      {/* KPI Weightage Status */}
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <span>KPI Total Weightage:</span>
                        <span className={`font-bold ${kpiTotal === kraWeightage ? 'text-green-600' : 'text-red-600'}`}>
                          {kpiTotal}% / {kraWeightage}%
                        </span>
                      </div>

                      {kra.kpis.map((kpi, kpiIndex) => (
                        <div key={kpiIndex} className="ml-4 border-l-2 border-gray-300 pl-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <Label className="text-sm font-medium">KPI {kpiIndex + 1}</Label>
                            {kra.kpis.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveKPI(kraIndex, kpiIndex)}
                              >
                                <Trash2 className="h-3 w-3 text-red-600" />
                              </Button>
                            )}
                          </div>
                          
                          <Input
                            placeholder="KPI Description"
                            value={kpi.kpi}
                            onChange={(e) => {
                              const newKras = [...kras];
                              newKras[kraIndex].kpis[kpiIndex].kpi = e.target.value;
                              setKras(newKras);
                            }}
                          />
                          <Textarea
                            placeholder="Target & Measurement"
                            rows={2}
                            value={kpi.target}
                            onChange={(e) => {
                              const newKras = [...kras];
                              newKras[kraIndex].kpis[kpiIndex].target = e.target.value;
                              setKras(newKras);
                            }}
                          />
                          <Input
                            type="number"
                            min="0"
                            max={kra.weightage || 100}
                            placeholder="Weightage %"
                            value={kpi.weightage}
                            onChange={(e) => {
                              const value = parseFloat(e.target.value) || 0;
                              const kraWeightage = parseFloat(kra.weightage) || 0;
                              
                              // Prevent KPI from exceeding its KRA weightage
                              if (value > kraWeightage) {
                                toast({ 
                                  title: 'Invalid Weightage', 
                                  description: `KPI weightage cannot exceed KRA weightage (${kraWeightage}%)`,
                                  variant: 'destructive'
                                });
                                return;
                              }
                              
                              const newKras = [...kras];
                              newKras[kraIndex].kpis[kpiIndex].weightage = value;
                              setKras(newKras);
                            }}
                          />
                        </div>
                      ))}

                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleAddKPI(kraIndex)}
                        className="ml-4"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add KPI
                      </Button>
                    </div>
                  );
                })}

                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleAddKRA}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add KRA
                  </Button>
                  <Button variant="outline" onClick={handleSaveGoal}>
                    Save as Draft
                  </Button>
                  <Button 
                    onClick={() => {
                      if (totalKRAWeightage !== 100) {
                        // Show validation errors
                        validateGoal();
                        toast({ 
                          title: 'Cannot Submit Goal', 
                          description: 'Please fix all validation errors before submitting',
                          variant: 'destructive'
                        });
                      } else {
                        handleSubmitGoal();
                      }
                    }}
                    className={totalKRAWeightage !== 100 ? 'opacity-50 cursor-not-allowed' : ''}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Submit for Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Current Goals List */}
          <Card>
            <CardHeader>
              <CardTitle>Current Cycle Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {currentGoals.map(goal => (
                  <div key={goal.id} className="border p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold">{getCyclePeriodText(goal.cycle)}</h4>
                        <p className="text-sm text-gray-600">{goal.kras.length} KRAs defined</p>
                      </div>
                      <StatusBadge status={goal.status} />
                    </div>

                    {goal.kras.map((kra, idx) => (
                      <div key={idx} className="mb-3 border-l-4 border-blue-500 pl-3">
                        <div className="flex justify-between items-start">
                          <p className="font-medium text-sm">{kra.kra}</p>
                          <span className="text-sm font-bold text-blue-600">{kra.weightage}%</span>
                        </div>
                        <ul className="ml-4 text-sm text-gray-600 mt-1">
                          {kra.kpis.map((kpi, kIdx) => (
                            <li key={kIdx} className="flex justify-between">
                              <span>• {kpi.kpi}</span>
                              <span className="font-medium">{kpi.weightage}%</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    {goal.status === 'Rejected' && goal.rejectionReason && (
                      <Alert variant="destructive" className="mt-3">
                        <AlertDescription>
                          <strong>Rejection Reason:</strong> {goal.rejectionReason}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                ))}
                {currentGoals.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No goals for current cycle</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>Past Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pastGoals.map(goal => (
                  <div key={goal.id} className="border p-4 rounded-lg bg-gray-50">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold">{getCyclePeriodText(goal.cycle)}</h4>
                        <p className="text-sm text-gray-600">{goal.kras.length} KRAs</p>
                      </div>
                      <StatusBadge status={goal.status} />
                    </div>

                    {goal.kras.map((kra, idx) => (
                      <div key={idx} className="mb-2">
                        <div className="flex justify-between items-start">
                          <p className="font-medium text-sm">{kra.kra}</p>
                          <span className="text-sm font-bold">{kra.weightage}%</span>
                        </div>
                        <ul className="ml-4 text-sm text-gray-600">
                          {kra.kpis.map((kpi, kIdx) => (
                            <li key={kIdx}>• {kpi.kpi} ({kpi.weightage}%)</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
                {pastGoals.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No past goals</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MyGoals;
