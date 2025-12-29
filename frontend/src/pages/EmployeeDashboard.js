import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import StatusBadge from '../components/StatusBadge';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ChevronRight,
  Target,
  FileText,
  Award
} from 'lucide-react';

const EmployeeDashboard = () => {
  const { currentUser, goals, reviews, cycles } = useApp();
  const navigate = useNavigate();

  const currentCycle = cycles.cycles.find(c => c.isActive);
  const myGoals = goals.filter(g => g.employeeCode === currentUser.employeeCode);
  const myCurrentGoal = myGoals.find(g => g.cycle === currentCycle?.id);
  const myReview = reviews.find(r => r.employeeCode === currentUser.employeeCode && r.cycle === currentCycle?.id);

  const getCurrentStage = () => {
    if (!myCurrentGoal) return 'goal-setting';
    if (myCurrentGoal.status === 'Draft' || myCurrentGoal.status === 'Rejected') return 'goal-setting';
    if (myCurrentGoal.status === 'Submitted') return 'reviewer-approval';
    if (myCurrentGoal.status === 'Approved' && !myReview?.selfRating) return 'self-assessment';
    if (myReview?.selfRating) return 'final-review';
    return 'goal-setting';
  };

  const currentStage = getCurrentStage();

  const stages = [
    { id: 'goal-setting', label: 'Goal Setting', icon: Target },
    { id: 'reviewer-approval', label: 'Review', icon: Clock },
    { id: 'self-assessment', label: 'Self-Assess', icon: FileText },
    { id: 'final-review', label: 'Final', icon: Award }
  ];

  const pendingTasks = [];
  if (!myCurrentGoal || myCurrentGoal.status === 'Draft') {
    pendingTasks.push({ title: 'Define your goals', action: () => navigate('/my-goals') });
  }
  if (myCurrentGoal?.status === 'Rejected') {
    pendingTasks.push({ title: 'Revise rejected goals', action: () => navigate('/my-goals') });
  }
  if (myCurrentGoal?.status === 'Approved' && !myReview?.selfRating) {
    pendingTasks.push({ title: 'Complete self-assessment', action: () => navigate('/self-assessment') });
  }

  const approvedKRAs = myCurrentGoal?.status === 'Approved' ? myCurrentGoal.kras : [];

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {currentUser?.name}!</h1>
        <p className="text-gray-700 mt-1">Current Performance Cycle: {currentCycle?.name}</p>
        <p className="text-sm text-gray-600">{currentCycle?.period}</p>
      </div>

      {/* Status Widgets */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Goal Setting</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {myCurrentGoal?.kras?.length || 0} KRAs
                </p>
                <StatusBadge status={myCurrentGoal?.status || 'Not Started'} />
              </div>
              <Target className="h-10 w-10 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Self Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {myReview?.selfRating ? `${myReview.selfRating}/5` : 'Pending'}
                </p>
                <StatusBadge status={myReview?.selfRating ? 'Completed' : 'Not Started'} />
              </div>
              <FileText className="h-10 w-10 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Review Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {myCurrentGoal?.status === 'Approved' ? 'Approved' : 'In Progress'}
                </p>
                <StatusBadge status={myReview?.finalStatus || 'Not Started'} />
              </div>
              <Award className="h-10 w-10 text-purple-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <Card className="border-orange-300 bg-orange-50">
          <CardHeader className="py-3">
            <CardTitle className="text-sm font-semibold text-orange-800 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              Pending Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            {pendingTasks.map((task, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                <span className="text-sm text-orange-900">{task.title}</span>
                <Button size="sm" onClick={task.action}>
                  Action <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Cycle Timeline */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-lg">Cycle Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = stage.id === currentStage;
              const isCompleted = stages.findIndex(s => s.id === currentStage) > idx;
              
              return (
                <React.Fragment key={stage.id}>
                  <div className="flex flex-col items-center flex-1">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-blue-600 text-white' :
                      isCompleted ? 'bg-green-600 text-white' :
                      'bg-gray-200 text-gray-500'
                    }`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <p className={`mt-2 text-xs text-center font-medium ${
                      isActive ? 'text-blue-600' :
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

      {/* Quick View of Approved KRAs */}
      {approvedKRAs.length > 0 && (
        <Card>
          <CardHeader className="py-3">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                Approved KRAs/KPIs
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => navigate('/my-goals')}>
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {approvedKRAs.map((kra, idx) => (
                <div key={idx} className="border-l-4 border-green-500 pl-3 py-2 bg-green-50 rounded">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-gray-900">{idx + 1}. {kra.kra}</p>
                    <span className="font-bold text-green-600">{kra.weightage}%</span>
                  </div>
                  <div className="ml-3 space-y-1">
                    {kra.kpis?.map((kpi, kpiIdx) => (
                      <div key={kpiIdx} className="text-sm">
                        <p className="font-medium text-gray-800">
                          • {kpi.kpi} ({kpi.weightage}%)
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EmployeeDashboard;
