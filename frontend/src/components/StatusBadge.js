import React from 'react';
import { Badge } from './ui/badge';

const statusConfig = {
  'Draft': { variant: 'secondary', className: 'bg-gray-100 text-gray-700' },
  'Submitted': { variant: 'default', className: 'bg-blue-100 text-blue-700' },
  'Pending': { variant: 'default', className: 'bg-yellow-100 text-yellow-700' },
  'In Review': { variant: 'default', className: 'bg-purple-100 text-purple-700' },
  'Rejected': { variant: 'destructive', className: 'bg-red-100 text-red-700' },
  'Approved': { variant: 'default', className: 'bg-green-100 text-green-700' },
  'Completed': { variant: 'default', className: 'bg-green-100 text-green-700' },
  'Not Started': { variant: 'secondary', className: 'bg-gray-100 text-gray-600' },
  'In Progress': { variant: 'default', className: 'bg-blue-100 text-blue-700' }
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig['Draft'];
  
  return (
    <Badge className={config.className}>
      {status}
    </Badge>
  );
};

export default StatusBadge;
