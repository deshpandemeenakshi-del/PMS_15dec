import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { 
  UserPlus, 
  Trash2, 
  History,
  AlertCircle,
  Shield,
  User
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const RoleManagement = () => {
  const { 
    currentRole,
    employees,
    userRoleMapping,
    assignUserRole,
    removeUserRole,
    getUserRoleHistory,
    checkPermission
  } = useApp();

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    userId: '',
    role: '',
    effectiveFrom: new Date().toISOString().split('T')[0]
  });
  const [searchTerm, setSearchTerm] = useState('');

  const availableRoles = [
    'Employee',
    'Reporting Manager',
    'Reviewer1',
    'Reviewer2',
    'Reviewer3',
    'Reviewer4',
    'Functional Head',
    'HR',
    'Super HR',
    'Super Admin',
    'CEO'
  ];

  // Check permission
  const hasViewPermission = checkPermission(currentRole, 'Role Management', 'view');
  const hasEditPermission = checkPermission(currentRole, 'Role Management', 'edit');

  if (!hasViewPermission) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access Role Management.</p>
      </div>
    );
  }

  const handleAssignRole = () => {
    if (!formData.userId || !formData.role) {
      toast({
        title: 'Validation Error',
        description: 'Please select both user and role',
        variant: 'destructive'
      });
      return;
    }

    const user = employees.find(e => e.id === formData.userId);
    if (!user) {
      toast({
        title: 'Error',
        description: 'User not found',
        variant: 'destructive'
      });
      return;
    }

    assignUserRole(
      user.id,
      user.name,
      user.employeeCode,
      formData.role,
      formData.effectiveFrom
    );

    toast({
      title: 'Success',
      description: `Role ${formData.role} assigned to ${user.name}`
    });

    setFormData({ userId: '', role: '', effectiveFrom: new Date().toISOString().split('T')[0] });
    setIsAssignModalOpen(false);
  };

  const handleRemoveRole = (mapping) => {
    if (!window.confirm(`Remove ${mapping.role} from ${mapping.userName}?`)) {
      return;
    }

    const reason = prompt('Reason for removing role (required):');
    if (!reason || !reason.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Reason is mandatory for role removal',
        variant: 'destructive'
      });
      return;
    }

    // Prevent removing Super Admin from self
    if (mapping.role === 'Super Admin' && mapping.userId === selectedUser?.id) {
      toast({
        title: 'Cannot Remove',
        description: 'Super Admin cannot remove their own Super Admin role',
        variant: 'destructive'
      });
      return;
    }

    removeUserRole(mapping.id, reason);
    toast({
      title: 'Success',
      description: `Role removed from ${mapping.userName}`
    });
  };

  const viewHistory = (user) => {
    setSelectedUser(user);
    setIsHistoryModalOpen(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Present';
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Get active role mappings
  const activeRoleMappings = userRoleMapping.filter(urm => urm.isActive);

  // Filter by search
  const filteredMappings = activeRoleMappings.filter(urm => 
    urm.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    urm.userCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    urm.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group by user
  const userRolesMap = filteredMappings.reduce((acc, urm) => {
    if (!acc[urm.userId]) {
      acc[urm.userId] = {
        user: urm,
        roles: []
      };
    }
    acc[urm.userId].roles.push(urm);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Role Management</h1>
          <p className="text-gray-600 mt-1">Assign and manage user roles with historical tracking</p>
        </div>
        {hasEditPermission && (
          <Button onClick={() => setIsAssignModalOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Assign Role
          </Button>
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <Input
            placeholder="Search by name, employee code, or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </CardContent>
      </Card>

      {/* Active Role Mappings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Active User Roles</CardTitle>
          <CardDescription>Current role assignments for all users</CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(userRolesMap).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p>No active role assignments found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Employee Code</TableHead>
                  <TableHead>Assigned Roles</TableHead>
                  <TableHead>Effective From</TableHead>
                  <TableHead>Assigned By</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.values(userRolesMap).map(({ user, roles }) => (
                  <TableRow key={user.userId}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        {user.userName}
                      </div>
                    </TableCell>
                    <TableCell>{user.userCode}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {roles.map(role => (
                          <span 
                            key={role.id}
                            className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded"
                          >
                            {role.role}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(roles[0].effectiveFrom)}</TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {roles[0].assignedBy}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => viewHistory(user)}
                        >
                          <History className="h-4 w-4" />
                        </Button>
                        {hasEditPermission && roles.map(role => (
                          <Button 
                            key={role.id}
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRemoveRole(role)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Assign Role Modal */}
      <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Role to User</DialogTitle>
            <DialogDescription>
              Select a user and role. Historical role mapping will be retained.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="user">User *</Label>
              <Select
                value={formData.userId}
                onValueChange={(value) => setFormData({ ...formData, userId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employeeCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map(role => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="effectiveFrom">Effective From *</Label>
              <Input
                id="effectiveFrom"
                type="date"
                value={formData.effectiveFrom}
                onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignRole}>Assign Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role History Modal */}
      <Dialog open={isHistoryModalOpen} onOpenChange={setIsHistoryModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Role History: {selectedUser?.userName}</DialogTitle>
            <DialogDescription>
              Complete role assignment history with effective dates
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {selectedUser && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Effective From</TableHead>
                    <TableHead>Effective To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getUserRoleHistory(selectedUser.userId).map(history => (
                    <TableRow key={history.id}>
                      <TableCell className="font-medium">{history.role}</TableCell>
                      <TableCell>{formatDate(history.effectiveFrom)}</TableCell>
                      <TableCell>{formatDate(history.effectiveTo)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          history.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {history.isActive ? 'Active' : 'Expired'}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {history.assignedBy}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsHistoryModalOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleManagement;
