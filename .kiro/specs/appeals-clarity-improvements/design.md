# Design Document

## Overview

This design focuses on improving the clarity and user understanding of the LC Appeals Planner through better information architecture, clearer explanations, and improved visual hierarchy. The design maintains the existing dark theme and overall layout while enhancing user comprehension and mobile usability.

## Architecture

### Information Hierarchy
The design reorganizes information flow to prioritize user understanding:

1. **Input Section** - Subject, level, and raw mark entry with enhanced validation
2. **Current Status** - Clear display of current grade and PMA explanation
3. **Appeals Planning** - Prominent section with clear explanations and actionable results
4. **Supporting Information** - Contextual help and explanations

### Component Structure
- Enhanced `MarkInput` with validation feedback and contextual help
- New `GradeDisplay` component for current grade visualization
- Improved `AppealsPlanner` with clearer explanations
- New `InfoTooltip` component for contextual explanations
- Enhanced mobile-responsive layout components

## Components and Interfaces

### Enhanced Information Display Components

#### `InfoTooltip` Component
```typescript
interface InfoTooltipProps {
  content: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}
```
- Provides contextual explanations for complex terms
- Accessible via hover and click
- Mobile-friendly with touch support

#### `GradeDisplay` Component
```typescript
interface GradeDisplayProps {
  currentGrade: GradeCode;
  level: 'HL' | 'OL';
  finalMark: number;
  total: number;
  showProgression?: boolean;
}
```
- Prominently displays current grade
- Shows grade boundaries context
- Visual progression indicators

#### `ValidationFeedback` Component
```typescript
interface ValidationFeedbackProps {
  isValid: boolean;
  message?: string;
  type: 'error' | 'warning' | 'info';
}
```
- Real-time validation feedback
- Clear error messages and suggestions
- Visual indicators for input status

### Enhanced Input Components

#### Improved `MarkInput`
- Add validation feedback display
- Include contextual help for percentage chips
- Improve mobile touch targets
- Add real-time calculation updates

#### Enhanced `SubjectPicker`
- Improve mobile responsiveness
- Add search functionality hints
- Better visual grouping

### Appeals Planning Section

#### `AppealsExplanation` Component
- Clear explanation of "raw marks to find"
- Visual progression from current to target grade
- Actionable next steps guidance

#### Enhanced Target Grade Controls
- Clear labeling for "Aim higher" vs "Reset" options
- Contextual explanations for each mode
- Visual indicators for realistic targets

## Data Models

### Enhanced Calculation Context
```typescript
interface CalculationContext {
  subject: SubjectItem;
  level: 'HL' | 'OL';
  rawMark: number;
  pmaAdjustment: number;
  finalMark: number;
  currentGrade: GradeCode;
  isValidInput: boolean;
  validationMessage?: string;
}
```

### User Guidance State
```typescript
interface GuidanceState {
  showPMAExplanation: boolean;
  showGradeBoundaryHelp: boolean;
  targetGradeMode: 'auto' | 'manual';
  selectedExplanations: string[];
}
```

## Error Handling

### Input Validation
- Real-time validation for mark entries
- Clear error messages for out-of-range values
- Helpful suggestions for correction
- Visual indicators for validation state

### Calculation Errors
- Graceful handling of edge cases
- Clear messaging for impossible scenarios
- Fallback displays for calculation failures

### Mobile Responsiveness
- Responsive breakpoint handling
- Touch-friendly error recovery
- Appropriate sizing for small screens

## Testing Strategy

### User Comprehension Testing
- Test explanations with target users
- Validate terminology clarity
- Ensure mobile usability
- Test information hierarchy effectiveness

### Functional Testing
- Validate all calculation scenarios
- Test input validation edge cases
- Verify mobile responsive behavior
- Test tooltip and explanation interactions

### Visual Regression Testing
- Ensure consistent visual hierarchy
- Validate mobile layout integrity
- Test dark theme consistency
- Verify accessibility color contrast

## Implementation Approach

### Phase 1: Information Architecture
- Add explanatory content and tooltips
- Implement current grade display
- Enhance PMA explanation section

### Phase 2: Input Improvements
- Add validation feedback
- Improve percentage chip explanations
- Enhance mobile input experience

### Phase 3: Appeals Planning Enhancement
- Clarify target grade controls
- Add progression visualization
- Implement actionable guidance

### Phase 4: Mobile Optimization
- Responsive layout improvements
- Touch target optimization
- Mobile-specific interaction patterns

## Visual Design Principles

### Clarity First
- Use clear, jargon-free language
- Provide context for all technical terms
- Prioritize essential information visually

### Progressive Disclosure
- Show basic information first
- Provide detailed explanations on demand
- Use tooltips and expandable sections

### Visual Hierarchy
- Emphasize current grade and target results
- Use typography and spacing to guide attention
- Group related information logically

### Mobile-First Responsive Design
- Design for mobile constraints first
- Scale up for larger screens
- Maintain usability across all devices