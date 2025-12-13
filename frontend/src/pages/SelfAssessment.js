import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Send, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const SelfAssessment = () => {
  const { goals, reviews, addReview, updateReview, currentUser, cycles } = useApp();
  const [selfRating, setSelfRating] = useState('');
  const [comments, setComments] = useState('');
  const [achievements, setAchievements] = useState('');
  const [evidence, setEvidence] = useState([]);

  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoal = goals.find(g => g.employeeCode === currentUser.employeeCode && g.cycle === currentCycle?.id);
  const myReview = reviews.find(r => r.employeeCode === currentUser.employeeCode && r.cycle === currentCycle?.id);

  const canSubmitAssessment = myGoal?.status === 'Approved';

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setEvidence(files.map(f => f.name));
  };

  const handleSaveDraft = () => {
    if (!myReview) {
      addReview({
        goalId: myGoal.id,
        employeeCode: currentUser.employeeCode,
        cycle: currentCycle.id,
        selfRating: selfRating ? parseInt(selfRating) : null,
        selfRemarks: comments,
        achievements,
        evidence,
        reviewer1: { status: 'Not Started' },
        reviewer2: { status: 'Not Started' },
        reviewer3: { status: 'Not Started' },
        reviewer4: { status: 'Not Started' },
        finalStatus: 'Draft'
      });
    } else {
      updateReview(myReview.id, {
        selfRating: selfRating ? parseInt(selfRating) : myReview.selfRating,
        selfRemarks: comments || myReview.selfRemarks,
        achievements: achievements || myReview.achievements,
        evidence: evidence.length > 0 ? evidence : myReview.evidence
      });
    }
    toast({ title: 'Saved', description: 'Self-assessment saved as draft' });
  };

  const handleSubmit = () => {
    if (!selfRating) {
      toast({ title: 'Error', description: 'Please provide a self-rating', variant: 'destructive' });
      return;
    }

    if (!comments.trim()) {
      toast({ title: 'Error', description: 'Please add your comments', variant: 'destructive' });
      return;
    }

    if (myReview) {
      updateReview(myReview.id, {
        selfRating: parseInt(selfRating),
        selfRemarks: comments,
        achievements,
        evidence,
        reviewer1: { ...myReview.reviewer1, status: 'Pending' },
        finalStatus: 'In Progress'
      });
    } else {
      addReview({
        goalId: myGoal.id,
        employeeCode: currentUser.employeeCode,
        cycle: currentCycle.id,
        selfRating: parseInt(selfRating),
        selfRemarks: comments,
        achievements,
        evidence,
        reviewer1: { status: 'Pending' },
        reviewer2: { status: 'Not Started' },
        reviewer3: { status: 'Not Started' },
        reviewer4: { status: 'Not Started' },
        finalStatus: 'In Progress'
      });
    }

    toast({ title: 'Success', description: 'Self-assessment submitted successfully' });
  };

  if (!canSubmitAssessment) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Self-Assessment</h2>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Self-assessment is only available after your goals have been approved by your reviewer.
            Current goal status: {myGoal?.status || 'No goals submitted'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Self-Assessment</h2>
        <p className="text-sm text-gray-600">Evaluate your performance for {currentCycle?.name}</p>
      </div>

      {/* Approved KRAs Display */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg flex items-center">
            <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
            Your Approved Goals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {myGoal?.kras?.map((kra, idx) => (
              <div key={idx} className="border-l-4 border-green-500 pl-3 py-2 bg-gray-50 rounded">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-semibold text-gray-900">{idx + 1}. {kra.kra}</p>
                  <span className="font-bold text-blue-600">{kra.weightage}%</span>
                </div>
                <div className="ml-3 space-y-1">
                  {kra.kpis?.map((kpi, kpiIdx) => (
                    <div key={kpiIdx} className="text-sm">
                      <p className="font-medium text-gray-800">• {kpi.kpi} ({kpi.weightage}%)</p>
                      <p className="text-xs text-gray-600 ml-3">Target: {kpi.target}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Self-Assessment Form */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg">Your Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Rating */}
          <div>
            <Label>Overall Self-Rating (1-5) *</Label>
            <Select value={selfRating} onValueChange={setSelfRating}>
              <SelectTrigger>
                <SelectValue placeholder="Select your rating" />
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

          {/* Comments */}
          <div>
            <Label>Comments & Self-Reflection *</Label>
            <Textarea
              rows={6}
              placeholder="Describe your performance, challenges faced, and how you met your KPIs..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </div>

          {/* Achievements */}
          <div>
            <Label>Key Achievements</Label>
            <Textarea
              rows={4}
              placeholder="List your major accomplishments and contributions during this cycle..."
              value={achievements}
              onChange={(e) => setAchievements(e.target.value)}
            />
          </div>

          {/* Evidence Upload */}
          <div>
            <Label>Supporting Evidence</Label>
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">Upload documents, screenshots, or reports</p>
              <Input 
                type="file" 
                multiple 
                onChange={handleFileChange}
                className="max-w-sm mx-auto"
              />
              {evidence.length > 0 && (
                <div className="mt-3 text-left max-w-sm mx-auto">
                  <p className="text-xs font-semibold text-gray-700 mb-1">Uploaded Files:</p>
                  {evidence.map((file, idx) => (
                    <p key={idx} className="text-xs text-gray-600">• {file}</p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" onClick={handleSaveDraft}>
              Save Draft
            </Button>
            <Button onClick={handleSubmit}>
              <Send className="h-4 w-4 mr-2" />
              Submit Self-Assessment
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SelfAssessment;
