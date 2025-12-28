import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Alert, AlertDescription } from '../components/ui/alert';
import { AlertCircle, Send, Lock, CheckCircle } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { toast } from '../hooks/use-toast';

const Reviews = () => {
  const { reviews, updateReview, addReview, currentUser, currentRole, goals, cycles, softKPIMaster } = useApp();
  const [selectedReview, setSelectedReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [remarks, setRemarks] = useState('');
  
  // Self-assessment state
  const [selfAssessment, setSelfAssessment] = useState({
    rating: '',
    summary: '',
    evidence: []
  });
  const [softKPISelfRatings, setSoftKPISelfRatings] = useState([]);

  // Get current cycle and goal
  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoal = goals.find(g => g.employeeCode === currentUser.employeeCode && g.cycle === currentCycle?.id);
  const myReview = reviews.find(r => r.employeeCode === currentUser.employeeCode && r.cycle === currentCycle?.id);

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
        goalId: myGoal.id,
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

    toast({ title: 'Success', description: 'Self-assessment submitted successfully' });
  };

  const relevantReviews = currentRole === 'Employee'
    ? reviews.filter(r => r.employeeCode === currentUser.employeeCode)
    : reviews.filter(r => {
        const reviewerKey = currentRole.toLowerCase().replace(' ', '');
        return r[reviewerKey]?.status === 'Pending';
      });

  const handleSelfAssessment = (reviewId) => {
    updateReview(reviewId, {
      selfRating: rating,
      selfRemarks: remarks,
      reviewer1: { ...selectedReview.reviewer1, status: 'Pending' }
    });
    setSelectedReview(null);
    setRating(0);
    setRemarks('');
    toast({ title: 'Success', description: 'Self-assessment submitted' });
  };

  const handleReviewerSubmit = (reviewId) => {
    const reviewerKey = currentRole.toLowerCase().replace(' ', '');
    const nextReviewerKey = `reviewer${parseInt(reviewerKey.replace('reviewer', '')) + 1}`;
    
    updateReview(reviewId, {
      [reviewerKey]: {
        rating,
        remarks,
        status: 'Completed',
        reviewedAt: new Date().toISOString()
      },
      [nextReviewerKey]: selectedReview[nextReviewerKey] 
        ? { ...selectedReview[nextReviewerKey], status: 'Pending' }
        : undefined
    });
    
    setSelectedReview(null);
    setRating(0);
    setRemarks('');
    toast({ title: 'Success', description: 'Assessment submitted successfully' });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Performance Assessment</h2>

      {!selectedReview ? (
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
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>
              {currentRole === 'Employee' ? 'Self Assessment' : `Assessment for ${selectedReview.employeeCode}`}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Rating (1-5)</Label>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3, 4, 5].map(val => (
                  <Button
                    key={val}
                    variant={rating === val ? 'default' : 'outline'}
                    onClick={() => setRating(val)}
                    className="w-12 h-12"
                  >
                    {val}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label>Remarks</Label>
              <Textarea
                rows={6}
                placeholder="Enter your detailed feedback and remarks..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>

            {currentRole === 'Employee' && (
              <div>
                <Label>Evidence/Attachments</Label>
                <Input type="file" multiple className="mt-2" />
                <p className="text-xs text-gray-500 mt-1">Upload documents, screenshots, or other evidence</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={() => {
                if (currentRole === 'Employee') {
                  handleSelfAssessment(selectedReview.id);
                } else {
                  handleReviewerSubmit(selectedReview.id);
                }
              }}>
                Submit
              </Button>
              <Button variant="outline" onClick={() => setSelectedReview(null)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Reviews;
