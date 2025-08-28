# Requirements Document

## Introduction

This feature focuses on improving the clarity and user understanding of the LC Appeals Planner website. The primary goal is to make the tool more intuitive by providing better explanations, clearer visual hierarchy, and improved user guidance throughout the appeals planning process.

## Requirements

### Requirement 1

**User Story:** As a student using the appeals planner, I want to understand what PMA means and how it affects my grade, so that I can make informed decisions about appealing.

#### Acceptance Criteria

1. WHEN the user views the PMA section THEN the system SHALL display a clear explanation of what PMA stands for
2. WHEN the user hovers over or clicks on PMA information THEN the system SHALL show how PMA is calculated and its impact on final grades
3. WHEN the PMA value is displayed THEN the system SHALL include contextual information about whether this adjustment helps or hurts the grade

### Requirement 2

**User Story:** As a student, I want to understand what the percentage chips (50%, 60%, etc.) represent, so that I can use them effectively to estimate my performance.

#### Acceptance Criteria

1. WHEN the user views the percentage chips THEN the system SHALL display labels indicating these represent grade boundary estimates
2. WHEN the user clicks a percentage chip THEN the system SHALL show which grade boundary that percentage typically represents
3. WHEN percentage chips are displayed THEN the system SHALL include a brief explanation of their purpose

### Requirement 3

**User Story:** As a student, I want to clearly see my current grade and understand what "raw marks to find" means, so that I know exactly what I need to achieve through appeals.

#### Acceptance Criteria

1. WHEN the user enters their raw mark THEN the system SHALL prominently display their current grade based on the final mark
2. WHEN the appeals planning section is shown THEN the system SHALL explain what "raw marks to find" means in plain language
3. WHEN the target grade is displayed THEN the system SHALL clearly show the progression from current grade to target grade
4. WHEN results are calculated THEN the system SHALL provide actionable guidance on next steps

### Requirement 4

**User Story:** As a student, I want the "Aim higher" and "Reset to next boundary" options to be clearly explained, so that I understand what each action does.

#### Acceptance Criteria

1. WHEN the user sees the target grade controls THEN the system SHALL provide clear labels explaining each option
2. WHEN the user clicks "Aim higher" THEN the system SHALL explain they can now select any grade target
3. WHEN the user clicks "Reset to next boundary" THEN the system SHALL explain it returns to automatic next-grade targeting
4. WHEN grade selection buttons are shown THEN the system SHALL indicate which grades are realistic targets

### Requirement 5

**User Story:** As a student using the tool on mobile, I want all interface elements to be clearly visible and usable, so that I can plan my appeals on any device.

#### Acceptance Criteria

1. WHEN the user accesses the tool on mobile THEN the system SHALL display all grade selection buttons in a readable format
2. WHEN the subject picker is opened on mobile THEN the system SHALL fit appropriately within the screen width
3. WHEN input controls are used on mobile THEN the system SHALL provide adequate touch targets and spacing
4. WHEN percentage chips are displayed on mobile THEN the system SHALL arrange them in a user-friendly layout

### Requirement 6

**User Story:** As a student, I want important information to be visually prioritized, so that I can quickly identify the most relevant details for my appeals decision.

#### Acceptance Criteria

1. WHEN the user views the results THEN the system SHALL use visual hierarchy to emphasize current grade, target grade, and marks needed
2. WHEN multiple pieces of information are displayed THEN the system SHALL organize them by importance and relevance
3. WHEN the appeals planner section is shown THEN the system SHALL make it visually prominent as the main feature
4. WHEN calculation results are displayed THEN the system SHALL clearly distinguish between intermediate values and final results

### Requirement 7

**User Story:** As a student, I want validation feedback when entering marks, so that I know if my input is valid and understand any limitations.

#### Acceptance Criteria

1. WHEN the user enters an invalid mark THEN the system SHALL provide immediate feedback about the issue
2. WHEN the user enters a mark outside the valid range THEN the system SHALL explain the acceptable range
3. WHEN the user's input affects calculations THEN the system SHALL update results in real-time with clear indicators
4. WHEN validation errors occur THEN the system SHALL provide helpful suggestions for correction