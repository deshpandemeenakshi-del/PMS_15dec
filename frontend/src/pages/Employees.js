import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Plus, Download, Upload, Edit, Trash2 } from 'lucide-react';
import { Checkbox } from '../components/ui/checkbox';
import * as XLSX from 'xlsx';
import { toast } from '../hooks/use-toast';

const Employees = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useApp();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({});
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddEmployee = () => {
    if (!formData.employeeCode || !formData.name || !formData.dept) {
      toast({ 
        title: 'Validation Error', 
        description: 'Employee Code, Name, and Department are required',
        variant: 'destructive'
      });
      return;
    }
    
    addEmployee(formData);
    setFormData({});
    setIsAddDialogOpen(false);
    toast({ title: 'Success', description: 'Employee added successfully' });
  };

  const handleEditClick = (employee) => {
    setEditingEmployee(employee);
    setFormData({ ...employee });
    setIsEditDialogOpen(true);
  };

  const handleUpdateEmployee = () => {
    if (!formData.employeeCode || !formData.name || !formData.dept) {
      toast({ 
        title: 'Validation Error', 
        description: 'Employee Code, Name, and Department are required',
        variant: 'destructive'
      });
      return;
    }
    
    updateEmployee(editingEmployee.id, formData);
    setFormData({});
    setEditingEmployee(null);
    setIsEditDialogOpen(false);
    toast({ title: 'Success', description: 'Employee updated successfully' });
  };

  const handleDeleteEmployee = (employeeId, employeeName) => {
    if (window.confirm(`Are you sure you want to delete ${employeeName}? This action cannot be undone.`)) {
      try {
        deleteEmployee(employeeId);
        setSelectedEmployees(selectedEmployees.filter(id => id !== employeeId));
        toast({ title: 'Success', description: 'Employee deleted successfully' });
      } catch (error) {
        toast({ 
          title: 'Error', 
          description: 'Failed to delete employee',
          variant: 'destructive'
        });
      }
    }
  };

  const handleSelectEmployee = (employeeId) => {
    if (selectedEmployees.includes(employeeId)) {
      setSelectedEmployees(selectedEmployees.filter(id => id !== employeeId));
    } else {
      setSelectedEmployees([...selectedEmployees, employeeId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedEmployees.length === employees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(employees.map(emp => emp.id));
    }
  };

  const handleBulkDelete = () => {
    if (selectedEmployees.length === 0) {
      toast({ 
        title: 'No Selection', 
        description: 'Please select employees to delete',
        variant: 'destructive'
      });
      return;
    }

    const confirmMessage = `Are you sure you want to delete ${selectedEmployees.length} employee(s)? This action cannot be undone.`;
    
    if (window.confirm(confirmMessage)) {
      try {
        let successCount = 0;
        selectedEmployees.forEach(empId => {
          deleteEmployee(empId);
          successCount++;
        });
        
        setSelectedEmployees([]);
        toast({ 
          title: 'Success', 
          description: `${successCount} employee(s) deleted successfully` 
        });
      } catch (error) {
        toast({ 
          title: 'Error', 
          description: 'Some employees could not be deleted',
          variant: 'destructive'
        });
      }
    }
  };

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(employees);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employees');
    XLSX.writeFile(wb, 'employees.xlsx');
    toast({ title: 'Success', description: 'Employees exported successfully' });
  };

  const handleDownloadTemplate = () => {
    const template = [
      {
        employeeCode: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@company.com',
        dept: 'Engineering',
        subDept: 'Backend',
        designation: 'Senior Engineer',
        reportingManager: 'EMP005',
        reviewer1: 'EMP005',
        reviewer2: 'EMP006',
        reviewer3: 'EMP007',
        reviewer4: 'EMP008',
        functionalHead: 'EMP009'
      },
      {
        employeeCode: 'EMP002',
        name: 'Jane Smith',
        email: 'jane.smith@company.com',
        dept: 'Sales',
        subDept: 'Enterprise',
        designation: 'Sales Manager',
        reportingManager: 'EMP010',
        reviewer1: 'EMP010',
        reviewer2: 'EMP011',
        reviewer3: '',
        reviewer4: '',
        functionalHead: 'EMP012'
      }
    ];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'employee_import_template.xlsx');
    toast({ title: 'Template Downloaded', description: 'Fill in the template and import it back' });
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        if (data.length === 0) {
          toast({ 
            title: 'No Data Found', 
            description: 'The Excel file appears to be empty',
            variant: 'destructive'
          });
          return;
        }

        // Validate required fields
        const requiredFields = ['employeeCode', 'name', 'dept'];
        const missingFields = requiredFields.filter(field => !data[0].hasOwnProperty(field));
        
        if (missingFields.length > 0) {
          toast({ 
            title: 'Missing Required Columns', 
            description: `Please ensure your Excel has these columns: ${requiredFields.join(', ')}`,
            variant: 'destructive'
          });
          return;
        }

        // Import each employee
        let successCount = 0;
        let errorCount = 0;
        
        data.forEach((emp, index) => {
          try {
            addEmployee({
              employeeCode: emp.employeeCode || '',
              name: emp.name || '',
              email: emp.email || '',
              dept: emp.dept || '',
              subDept: emp.subDept || emp.subdept || '',
              designation: emp.designation || '',
              reportingManager: emp.reportingManager || '',
              reviewer1: emp.reviewer1 || '',
              reviewer2: emp.reviewer2 || '',
              reviewer3: emp.reviewer3 || '',
              reviewer4: emp.reviewer4 || '',
              functionalHead: emp.functionalHead || ''
            });
            successCount++;
          } catch (err) {
            console.error(`Error importing row ${index + 1}:`, err);
            errorCount++;
          }
        });

        toast({ 
          title: 'Import Complete', 
          description: `Successfully imported ${successCount} employees${errorCount > 0 ? `. ${errorCount} failed.` : ''}`
        });

        // Reset file input
        e.target.value = '';
      } catch (error) {
        console.error('Import error:', error);
        toast({ 
          title: 'Import Failed', 
          description: 'Error reading Excel file. Please check the file format.',
          variant: 'destructive'
        });
      }
    };

    reader.onerror = (error) => {
      console.error('FileReader error:', error);
      toast({ 
        title: 'File Read Error', 
        description: 'Could not read the file. Please try again.',
        variant: 'destructive'
      });
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Employee Management</h2>
        <div className="flex gap-2 items-center">
          {selectedEmployees.length > 0 && (
            <>
              <span className="text-sm text-gray-600">
                {selectedEmployees.length} selected
              </span>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleBulkDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected
              </Button>
              <div className="h-4 w-px bg-gray-300 mx-2"></div>
            </>
          )}
          <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
            <Download className="h-4 w-4 mr-2" />
            Download Template
          </Button>
          <input
            type="file"
            id="import"
            className="hidden"
            accept=".xlsx,.xls,.csv"
            onChange={handleImport}
          />
          <Button variant="outline" size="sm" onClick={() => document.getElementById('import').click()}>
            <Upload className="h-4 w-4 mr-2" />
            Import Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Employee Code *</Label>
                  <Input 
                    name="employeeCode" 
                    value={formData.employeeCode || ''} 
                    onChange={handleInputChange} 
                    placeholder="e.g., EMP001"
                  />
                </div>
                <div>
                  <Label>Name *</Label>
                  <Input 
                    name="name" 
                    value={formData.name || ''} 
                    onChange={handleInputChange} 
                    placeholder="Full Name"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input 
                    name="email" 
                    type="email" 
                    value={formData.email || ''} 
                    onChange={handleInputChange} 
                    placeholder="email@company.com"
                  />
                </div>
                <div>
                  <Label>Department *</Label>
                  <Input 
                    name="dept" 
                    value={formData.dept || ''} 
                    onChange={handleInputChange} 
                    placeholder="e.g., Engineering"
                  />
                </div>
                <div>
                  <Label>Sub-Department</Label>
                  <Input 
                    name="subDept" 
                    value={formData.subDept || ''} 
                    onChange={handleInputChange} 
                    placeholder="e.g., Backend"
                  />
                </div>
                <div>
                  <Label>Designation</Label>
                  <Input 
                    name="designation" 
                    value={formData.designation || ''} 
                    onChange={handleInputChange} 
                    placeholder="e.g., Senior Engineer"
                  />
                </div>
                <div>
                  <Label>Reporting Manager</Label>
                  <Input 
                    name="reportingManager" 
                    value={formData.reportingManager || ''} 
                    onChange={handleInputChange} 
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 1</Label>
                  <Input 
                    name="reviewer1" 
                    value={formData.reviewer1 || ''} 
                    onChange={handleInputChange} 
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 2</Label>
                  <Input 
                    name="reviewer2" 
                    value={formData.reviewer2 || ''} 
                    onChange={handleInputChange} 
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 3</Label>
                  <Input 
                    name="reviewer3" 
                    value={formData.reviewer3 || ''} 
                    onChange={handleInputChange} 
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 4</Label>
                  <Input 
                    name="reviewer4" 
                    value={formData.reviewer4 || ''} 
                    onChange={handleInputChange} 
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Functional Head</Label>
                  <Input 
                    name="functionalHead" 
                    value={formData.functionalHead || ''} 
                    onChange={handleInputChange} 
                    placeholder="Employee Code"
                  />
                </div>
              </div>
              <Button onClick={handleAddEmployee} className="mt-4">Add Employee</Button>
            </DialogContent>
          </Dialog>

          {/* Edit Employee Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Employee</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Employee Code</Label>
                  <Input 
                    name="employeeCode" 
                    value={formData.employeeCode || ''} 
                    onChange={handleInputChange}
                    disabled
                    className="bg-gray-100"
                  />
                </div>
                <div>
                  <Label>Name *</Label>
                  <Input 
                    name="name" 
                    value={formData.name || ''} 
                    onChange={handleInputChange} 
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input 
                    name="email" 
                    type="email" 
                    value={formData.email || ''} 
                    onChange={handleInputChange} 
                  />
                </div>
                <div>
                  <Label>Department *</Label>
                  <Input 
                    name="dept" 
                    value={formData.dept || ''} 
                    onChange={handleInputChange} 
                  />
                </div>
                <div>
                  <Label>Sub-Department</Label>
                  <Input 
                    name="subDept" 
                    value={formData.subDept || ''} 
                    onChange={handleInputChange} 
                  />
                </div>
                <div>
                  <Label>Designation</Label>
                  <Input 
                    name="designation" 
                    value={formData.designation || ''} 
                    onChange={handleInputChange} 
                  />
                </div>
                <div>
                  <Label>Reporting Manager</Label>
                  <Input 
                    name="reportingManager" 
                    value={formData.reportingManager || ''} 
                    onChange={handleInputChange}
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 1</Label>
                  <Input 
                    name="reviewer1" 
                    value={formData.reviewer1 || ''} 
                    onChange={handleInputChange}
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 2</Label>
                  <Input 
                    name="reviewer2" 
                    value={formData.reviewer2 || ''} 
                    onChange={handleInputChange}
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 3</Label>
                  <Input 
                    name="reviewer3" 
                    value={formData.reviewer3 || ''} 
                    onChange={handleInputChange}
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Reviewer 4</Label>
                  <Input 
                    name="reviewer4" 
                    value={formData.reviewer4 || ''} 
                    onChange={handleInputChange}
                    placeholder="Employee Code"
                  />
                </div>
                <div>
                  <Label>Functional Head</Label>
                  <Input 
                    name="functionalHead" 
                    value={formData.functionalHead || ''} 
                    onChange={handleInputChange}
                    placeholder="Employee Code"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleUpdateEmployee}>Update Employee</Button>
                <Button variant="outline" onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditingEmployee(null);
                  setFormData({});
                }}>
                  Cancel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left w-12">
                    <Checkbox
                      checked={selectedEmployees.length === employees.length && employees.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Designation</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Manager</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {employees.map((emp) => (
                  <tr 
                    key={emp.id} 
                    className={`hover:bg-gray-50 ${selectedEmployees.includes(emp.id) ? 'bg-blue-50' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selectedEmployees.includes(emp.id)}
                        onCheckedChange={() => handleSelectEmployee(emp.id)}
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">{emp.employeeCode}</td>
                    <td className="px-4 py-3 text-sm font-medium">{emp.name}</td>
                    <td className="px-4 py-3 text-sm">{emp.dept}</td>
                    <td className="px-4 py-3 text-sm">{emp.designation}</td>
                    <td className="px-4 py-3 text-sm">{emp.reportingManager}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="sm" onClick={() => handleEditClick(emp)}>
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteEmployee(emp.id, emp.name)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Employees;
