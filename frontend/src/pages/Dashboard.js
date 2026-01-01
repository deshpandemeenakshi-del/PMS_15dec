import React from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle, Clock, TrendingUp, Target } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

const Dashboard = () => {
  const { currentRole, currentUser, goals, reviews, employees } = useApp();
  const navigate = useNavigate();

  // Get pending tasks based on role
  const getPendingTasks = () => {
    const tasks = [];

    if (currentRole === 'Employee') {
      // Draft goals
      const draftGoals = goals.filter(g => g.employeeCode === currentUser.employeeCode && g.status === 'Draft');
      if (draftGoals.length > 0) {
        tasks.push({
          title: 'Complete Goal Setting',
          count: draftGoals.length,
          description: 'You have draft goals pending submission',
          action: () => navigate('/goal-setting'),
          icon: AlertCircle,
          color: 'text-yellow-600'
        });
      }

      // Pending self-assessments
      const pendingSelfReviews = reviews.filter(r => 
        r.employeeCode === currentUser.employeeCode && 
        r.selfRating === null
      );
      if (pendingSelfReviews.length > 0) {
        tasks.push({
          title: 'Complete Self-Assessment',
          count: pendingSelfReviews.length,
          description: 'Self-assessment reviews are pending',
          action: () => navigate('/reviews'),
          icon: Clock,
          color: 'text-orange-600'
        });
      }
    }

    if (currentRole === 'Reviewer1' || currentRole === 'Reporting Manager') {
      // Goals pending approval
      const pendingGoals = goals.filter(g => 
        g.status === 'Submitted' && 
        g.reviewer1Status === 'Pending'
      );
      if (pendingGoals.length > 0) {
        tasks.push({
          title: 'Review Goals',
          count: pendingGoals.length,
          description: 'Goals are waiting for your review',
          action: () => navigate('/goal-setting'),
          icon: AlertCircle,
          color: 'text-blue-600'
        });
      }
    }

    if (['Reviewer1', 'Reviewer2', 'Reviewer3', 'Reviewer4', 'Functional Head'].includes(currentRole)) {
      // Reviews pending
      const pendingReviews = reviews.filter(r => {
        const reviewerKey = currentRole.toLowerCase().replace(' ', '');
        return r[reviewerKey]?.status === 'Pending';
      });
      if (pendingReviews.length > 0) {
        tasks.push({
          title: 'Pending Reviews',
          count: pendingReviews.length,
          description: 'Employee reviews awaiting your feedback',
          action: () => navigate('/reviews'),
          icon: Clock,
          color: 'text-purple-600'
        });
      }
    }

    return tasks;
  };

  const pendingTasks = getPendingTasks();

  // Stats - Employee specific view
  const getEmployeeStats = () => {
    if (currentRole === 'Employee') {
      const myGoals = goals.filter(g => g.employeeCode === currentUser.employeeCode);
      const myReviews = reviews.filter(r => r.employeeCode === currentUser.employeeCode);
      
      return [
        {
          title: 'My Goals',
          value: myGoals.length,
          icon: Target,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50'
        },
        {
          title: 'Pending Reviews',
          value: myReviews.filter(r => !r.selfRating).length,
          icon: Clock,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50'
        },
        {
          title: 'Completed Reviews',
          value: myReviews.filter(r => r.selfRating).length,
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        }
      ];
    } else {
      // For other roles
      return [
        {
          title: 'Total Employees',
          value: employees.length,
          icon: TrendingUp,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50'
        },
        {
          title: 'Total Goals',
          value: goals.length,
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        },
        {
          title: 'Pending Reviews',
          value: reviews.filter(r => r.finalStatus === 'In Progress').length,
          icon: Clock,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50'
        }
      ];
    }
  };

  const stats = getEmployeeStats();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Welcome back, {currentUser?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className={stat.bgColor}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  </div>
                  <Icon className={`h-12 w-12 ${stat.color} opacity-30`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Tasks</CardTitle>
            <CardDescription>Items requiring your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingTasks.map((task, index) => {
                const Icon = task.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Icon className={`h-8 w-8 ${task.color}`} />
                      <div>
                        <h4 className="font-semibold text-gray-900">{task.title}</h4>
                        <p className="text-sm text-gray-600">{task.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className="bg-red-100 text-red-700">
                        {task.count} Pending
                      </Badge>
                      <Button onClick={task.action}>View</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Filter activities based on role */}
            {(currentRole === 'Employee' 
              ? goals.filter(g => g.employeeCode === currentUser.employeeCode)
              : goals
            )
            .slice(0, 5)
            .map(goal => (
              <div key={goal.id} className="flex items-center justify-between p-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-medium text-gray-900">
                    {currentRole === 'Employee' ? 'My Goals' : goal.employeeName}
                  </p>
                  <p className="text-sm text-gray-600">{goal.cycle} - Goal Setting</p>
                </div>
                <StatusBadge status={goal.status} />
              </div>
            ))}
            {/* No activity message */}
            {currentRole === 'Employee' && 
             goals.filter(g => g.employeeCode === currentUser.employeeCode).length === 0 && (
              <div className="text-center py-6 text-gray-500">
                <p className="text-sm">No recent activity</p>
                <p className="text-xs mt-1">Start by creating your goals</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
