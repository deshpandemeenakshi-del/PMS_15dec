import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Library, Plus, Edit, Trash2, Save, X, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const GoalLibraryManagement = () => {
  const { goalLibrary, currentUser, currentRole } = useApp();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  
  const [newTemplate, setNewTemplate] = useState({
    department: '',
    subDepartment: '',
    designation: '',
    kras: []
  });

  const [newKRA, setNewKRA] = useState({
    kra: '',
    description: '',
    weightage: 0,
    target: '',
    kpis: [{ kpi: '', target: '', weightage: 0 }]
  });

  // Get unique departments
  const departments = ['Engineering', 'Sales', 'HR', 'Marketing', 'Finance', 'Operations'];
  const subDepartments = {
    'Engineering': ['Backend', 'Frontend', 'DevOps', 'QA'],
    'Sales': ['Enterprise Sales', 'SMB Sales', 'Inside Sales'],
    'HR': ['Talent Acquisition', 'Employee Relations', 'L&D'],
    'Marketing': ['Digital Marketing', 'Content', 'Brand'],
    'Finance': ['Accounting', 'FP&A', 'Treasury'],
    'Operations': ['Supply Chain', 'Logistics', 'Customer Success']
  };
  const designations = ['Manager', 'Senior Engineer', 'Lead Engineer', 'Specialist', 'Executive', 'Recruiter'];

  const handleAddKRA = () => {
    setNewTemplate({
      ...newTemplate,
      kras: [...newTemplate.kras, { ...newKRA }]
    });
    setNewKRA({
      kra: '',
      description: '',
      weightage: 0,
      target: '',
      kpis: [{ kpi: '', target: '', weightage: 0 }]
    });
  };

  const handleAddKPI = () => {
    setNewKRA({
      ...newKRA,
      kpis: [...newKRA.kpis, { kpi: '', target: '', weightage: 0 }]
    });
  };

  const handleSaveTemplate = () => {
    // Validation
    if (!newTemplate.department || !newTemplate.subDepartment || !newTemplate.designation) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please fill in Department, Sub-Department, and Designation', 
        variant: 'destructive' 
      });
      return;
    }

    if (newTemplate.kras.length === 0) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please add at least one KRA', 
        variant: 'destructive' 
      });
      return;
    }

    // Check weightage
    const totalWeightage = newTemplate.kras.reduce((sum, kra) => sum + parseInt(kra.weightage || 0), 0);
    if (totalWeightage !== 100) {
      toast({ 
        title: 'Weightage Error', 
        description: `Total KRA weightage must be 100% (currently ${totalWeightage}%)`, 
        variant: 'destructive' 
      });
      return;
    }

    // In real implementation, this would call an API
    toast({ 
      title: 'Success', 
      description: 'Goal Library template saved successfully' 
    });
    
    setIsAddModalOpen(false);
    setNewTemplate({ department: '', subDepartment: '', designation: '', kras: [] });
  };

  // Check if user is Super Admin or HR
  const canManage = currentRole === 'Super Admin' || currentRole === 'HR' || currentRole === 'Super HR';

  if (!canManage) {
    return (
      <div className="p-8">
        <Alert className="border-red-300 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-sm text-red-800">
            <strong>Access Denied</strong>
            <p className="mt-1">Only Super Admin and HR can manage the Goal Library.</p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Goal Library Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage goal templates for different roles</p>
        </div>
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add New Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Goal Library Template</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Role Selection */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Department *</Label>
                  <Select value={newTemplate.department} onValueChange={(val) => setNewTemplate({ ...newTemplate, department: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Sub-Department *</Label>
                  <Select 
                    value={newTemplate.subDepartment} 
                    onValueChange={(val) => setNewTemplate({ ...newTemplate, subDepartment: val })}
                    disabled={!newTemplate.department}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {newTemplate.department && subDepartments[newTemplate.department]?.map(subDept => (
                        <SelectItem key={subDept} value={subDept}>{subDept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Designation *</Label>
                  <Select value={newTemplate.designation} onValueChange={(val) => setNewTemplate({ ...newTemplate, designation: val })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {designations.map(des => (
                        <SelectItem key={des} value={des}>{des}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Added KRAs List */}
              {newTemplate.kras.length > 0 && (
                <div className="border rounded p-3 bg-gray-50">
                  <Label className="font-semibold mb-2 block">Added KRAs ({newTemplate.kras.length})</Label>
                  <div className="space-y-2">
                    {newTemplate.kras.map((kra, idx) => (
                      <div key={idx} className="bg-white p-3 rounded border">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{idx + 1}. {kra.kra} ({kra.weightage}%)</p>
                            <p className="text-xs text-gray-600">{kra.description}</p>
                            <p className="text-xs text-gray-500 mt-1"><strong>Target:</strong> {kra.target}</p>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => setNewTemplate({ ...newTemplate, kras: newTemplate.kras.filter((_, i) => i !== idx) })}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <p className="text-sm font-semibold text-gray-700">
                      Total Weightage: {newTemplate.kras.reduce((sum, kra) => sum + parseInt(kra.weightage || 0), 0)}% / 100%
                    </p>
                  </div>
                </div>
              )}

              {/* Add KRA Form */}
              <div className="border-2 border-blue-200 rounded p-4 bg-blue-50">
                <Label className="font-semibold text-blue-900 mb-3 block">Add KRA to Template</Label>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm">KRA Title *</Label>
                      <Input 
                        placeholder="e.g., API Development & Optimization"
                        value={newKRA.kra}
                        onChange={(e) => setNewKRA({ ...newKRA, kra: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Weightage (%) *</Label>
                      <Input 
                        type="number"
                        min="0"
                        max="100"
                        value={newKRA.weightage}
                        onChange={(e) => setNewKRA({ ...newKRA, weightage: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm">Description *</Label>
                    <Textarea 
                      rows={2}
                      placeholder="Describe the KRA..."
                      value={newKRA.description}
                      onChange={(e) => setNewKRA({ ...newKRA, description: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label className="text-sm">Target / Benchmark *</Label>
                    <Input 
                      placeholder="e.g., 95% uptime, <200ms response time"
                      value={newKRA.target}
                      onChange={(e) => setNewKRA({ ...newKRA, target: e.target.value })}
                    />
                  </div>

                  {/* KPIs */}
                  <div className="border rounded p-3 bg-white">
                    <div className="flex justify-between items-center mb-2">
                      <Label className="text-sm font-semibold">KPIs / Sub-KRAs</Label>
                      <Button size="sm" variant="outline" onClick={handleAddKPI}>
                        <Plus className="h-3 w-3 mr-1" />
                        Add KPI
                      </Button>
                    </div>
                    
                    {newKRA.kpis.map((kpi, kpiIdx) => (
                      <div key={kpiIdx} className="grid grid-cols-3 gap-2 mb-2">
                        <Input 
                          placeholder="KPI Name"
                          value={kpi.kpi}
                          onChange={(e) => {
                            const updatedKPIs = [...newKRA.kpis];
                            updatedKPIs[kpiIdx].kpi = e.target.value;
                            setNewKRA({ ...newKRA, kpis: updatedKPIs });
                          }}
                        />
                        <Input 
                          placeholder="Target"
                          value={kpi.target}
                          onChange={(e) => {
                            const updatedKPIs = [...newKRA.kpis];
                            updatedKPIs[kpiIdx].target = e.target.value;
                            setNewKRA({ ...newKRA, kpis: updatedKPIs });
                          }}
                        />
                        <div className="flex gap-1">
                          <Input 
                            type="number"
                            placeholder="Weight %"
                            value={kpi.weightage}
                            onChange={(e) => {
                              const updatedKPIs = [...newKRA.kpis];
                              updatedKPIs[kpiIdx].weightage = e.target.value;
                              setNewKRA({ ...newKRA, kpis: updatedKPIs });
                            }}
                          />
                          {newKRA.kpis.length > 1 && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setNewKRA({ ...newKRA, kpis: newKRA.kpis.filter((_, i) => i !== kpiIdx) })}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button onClick={handleAddKRA}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add KRA to Template
                  </Button>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex gap-2 pt-3 border-t">
                <Button onClick={handleSaveTemplate}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Template
                </Button>
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Existing Templates */}
      <div className="space-y-3">
        {goalLibrary.map((template) => (
          <Card key={template.id}>
            <CardHeader className="bg-purple-50 border-b py-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-base">
                    {template.department} → {template.subDepartment} → {template.designation}
                  </CardTitle>
                  <p className="text-xs text-gray-600 mt-1">
                    {template.kras.length} KRAs | Created by {template.createdBy}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="outline">
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="space-y-2">
                {template.kras.map((kra, idx) => (
                  <div key={idx} className="border rounded p-3 bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {idx + 1}. {kra.kra} <span className="text-gray-600">({kra.weightage}%)</span>
                        </p>
                        <p className="text-xs text-gray-600 mt-1">{kra.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          <strong>Target:</strong> {kra.target}
                        </p>
                        {kra.kpis && kra.kpis.length > 0 && (
                          <div className="mt-2 ml-4">
                            <p className="text-xs font-semibold text-gray-700">KPIs:</p>
                            {kra.kpis.map((kpi, kpiIdx) => (
                              <p key={kpiIdx} className="text-xs text-gray-600">
                                • {kpi.kpi} ({kpi.weightage}%) → {kpi.target}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default GoalLibraryManagement;
