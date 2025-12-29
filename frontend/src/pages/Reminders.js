import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Bell, Send } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const Reminders = () => {
  const { reminders, addReminder, employees } = useApp();
  const [message, setMessage] = useState('');
  const [targetType, setTargetType] = useState('all');
  const [targetDept, setTargetDept] = useState('');

  const departments = [...new Set(employees.map(e => e.dept))];

  const handleSendReminder = () => {
    let recipients = [];
    
    if (targetType === 'all') {
      recipients = employees.map(e => e.employeeCode);
    } else if (targetType === 'department') {
      recipients = employees.filter(e => e.dept === targetDept).map(e => e.employeeCode);
    }

    addReminder({
      message,
      targetType,
      targetDept,
      recipients,
      sentAt: new Date().toISOString()
    });

    setMessage('');
    setTargetType('all');
    setTargetDept('');
    toast({ 
      title: 'Success', 
      description: `Reminder sent to ${recipients.length} employees` 
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Reminder Management</h2>

      <Card>
        <CardHeader>
          <CardTitle>Send New Reminder</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Target Audience</Label>
            <Select value={targetType} onValueChange={setTargetType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Employees</SelectItem>
                <SelectItem value="department">Specific Department</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {targetType === 'department' && (
            <div>
              <Label>Select Department</Label>
              <Select value={targetDept} onValueChange={setTargetDept}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label>Message</Label>
            <Textarea
              rows={5}
              placeholder="Enter reminder message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <Button onClick={handleSendReminder} disabled={!message}>
            <Send className="h-4 w-4 mr-2" />
            Send Reminder
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reminder History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reminders.map(reminder => (
              <div key={reminder.id} className="border p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-start gap-3">
                    <Bell className="h-5 w-5 text-blue-600 mt-1" />
                    <div>
                      <p className="font-medium">{reminder.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Sent to {reminder.recipients?.length || 0} employees
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(reminder.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            {reminders.length === 0 && (
              <p className="text-center text-gray-500 py-8">No reminders sent yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reminders;
