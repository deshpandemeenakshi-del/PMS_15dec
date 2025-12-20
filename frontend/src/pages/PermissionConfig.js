import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../components/ui/tabs';
import { 
  Shield, 
  AlertCircle,
  Settings,
  Lock
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const PermissionConfig = () => {
  const { 
    currentRole,
    rolePermissions,
    overrideActions,
    updateRolePermission,
    updateOverrideAction,
    checkPermission
  } = useApp();

  const [activeTab, setActiveTab] = useState('permissions');

  // Check permission
  const hasViewPermission = checkPermission(currentRole, 'Permissions', 'view');
  const hasEditPermission = checkPermission(currentRole, 'Permissions', 'edit');

  if (!hasViewPermission) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access Permission Configuration.</p>
      </div>
    );
  }

  const roles = Object.keys(rolePermissions);
  const modules = rolePermissions[roles[0]] ? Object.keys(rolePermissions[roles[0]]) : [];

  const handlePermissionToggle = (role, module, permissionType, value) => {
    if (!hasEditPermission) {
      toast({
        title: 'Access Denied',
        description: 'You cannot modify permissions',
        variant: 'destructive'
      });
      return;
    }

    updateRolePermission(role, module, permissionType, value);
    toast({
      title: 'Permission Updated',
      description: `${role} - ${module} - ${permissionType}: ${value ? 'Enabled' : 'Disabled'}`
    });
  };

  const handleOverrideToggle = (role, action, value) => {
    if (!hasEditPermission) {
      toast({
        title: 'Access Denied',
        description: 'You cannot modify override actions',
        variant: 'destructive'
      });
      return;
    }

    updateOverrideAction(role, action, value);
    toast({
      title: 'Override Action Updated',
      description: `${role} - ${action}: ${value ? 'Allowed' : 'Denied'}`
    });
  };

  // Group override actions by role
  const overrideActionsByRole = {};
  overrideActions.forEach(oa => {
    if (!overrideActionsByRole[oa.role]) {
      overrideActionsByRole[oa.role] = [];
    }
    overrideActionsByRole[oa.role].push(oa);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Permission Configuration</h1>
        <p className="text-gray-600 mt-1">Configure role-based access control and override rights</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="permissions">
            <Shield className="h-4 w-4 mr-2" />
            Role Permissions
          </TabsTrigger>
          <TabsTrigger value="overrides">
            <Lock className="h-4 w-4 mr-2" />
            Override Actions
          </TabsTrigger>
        </TabsList>

        {/* Role Permissions Matrix */}
        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>Role Permission Matrix</CardTitle>
              <CardDescription>
                Configure View, Edit, and Override permissions for each role and module
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {roles.map(role => (
                  <div key={role} className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Settings className="h-5 w-5 text-blue-600" />
                      {role}
                    </h3>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[250px]">Module</TableHead>
                            <TableHead className="text-center">View</TableHead>
                            <TableHead className="text-center">Edit</TableHead>
                            <TableHead className="text-center">Override</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {modules.map(module => {
                            const perms = rolePermissions[role]?.[module] || { view: false, edit: false, override: false };
                            return (
                              <TableRow key={module}>
                                <TableCell className="font-medium">{module}</TableCell>
                                <TableCell className="text-center">
                                  <Switch
                                    checked={perms.view}
                                    onCheckedChange={(value) => handlePermissionToggle(role, module, 'view', value)}
                                    disabled={!hasEditPermission}
                                  />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Switch
                                    checked={perms.edit}
                                    onCheckedChange={(value) => handlePermissionToggle(role, module, 'edit', value)}
                                    disabled={!hasEditPermission}
                                  />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Switch
                                    checked={perms.override}
                                    onCheckedChange={(value) => handlePermissionToggle(role, module, 'override', value)}
                                    disabled={!hasEditPermission}
                                  />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Override Actions Configuration */}
        <TabsContent value="overrides">
          <Card>
            <CardHeader>
              <CardTitle>Override Actions Configuration</CardTitle>
              <CardDescription>
                Control which roles can perform override actions (requires justification)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {Object.keys(overrideActionsByRole).map(role => (
                  <div key={role} className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Lock className="h-5 w-5 text-orange-600" />
                      {role}
                    </h3>
                    <div className="space-y-3">
                      {overrideActionsByRole[role].map(oa => (
                        <div key={`${oa.role}-${oa.action}`} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                          <span className="font-medium">{oa.action}</span>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm ${oa.allowed ? 'text-green-600' : 'text-red-600'}`}>
                              {oa.allowed ? 'Allowed' : 'Denied'}
                            </span>
                            <Switch
                              checked={oa.allowed}
                              onCheckedChange={(value) => handleOverrideToggle(role, oa.action, value)}
                              disabled={!hasEditPermission}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm text-blue-900">
              <p className="font-medium">Permission System Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>View</strong>: Ability to see the module/page</li>
                <li><strong>Edit</strong>: Ability to create, update, or delete data</li>
                <li><strong>Override</strong>: Ability to bypass normal restrictions (requires justification)</li>
                <li>Changes take effect immediately without logout</li>
                <li>All permission changes are logged in the audit trail</li>
                <li>Super Admin has full access to all modules by default</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PermissionConfig;
