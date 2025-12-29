import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Plus, Trash2, Send } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const GoalSetting = () => {
  const { goals, addGoal, submitGoal, updateGoal, currentUser, currentRole, cycles } = useApp();
  const [editingGoal, setEditingGoal] = useState(null);
  const [kras, setKras] = useState([{ kra: '', kpis: [{ kpi: '', target: '', weightage: 0 }] }]);

  const userGoals = currentRole === 'Employee' 
    ? goals.filter(g => g.employeeCode === currentUser.employeeCode)
    : goals.filter(g => g.status === 'Submitted');

  const handleAddKRA = () => {
    setKras([...kras, { kra: '', kpis: [{ kpi: '', target: '', weightage: 0 }] }]);
  };

  const handleAddKPI = (kraIndex) => {
    const newKras = [...kras];
    newKras[kraIndex].kpis.push({ kpi: '', target: '', weightage: 0 });
    setKras(newKras);
  };

  const handleSaveGoal = () => {
    const newGoal = {
      employeeCode: currentUser.employeeCode,
      employeeName: currentUser.name,
      cycle: cycles.current,
      kras: kras
    };
    const goal = addGoal(newGoal);
    setKras([{ kra: '', kpis: [{ kpi: '', target: '', weightage: 0 }] }]);
    toast({ title: 'Success', description: 'Goal saved as draft' });
  };

  const handleSubmitGoal = (goalId) => {
    submitGoal(goalId);
    toast({ title: 'Success', description: 'Goal submitted for review' });
  };

  const handleApproveGoal = (goalId) => {
    updateGoal(goalId, { reviewer1Status: 'Approved', status: 'Approved' });
    toast({ title: 'Success', description: 'Goal approved successfully' });
  };

  const handleRejectGoal = (goalId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      updateGoal(goalId, { 
        reviewer1Status: 'Rejected', 
        status: 'Rejected',
        rejectionReason: reason 
      });
      toast({ title: 'Success', description: 'Goal rejected' });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Goal Setting</h2>

      {currentRole === 'Employee' && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Goal - {cycles.current}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {kras.map((kra, kraIndex) => (
              <div key={kraIndex} className="border p-4 rounded-lg space-y-3">
                <div>
                  <Label>KRA (Key Result Area)</Label>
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
                
                {kra.kpis.map((kpi, kpiIndex) => (
                  <div key={kpiIndex} className="ml-4 border-l-2 border-blue-200 pl-4 space-y-2">
                    <Label>KPI {kpiIndex + 1}</Label>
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
                      value={kpi.target}
                      onChange={(e) => {
                        const newKras = [...kras];
                        newKras[kraIndex].kpis[kpiIndex].target = e.target.value;
                        setKras(newKras);
                      }}
                    />
                    <Input
                      type="number"
                      placeholder="Weightage %"
                      value={kpi.weightage}
                      onChange={(e) => {
                        const newKras = [...kras];
                        newKras[kraIndex].kpis[kpiIndex].weightage = parseInt(e.target.value);
                        setKras(newKras);
                      }}
                    />
                  </div>
                ))}
                
                <Button variant="outline" size="sm" onClick={() => handleAddKPI(kraIndex)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add KPI
                </Button>
              </div>
            ))}
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleAddKRA}>
                <Plus className="h-4 w-4 mr-2" />
                Add KRA
              </Button>
              <Button onClick={handleSaveGoal}>Save as Draft</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{currentRole === 'Employee' ? 'My Goals' : 'Goals Pending Review'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userGoals.map(goal => (
              <div key={goal.id} className="border p-4 rounded-lg">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{goal.employeeName} - {goal.cycle}</h4>
                    <p className="text-sm text-gray-600">{goal.kras.length} KRAs defined</p>
                  </div>
                  <StatusBadge status={goal.status} />
                </div>
                
                {goal.kras.map((kra, idx) => (
                  <div key={idx} className="mb-2">
                    <p className="font-medium text-sm">{kra.kra}</p>
                    <ul className="ml-4 text-sm text-gray-600">
                      {kra.kpis.map((kpi, kIdx) => (
                        <li key={kIdx}>• {kpi.kpi} ({kpi.weightage}%)</li>
                      ))}
                    </ul>
                  </div>
                ))}
                
                <div className="flex gap-2 mt-4">
                  {currentRole === 'Employee' && goal.status === 'Draft' && (
                    <Button onClick={() => handleSubmitGoal(goal.id)}>
                      <Send className="h-4 w-4 mr-2" />
                      Submit for Review
                    </Button>
                  )}
                  {(currentRole === 'Reviewer1' || currentRole === 'Reporting Manager') && goal.status === 'Submitted' && (
                    <>
                      <Button onClick={() => handleApproveGoal(goal.id)}>Approve</Button>
                      <Button variant="outline" onClick={() => handleRejectGoal(goal.id)}>Reject</Button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {userGoals.length === 0 && (
              <p className="text-center text-gray-500 py-8">No goals found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GoalSetting;
