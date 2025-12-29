import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import {
  AlertCircle,
  Settings,
  TrendingUp,
  Calculator,
  Edit,
  History,
  CheckCircle,
  Lock
} from 'lucide-react';
import { toast } from '../hooks/use-toast';

const RatingConfig = () => {
  const {
    currentRole,
    cycles,
    ratingScales,
    scoreMappings,
    normalizationSettings,
    roundingRules,
    updateScoreMapping,
    updateNormalizationSettings,
    updateRoundingRule,
    checkPermission
  } = useApp();

  const [selectedCycle, setSelectedCycle] = useState(cycles.current);
  const [isEditMappingOpen, setIsEditMappingOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [editableMapping, setEditableMapping] = useState([]);

  // Check permission
  const hasViewPermission = checkPermission(currentRole, 'PMS Cycles', 'view') || 
                            checkPermission(currentRole, 'HR Dashboard', 'view') ||
                            currentRole === 'Super HR';
  const hasEditPermission = checkPermission(currentRole, 'PMS Cycles', 'edit') || 
                            checkPermission(currentRole, 'HR Dashboard', 'edit') ||
                            currentRole === 'Super HR';

  if (!hasViewPermission) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access Rating Configuration.</p>
      </div>
    );
  }

  const currentRatingScale = ratingScales[selectedCycle];
  const currentScoreMapping = scoreMappings[selectedCycle];
  const currentNormSettings = normalizationSettings[selectedCycle];
  const currentRoundingRule = roundingRules[selectedCycle];

  const handleEditMapping = () => {
    setEditableMapping([...currentScoreMapping.currentMapping]);
    setIsEditMappingOpen(true);
  };

  const handleSaveMapping = () => {
    // Validate mapping
    const errors = [];
    
    // Check for gaps and overlaps
    const sortedMapping = [...editableMapping].sort((a, b) => a.scoreFrom - b.scoreFrom);
    for (let i = 0; i < sortedMapping.length - 1; i++) {
      if (sortedMapping[i].scoreTo + 0.01 !== sortedMapping[i + 1].scoreFrom) {
        errors.push(`Gap or overlap detected between ${sortedMapping[i].rating} and ${sortedMapping[i + 1].rating}`);
      }
    }

    // Check if all ratings are covered
    if (sortedMapping[0].scoreFrom !== 0.00 || sortedMapping[sortedMapping.length - 1].scoreTo !== 5.00) {
      errors.push('Mapping must cover full range from 0.00 to 5.00');
    }

    if (errors.length > 0) {
      toast({
        title: 'Validation Error',
        description: errors.join('. '),
        variant: 'destructive'
      });
      return;
    }

    updateScoreMapping(selectedCycle, editableMapping);
    toast({
      title: 'Success',
      description: 'Score-to-rating mapping updated successfully. Changes apply to future calculations only.'
    });
    setIsEditMappingOpen(false);
  };

  const handleMappingChange = (index, field, value) => {
    const newMapping = [...editableMapping];
    newMapping[index] = {
      ...newMapping[index],
      [field]: parseFloat(value) || 0
    };
    setEditableMapping(newMapping);
  };

  const handleNormalizationToggle = (setting, value) => {
    if (!hasEditPermission) {
      toast({
        title: 'Access Denied',
        description: 'You cannot modify normalization settings',
        variant: 'destructive'
      });
      return;
    }

    updateNormalizationSettings(selectedCycle, {
      ...currentNormSettings,
      [setting]: value
    });

    toast({
      title: 'Success',
      description: 'Normalization setting updated'
    });
  };

  const handleBellCurveToggle = (level, value) => {
    if (!hasEditPermission) {
      toast({
        title: 'Access Denied',
        description: 'You cannot modify bell curve visibility',
        variant: 'destructive'
      });
      return;
    }

    updateNormalizationSettings(selectedCycle, {
      ...currentNormSettings,
      bellCurveVisibility: {
        ...currentNormSettings.bellCurveVisibility,
        [level]: value
      }
    });

    toast({
      title: 'Success',
      description: `Bell curve visibility for ${level} updated`
    });
  };

  const handleRoundingRuleChange = (rule) => {
    if (!hasEditPermission) {
      toast({
        title: 'Access Denied',
        description: 'You cannot modify rounding rules',
        variant: 'destructive'
      });
      return;
    }

    const result = updateRoundingRule(selectedCycle, rule);
    if (!result.success) {
      toast({
        title: 'Cannot Update',
        description: result.message,
        variant: 'destructive'
      });
      return;
    }

    toast({
      title: 'Success',
      description: 'Rounding rule updated'
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Rating Scale & Normalization</h1>
        <p className="text-gray-600 mt-1">Configure rating definitions, score mapping, and normalization settings</p>
      </div>

      {/* Cycle Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Label className="font-medium">Select Cycle:</Label>
            <Select value={selectedCycle} onValueChange={setSelectedCycle}>
              <SelectTrigger className="w-[300px]">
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
        </CardContent>
      </Card>

      <Tabs defaultValue="scale">
        <TabsList>
          <TabsTrigger value="scale">
            <Settings className="h-4 w-4 mr-2" />
            Rating Scale
          </TabsTrigger>
          <TabsTrigger value="mapping">
            <TrendingUp className="h-4 w-4 mr-2" />
            Score Mapping
          </TabsTrigger>
          <TabsTrigger value="normalization">
            <Calculator className="h-4 w-4 mr-2" />
            Normalization
          </TabsTrigger>
        </TabsList>

        {/* Rating Scale Tab */}
        <TabsContent value="scale">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Rating Scale (R1-R5)</CardTitle>
                  <CardDescription>
                    Fixed rating scale for {currentRatingScale?.cycleName}
                    {currentRatingScale?.isLocked && (
                      <span className="ml-2 text-orange-600 font-medium">
                        🔒 Locked (Cycle Active)
                      </span>
                    )}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rating Code</TableHead>
                    <TableHead>Display Label</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-center">Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentRatingScale?.ratings.map(rating => (
                    <TableRow key={rating.code}>
                      <TableCell className="font-medium">{rating.code}</TableCell>
                      <TableCell>{rating.label}</TableCell>
                      <TableCell className="text-gray-600">{rating.description}</TableCell>
                      <TableCell className="text-center">
                        {rating.active ? (
                          <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
                <div className="flex gap-3">
                  <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-900">
                    <p className="font-medium mb-1">Rating Scale Policy:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Rating scale is fixed to R1-R5 for all cycles</li>
                      <li>Scale cannot be edited once the cycle is active</li>
                      <li>Ratings are used consistently across all reviews</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Score Mapping Tab */}
        <TabsContent value="mapping">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Score ↔ Rating Mapping</CardTitle>
                  <CardDescription>
                    Version {currentScoreMapping?.version} | Last updated: {formatDate(currentScoreMapping?.updatedAt)}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsHistoryOpen(true)}
                  >
                    <History className="h-4 w-4 mr-2" />
                    View History
                  </Button>
                  {hasEditPermission && (
                    <Button onClick={handleEditMapping}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Mapping
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Score From</TableHead>
                    <TableHead>Score To</TableHead>
                    <TableHead>Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentScoreMapping?.currentMapping.map((range, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{range.scoreFrom.toFixed(2)}</TableCell>
                      <TableCell className="font-medium">{range.scoreTo.toFixed(2)}</TableCell>
                      <TableCell>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded font-medium">
                          {range.rating}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
                <div className="flex gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-900">
                    <p className="font-medium mb-1">Prospective Changes:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Mapping changes apply only to future calculations</li>
                      <li>Existing completed reviews retain original mappings</li>
                      <li>System stores mapping version per cycle</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rounding Rules */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Rounding Logic</CardTitle>
              <CardDescription>
                Select rounding rule for score calculations
                {!currentRoundingRule?.canEdit && (
                  <span className="ml-2 text-orange-600 font-medium">
                    🔒 Cannot change (Final review phase)
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <input
                    type="radio"
                    id="2_decimal"
                    name="rounding"
                    checked={currentRoundingRule?.rule === '2_decimal'}
                    onChange={() => handleRoundingRuleChange('2_decimal')}
                    disabled={!currentRoundingRule?.canEdit || !hasEditPermission}
                    className="h-4 w-4"
                  />
                  <label htmlFor="2_decimal" className="text-sm font-medium">
                    2 Decimal Places
                    <span className="ml-2 text-gray-600 font-normal">(e.g., 4.23)</span>
                  </label>
                </div>

                <div className="flex items-center gap-4">
                  <input
                    type="radio"
                    id="nearest_0_10"
                    name="rounding"
                    checked={currentRoundingRule?.rule === 'nearest_0_10'}
                    onChange={() => handleRoundingRuleChange('nearest_0_10')}
                    disabled={!currentRoundingRule?.canEdit || !hasEditPermission}
                    className="h-4 w-4"
                  />
                  <label htmlFor="nearest_0_10" className="text-sm font-medium">
                    Nearest 0.10
                    <span className="ml-2 text-gray-600 font-normal">(e.g., 4.2)</span>
                  </label>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                <p><strong>Current Rule:</strong> {currentRoundingRule?.description}</p>
                <p className="mt-1">Selected rounding logic applies uniformly across all calculations.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Normalization Tab */}
        <TabsContent value="normalization">
          <Card>
            <CardHeader>
              <CardTitle>Normalization Controls</CardTitle>
              <CardDescription>
                Configure forced distribution and bell curve visibility
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Forced Distribution */}
                <div className="border-b pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium">Forced Distribution</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Enable forced distribution for rating normalization (affects visualization only)
                      </p>
                    </div>
                    <Switch
                      checked={currentNormSettings?.forcedDistribution}
                      onCheckedChange={(value) => handleNormalizationToggle('forcedDistribution', value)}
                      disabled={!hasEditPermission}
                    />
                  </div>
                </div>

                {/* Bell Curve Visibility */}
                <div>
                  <h3 className="text-lg font-medium mb-4">Bell Curve Visibility</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Control who can view bell curve distribution data
                  </p>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium">Organization Level</p>
                        <p className="text-sm text-gray-600">Company-wide distribution view</p>
                      </div>
                      <Switch
                        checked={currentNormSettings?.bellCurveVisibility?.organization}
                        onCheckedChange={(value) => handleBellCurveToggle('organization', value)}
                        disabled={!hasEditPermission}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium">Department Level</p>
                        <p className="text-sm text-gray-600">Department-wise distribution</p>
                      </div>
                      <Switch
                        checked={currentNormSettings?.bellCurveVisibility?.department}
                        onCheckedChange={(value) => handleBellCurveToggle('department', value)}
                        disabled={!hasEditPermission}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium">HOD Level</p>
                        <p className="text-sm text-gray-600">Visible to Head of Department</p>
                      </div>
                      <Switch
                        checked={currentNormSettings?.bellCurveVisibility?.hod}
                        onCheckedChange={(value) => handleBellCurveToggle('hod', value)}
                        disabled={!hasEditPermission}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded">
                  <div className="flex gap-3">
                    <Lock className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-orange-900">
                      <p className="font-medium mb-1">Visibility Restrictions:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Bell curve data is always hidden from Employees</li>
                        <li>Hidden from Reporting Managers by default</li>
                        <li>HODs can only view if explicitly enabled</li>
                        <li><strong>HR and Super HR always have full visibility</strong></li>
                        <li>Normalization controls do not auto-adjust ratings</li>
                        <li>They affect visualization and calibration only</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Mapping Modal */}
      <Dialog open={isEditMappingOpen} onOpenChange={setIsEditMappingOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Score-to-Rating Mapping</DialogTitle>
            <DialogDescription>
              Modify score ranges for each rating. Changes apply prospectively only.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Score From</TableHead>
                  <TableHead>Score To</TableHead>
                  <TableHead>Rating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {editableMapping.map((range, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="5"
                        value={range.scoreFrom}
                        onChange={(e) => handleMappingChange(index, 'scoreFrom', e.target.value)}
                        className="w-24"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        max="5"
                        value={range.scoreTo}
                        onChange={(e) => handleMappingChange(index, 'scoreTo', e.target.value)}
                        className="w-24"
                      />
                    </TableCell>
                    <TableCell>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded font-medium">
                        {range.rating}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditMappingOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveMapping}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* History Modal */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Score Mapping History</DialogTitle>
            <DialogDescription>
              Complete version history of score-to-rating mappings
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[500px] overflow-y-auto">
            {currentScoreMapping?.history.map((historyEntry, idx) => (
              <div key={idx} className="mb-6 pb-6 border-b last:border-0">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-lg">Version {historyEntry.version}</h4>
                  <div className="text-sm text-gray-600">
                    <p>Created by: {historyEntry.createdBy}</p>
                    <p>Effective from: {formatDate(historyEntry.effectiveFrom)}</p>
                  </div>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Score From</TableHead>
                      <TableHead>Score To</TableHead>
                      <TableHead>Rating</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historyEntry.mapping.map((range, rangeIdx) => (
                      <TableRow key={rangeIdx}>
                        <TableCell>{range.scoreFrom.toFixed(2)}</TableCell>
                        <TableCell>{range.scoreTo.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm font-medium">
                            {range.rating}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsHistoryOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RatingConfig;
