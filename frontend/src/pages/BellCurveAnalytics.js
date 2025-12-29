import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../components/ui/tabs';
import {
  AlertCircle,
  TrendingUp,
  Download,
  Info
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BellCurveAnalytics = () => {
  const {
    currentRole,
    cycles,
    employees,
    calibrationData,
    bellCurveReference,
    calculateActualDistribution,
    getManagerAlignmentScore,
    checkPermission
  } = useApp();

  const [selectedCycle, setSelectedCycle] = useState(cycles.current);
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedManager, setSelectedManager] = useState('All');

  // Access Control - Analytics visible to HR, Super HR, Super Admin, CEO
  const hasAccess = currentRole === 'HR' || 
                    currentRole === 'Super HR' || 
                    currentRole === 'Super Admin' ||
                    currentRole === 'CEO' ||
                    checkPermission(currentRole, 'Analytics', 'view');

  if (!hasAccess) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access Analytics.</p>
      </div>
    );
  }

  // Get data for selected cycle
  const cycleData = useMemo(() => {
    return calibrationData.filter(cal => cal.cycleId === selectedCycle);
  }, [calibrationData, selectedCycle]);

  // Get unique departments and managers
  const departments = useMemo(() => {
    return ['All', ...new Set(cycleData.map(d => d.department))];
  }, [cycleData]);

  const managers = useMemo(() => {
    const uniqueManagers = new Map();
    cycleData.forEach(d => {
      if (d.reviewerId && d.reviewerName) {
        uniqueManagers.set(d.reviewerId, d.reviewerName);
      }
    });
    return [{ id: 'All', name: 'All Managers' }, 
            ...Array.from(uniqueManagers.entries()).map(([id, name]) => ({ id, name }))];
  }, [cycleData]);

  // Calculate distributions
  const orgDistribution = useMemo(() => {
    return calculateActualDistribution(cycleData, 'organization');
  }, [cycleData]);

  const deptDistribution = useMemo(() => {
    if (selectedDepartment === 'All') return null;
    return calculateActualDistribution(cycleData, 'department', selectedDepartment);
  }, [cycleData, selectedDepartment]);

  const managerDistribution = useMemo(() => {
    if (selectedManager === 'All') return null;
    return calculateActualDistribution(cycleData, 'manager', selectedManager);
  }, [cycleData, selectedManager]);

  // Manager alignment scores
  const managerAlignments = useMemo(() => {
    return managers
      .filter(m => m.id !== 'All')
      .map(manager => {
        const alignment = getManagerAlignmentScore(manager.id, cycleData);
        return {
          managerId: manager.id,
          managerName: manager.name,
          ...alignment
        };
      })
      .sort((a, b) => parseFloat(b.score) - parseFloat(a.score));
  }, [managers, cycleData]);

  const getVarianceColor = (variance, isLarge) => {
    if (isLarge) {
      return variance > 0 ? 'text-red-600 font-bold' : 'text-orange-600 font-bold';
    }
    return variance > 0 ? 'text-green-600' : 'text-blue-600';
  };

  const getAlignmentBadgeColor = (alignment) => {
    const colors = {
      'close': 'bg-green-100 text-green-800',
      'moderate': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-red-100 text-red-800',
      'unknown': 'bg-gray-100 text-gray-800'
    };
    return colors[alignment] || colors.unknown;
  };

  const exportToExcel = () => {
    const cycle = cycles.cycles.find(c => c.id === selectedCycle);
    const timestamp = new Date().toLocaleString();
    
    // Prepare CSV content
    let csv = `Bell Curve Alignment Analytics\n`;
    csv += `Cycle: ${cycle?.name}\n`;
    csv += `Export Date: ${timestamp}\n`;
    csv += `Filters: Department=${selectedDepartment}, Manager=${selectedManager === 'All' ? 'All Managers' : managers.find(m => m.id === selectedManager)?.name}\n\n`;
    
    // Reference Distribution
    csv += `Reference Distribution (Benchmark)\n`;
    csv += `Rating,Score Range,Reference %,Description\n`;
    bellCurveReference.model.forEach(ref => {
      csv += `${ref.rating},${ref.scoreFrom} - ${ref.scoreTo},${ref.referencePercent}%,${ref.description}\n`;
    });
    csv += `\n`;
    
    // Organization Distribution
    csv += `Organization-wide Distribution\n`;
    csv += `Rating,Actual Count,Actual %,Reference %,Variance,Large Variance\n`;
    orgDistribution.forEach(item => {
      csv += `${item.rating},${item.actualCount},${item.actualPercent}%,${item.referencePercent}%,${item.variance > 0 ? '+' : ''}${item.variance}%,${item.isLargeVariance ? 'Yes' : 'No'}\n`;
    });
    csv += `\n`;
    
    // Department Distribution (if selected)
    if (deptDistribution) {
      csv += `Department: ${selectedDepartment}\n`;
      csv += `Rating,Actual Count,Actual %,Reference %,Variance,Large Variance\n`;
      deptDistribution.forEach(item => {
        csv += `${item.rating},${item.actualCount},${item.actualPercent}%,${item.referencePercent}%,${item.variance > 0 ? '+' : ''}${item.variance}%,${item.isLargeVariance ? 'Yes' : 'No'}\n`;
      });
      csv += `\n`;
    }
    
    // Manager Alignment
    csv += `Manager Alignment Scores\n`;
    csv += `Manager,Alignment Score,Alignment Label\n`;
    managerAlignments.forEach(ma => {
      csv += `${ma.managerName},${ma.score}%,${ma.label}\n`;
    });

    // Create and download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bell-curve-analytics-${selectedCycle}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: 'Export Complete',
      description: 'Bell curve analytics exported to CSV'
    });
  };

  const DistributionTable = ({ distribution, title }) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Actual vs Reference comparison</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rating</TableHead>
              <TableHead className="text-right">Actual %</TableHead>
              <TableHead className="text-right">Reference %</TableHead>
              <TableHead className="text-right">Variance (+/-)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {distribution.map(item => (
              <TableRow key={item.rating} className={item.isLargeVariance ? 'bg-yellow-50' : ''}>
                <TableCell className="font-medium">
                  <div>
                    <span className="text-lg">{item.rating}</span>
                    <p className="text-xs text-gray-600">{item.description}</p>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {item.actualPercent}%
                  <span className="text-xs text-gray-500 ml-2">({item.actualCount})</span>
                </TableCell>
                <TableCell className="text-right text-gray-600">
                  {item.referencePercent}%
                </TableCell>
                <TableCell className={`text-right font-medium ${getVarianceColor(item.variance, item.isLargeVariance)}`}>
                  {item.variance > 0 ? '+' : ''}{item.variance}%
                  {item.isLargeVariance && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded">
                      Large
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bell Curve Alignment Analytics</h1>
          <p className="text-gray-600 mt-1">Reference-based alignment analysis (Indicative, Not Enforced)</p>
        </div>
        <Button onClick={exportToExcel}>
          <Download className="h-4 w-4 mr-2" />
          Export to Excel
        </Button>
      </div>

      {/* Important Notice */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-2">Important: This is a Diagnostic Tool Only</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Reference distribution serves as a benchmark for alignment analysis</li>
                <li>Actual ratings may deviate based on business reality</li>
                <li><strong>No ratings are auto-adjusted or enforced</strong></li>
                <li>Large variances are highlighted for visibility, not action</li>
                <li>Manager alignment labels are informational only</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Cycle</Label>
              <Select value={selectedCycle} onValueChange={setSelectedCycle}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cycles.cycles.map(cycle => (
                    <SelectItem key={cycle.id} value={cycle.id}>
                      {cycle.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Manager</Label>
              <Select value={selectedManager} onValueChange={setSelectedManager}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {managers.map(manager => (
                    <SelectItem key={manager.id} value={manager.id}>
                      {manager.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reference Model */}
      <Card>
        <CardHeader>
          <CardTitle>Reference Distribution Model</CardTitle>
          <CardDescription>Benchmark for alignment analysis (Configurable, Not Enforced)</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rating</TableHead>
                <TableHead>Score Range</TableHead>
                <TableHead>Reference % of Team</TableHead>
                <TableHead>Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bellCurveReference.model.map(ref => (
                <TableRow key={ref.rating}>
                  <TableCell className="font-medium text-lg">{ref.rating}</TableCell>
                  <TableCell>{ref.scoreFrom.toFixed(2)} - {ref.scoreTo.toFixed(2)}</TableCell>
                  <TableCell className="font-medium">{ref.referencePercent}%</TableCell>
                  <TableCell className="text-gray-600">{ref.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 text-sm text-gray-600">
            <p><strong>Variance Threshold:</strong> ±{bellCurveReference.varianceThreshold}% (highlights large deviations)</p>
            <p><strong>Status:</strong> <span className="text-green-600 font-medium">Not Enforced</span> - For analytical purposes only</p>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Different Views */}
      <Tabs defaultValue="organization">
        <TabsList>
          <TabsTrigger value="organization">Organization</TabsTrigger>
          <TabsTrigger value="department">Department</TabsTrigger>
          <TabsTrigger value="manager">Manager Alignment</TabsTrigger>
        </TabsList>

        {/* Organization View */}
        <TabsContent value="organization">
          <DistributionTable 
            distribution={orgDistribution} 
            title="Organization-wide Distribution" 
          />
        </TabsContent>

        {/* Department View */}
        <TabsContent value="department">
          {selectedDepartment === 'All' ? (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <TrendingUp className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>Please select a specific department to view distribution</p>
              </CardContent>
            </Card>
          ) : (
            deptDistribution && (
              <DistributionTable 
                distribution={deptDistribution} 
                title={`${selectedDepartment} Department Distribution`} 
              />
            )
          )}
        </TabsContent>

        {/* Manager Alignment View */}
        <TabsContent value="manager">
          {selectedManager === 'All' ? (
            <Card>
              <CardHeader>
                <CardTitle>Manager Alignment Indicator</CardTitle>
                <CardDescription>
                  Non-judgmental alignment scores (informational only)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Manager</TableHead>
                      <TableHead className="text-right">Alignment Score</TableHead>
                      <TableHead>Alignment Label</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {managerAlignments.map(ma => (
                      <TableRow key={ma.managerId}>
                        <TableCell className="font-medium">{ma.managerName}</TableCell>
                        <TableCell className="text-right font-medium">
                          {ma.score}%
                        </TableCell>
                        <TableCell>
                          <span className={`px-3 py-1 rounded text-sm font-medium ${getAlignmentBadgeColor(ma.alignment)}`}>
                            {ma.label}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-4 p-4 bg-gray-50 rounded text-sm text-gray-700">
                  <p className="font-medium mb-2">Alignment Labels:</p>
                  <ul className="space-y-1">
                    <li><span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium">Closely Aligned</span> - Distribution closely matches reference (80%+ alignment)</li>
                    <li><span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">Moderately Skewed</span> - Some deviation from reference (60-80% alignment)</li>
                    <li><span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs font-medium">Highly Skewed</span> - Significant deviation from reference (&lt;60% alignment)</li>
                  </ul>
                  <p className="mt-3 font-medium text-orange-700">
                    ⚠️ These labels are informational only and do not impact ratings automatically
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            managerDistribution && (
              <>
                <DistributionTable 
                  distribution={managerDistribution} 
                  title={`Manager: ${managers.find(m => m.id === selectedManager)?.name}`} 
                />
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle>Manager Alignment Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const alignment = managerAlignments.find(ma => ma.managerId === selectedManager);
                      return alignment ? (
                        <div className="flex items-center gap-4">
                          <div className="text-4xl font-bold text-gray-900">{alignment.score}%</div>
                          <span className={`px-4 py-2 rounded text-lg font-medium ${getAlignmentBadgeColor(alignment.alignment)}`}>
                            {alignment.label}
                          </span>
                        </div>
                      ) : <p>No data available</p>;
                    })()}
                  </CardContent>
                </Card>
              </>
            )
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BellCurveAnalytics;
