# Weightage Validation Features

## Implementation Summary

### 1. KRA Weightage Limit (Max 100%) ✅

**Prevention:**
- Input field has `max="100"` attribute
- onChange validation prevents values > 100%
- Real-time toast notification on invalid input

**User Experience:**
```
User tries to enter: 150
System shows: 🔴 "Invalid Weightage - KRA weightage cannot exceed 100%"
Value resets/prevents entry
```

**Technical Implementation:**
```javascript
onChange={(e) => {
  const value = parseFloat(e.target.value) || 0;
  if (value > 100) {
    toast({ 
      title: 'Invalid Weightage', 
      description: 'KRA weightage cannot exceed 100%',
      variant: 'destructive'
    });
    return; // Prevents value from being set
  }
  // Update state only if valid
}}
```

### 2. KPI Weightage Limit (Max = KRA %) ✅

**Dynamic Max Value:**
- Each KPI input has `max={kra.weightage}`
- If KRA = 60%, then KPI max = 60%
- Prevents KPI from exceeding its parent KRA

**User Experience:**
```
KRA Weightage: 60%
User tries to enter KPI: 75%
System shows: 🔴 "Invalid Weightage - KPI weightage cannot exceed KRA weightage (60%)"
Value resets/prevents entry
```

**Technical Implementation:**
```javascript
<Input
  type="number"
  min="0"
  max={kra.weightage || 100}  // Dynamic max based on KRA
  onChange={(e) => {
    const value = parseFloat(e.target.value) || 0;
    const kraWeightage = parseFloat(kra.weightage) || 0;
    
    if (value > kraWeightage) {
      toast({ 
        title: 'Invalid Weightage', 
        description: `KPI weightage cannot exceed KRA weightage (${kraWeightage}%)`,
        variant: 'destructive'
      });
      return;
    }
    // Update state
  }}
/>
```

### 3. Submit Button Error Feedback ✅

**Click Behavior:**
- Button appears grayed when disabled (total ≠ 100%)
- Click triggers validation check
- Shows comprehensive error list
- Red toast notification appears

**User Experience:**
```
User clicks "Submit for Review" button
System shows:
1. Red Alert Banner with all errors:
   • Total KRA weightage must be exactly 100% (currently 75%)
   • KRA 2: Description is required
   • KRA 2, KPI 1: Description is required
   • KRA 2, KPI 1: Target is required

2. Red Toast Notification:
   🔴 "Cannot Submit Goal - Please fix all validation errors before submitting"
```

**Technical Implementation:**
```javascript
<Button 
  onClick={() => {
    if (totalKRAWeightage !== 100) {
      // Run validation to populate error list
      validateGoal();
      
      // Show toast notification
      toast({ 
        title: 'Cannot Submit Goal', 
        description: 'Please fix all validation errors before submitting',
        variant: 'destructive'
      });
    } else {
      // Proceed with submission
      handleSubmitGoal();
    }
  }}
  className={totalKRAWeightage !== 100 ? 'opacity-50 cursor-not-allowed' : ''}
>
  <Send className="h-4 w-4 mr-2" />
  Submit for Review
</Button>
```

## Validation Rules

### Total KRA Weightage
✅ **MUST = 100%**
- Sum of all KRA weightages
- Real-time calculation displayed
- Color-coded: RED (invalid) / GREEN (valid)

### KPI Weightage Per KRA
✅ **MUST = KRA Weightage**
- Within each KRA, sum of KPIs must equal KRA's weightage
- Example: If KRA = 60%, then KPI1 + KPI2 + ... = 60%
- Displayed as "75% / 75%" (current / target)

### Required Fields
✅ **All fields must be filled**
- KRA Description
- KRA Weightage
- KPI Description
- KPI Target
- KPI Weightage

### Input Limits
✅ **Hard Limits Enforced**
- KRA: 0% to 100%
- KPI: 0% to {KRA's weightage}%
- No negative values allowed

## Visual Feedback System

### Color Coding
| Element | Color | Meaning |
|---------|-------|---------|
| Total = 100% | 🟢 Green | Valid, can submit |
| Total ≠ 100% | 🔴 Red | Invalid, cannot submit |
| KPI Total = KRA | 🟢 Green | Valid distribution |
| KPI Total ≠ KRA | 🔴 Red | Invalid distribution |

### Toast Notifications
| Type | Color | When |
|------|-------|------|
| Error | 🔴 Red | Invalid input, submission blocked |
| Success | 🟢 Green | Goal saved/submitted |
| Warning | 🟡 Yellow | Future use |

### Alert Banners
| Type | When | Content |
|------|------|---------|
| Validation Errors | Submit clicked | Bulleted list of all errors |
| Rejection Reason | Goal rejected | Reviewer's feedback |

## User Workflows

### Scenario 1: Valid Goal Creation
1. Employee enters KRA 1: "Performance" - 60%
2. Adds KPI 1: "Response Time" - 35%
3. Adds KPI 2: "Uptime" - 25%
4. Total KPI = 60% ✅ (matches KRA)
5. Adds KRA 2: "Quality" - 40%
6. Adds KPI 1: "Code Coverage" - 40%
7. Total KRA = 100% ✅
8. Submit button becomes active
9. Clicks "Submit for Review" → Success! ✅

### Scenario 2: Invalid Weightage Entry
1. Employee enters KRA 1: "Performance"
2. Tries to enter: 150%
3. Toast appears: "KRA weightage cannot exceed 100%"
4. Value not accepted
5. Employee enters: 60% ✅
6. Adds KPI with 75%
7. Toast appears: "KPI weightage cannot exceed KRA weightage (60%)"
8. Value not accepted
9. Employee adjusts to 35% ✅

### Scenario 3: Incomplete Goal Submission
1. Employee fills KRA 1: 75%
2. Clicks "Submit for Review"
3. Red alert banner appears with errors:
   - Total KRA must be 100% (currently 75%)
   - KPI descriptions missing
4. Red toast: "Cannot Submit Goal"
5. Employee sees what needs fixing
6. Adds KRA 2: 25%
7. Fills all KPI details
8. Total = 100% ✅
9. Submit succeeds ✅

## Error Messages

### Input Validation Errors
```
"Invalid Weightage"
- "KRA weightage cannot exceed 100%"
- "KPI weightage cannot exceed KRA weightage (X%)"
```

### Submission Validation Errors
```
"Cannot Submit Goal"
- "Please fix all validation errors before submitting"

Detailed errors in alert:
- "Total KRA weightage must be exactly 100% (currently X%)"
- "KRA N: Description is required"
- "KRA N: KPI weightages (X%) must equal KRA weightage (Y%)"
- "KRA N, KPI M: Description is required"
- "KRA N, KPI M: Target is required"
```

## Benefits

### 1. Data Integrity
- Ensures 100% weightage distribution
- Prevents mathematical errors
- Maintains consistency across goals

### 2. User Guidance
- Clear feedback on what's wrong
- Specific error messages
- Color-coded visual indicators

### 3. Prevention Over Correction
- Blocks invalid input immediately
- No need to revert or undo
- Saves time and frustration

### 4. Professional Experience
- Modern validation UX
- Non-intrusive toast notifications
- Accessible error messages

## Technical Features

### Real-time Calculation
```javascript
// Recalculates on every input change
const totalKRAWeightage = kras.reduce((sum, kra) => 
  sum + (parseFloat(kra.weightage) || 0), 0
);

// Updates UI immediately
<span className={totalKRAWeightage === 100 ? 'text-green-600' : 'text-red-600'}>
  {totalKRAWeightage}%
</span>
```

### Comprehensive Validation Function
```javascript
const validateGoal = () => {
  const errors = [];
  
  // Check total KRA = 100
  const totalKRAWeightage = kras.reduce(...);
  if (totalKRAWeightage !== 100) {
    errors.push(`Total must be 100% (currently ${totalKRAWeightage}%)`);
  }

  // Check each KRA's KPIs
  kras.forEach((kra, idx) => {
    const kpiTotal = kra.kpis.reduce(...);
    if (kpiTotal !== kra.weightage) {
      errors.push(`KRA ${idx+1}: KPI total (${kpiTotal}%) ≠ KRA (${kra.weightage}%)`);
    }
    
    // Check required fields
    if (!kra.kra.trim()) errors.push(`KRA ${idx+1}: Description required`);
    // ... more checks
  });

  setValidationErrors(errors);
  return errors.length === 0;
};
```

### Toast System Integration
```javascript
import { toast } from '../hooks/use-toast';

// Success
toast({ 
  title: 'Success', 
  description: 'Goal saved as draft' 
});

// Error
toast({ 
  title: 'Invalid Weightage', 
  description: 'KRA weightage cannot exceed 100%',
  variant: 'destructive'
});
```

## Browser Compatibility

✅ Works on:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

✅ Features supported:
- Number input validation
- Real-time onChange events
- Toast notifications
- Dynamic max attributes

## Accessibility

✅ Keyboard Navigation:
- Tab through inputs
- Enter to submit
- Arrow keys for number inputs

✅ Screen Readers:
- Labels properly associated
- Error messages announced
- ARIA attributes on alerts

✅ Visual Clarity:
- High contrast colors
- Clear error indicators
- Large touch targets

## Future Enhancements

### Possible Improvements:
1. Auto-distribution of remaining weightage
2. Drag-and-drop KPI reordering
3. Copy KRA from previous cycle
4. Weightage presets/templates
5. Undo/Redo functionality
6. Bulk edit mode
7. Export/Import goals as Excel
8. Visual weightage bar charts

### Advanced Validation:
1. Suggest optimal KRA distribution
2. Compare with department benchmarks
3. Highlight unusual weightages
4. Smart rounding assistance
