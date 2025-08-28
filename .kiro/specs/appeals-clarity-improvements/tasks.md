# Implementation Plan

- [x] 1. Create foundational UI components for explanations and tooltips
  - Create InfoTooltip component with hover and click interactions
  - Implement ValidationFeedback component for input validation
  - Add utility functions for validation logic
  - _Requirements: 1.1, 1.2, 7.1, 7.2_

- [x] 2. Implement PMA explanation and context
  - Add PMA explanation tooltip to the PMA display section
  - Create expandable explanation of PMA calculation
  - Include contextual information about PMA impact on grades
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 3. Create current grade display component
  - Implement GradeDisplay component showing current grade prominently
  - Add visual indicators for grade boundaries
  - Include progression visualization from current to target grade
  - _Requirements: 3.1, 3.3, 6.1_

- [ ] 4. Enhance percentage chips with contextual information
  - Add labels to percentage chips explaining they represent grade boundaries
  - Implement tooltips showing which grade each percentage typically represents
  - Include brief explanation of percentage chip purpose
  - _Requirements: 2.1, 2.2, 2.3_

- [ ] 5. Improve mark input validation and feedback
  - Add real-time validation to mark input field
  - Implement validation feedback messages for invalid inputs
  - Create helpful suggestions for out-of-range values
  - Add visual indicators for input validation state
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 6. Clarify appeals planning section explanations
  - Add clear explanation of what "raw marks to find" means
  - Implement actionable guidance for next steps
  - Create visual progression indicators from current to target grade
  - _Requirements: 3.2, 3.3, 3.4_

- [-] 7. Enhance target grade controls with clear labeling
  - Improve "Aim higher" and "Reset to next boundary" button labels
  - Add explanatory text for each target grade mode
  - Implement indicators for realistic grade targets
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 8. Optimize mobile responsiveness for grade selection
  - Improve grade selection button layout for mobile screens
  - Ensure adequate touch targets and spacing
  - Implement responsive wrapping for grade buttons
  - _Requirements: 5.1, 5.4_

- [ ] 9. Enhance subject picker mobile experience
  - Adjust popover width to fit mobile screens appropriately
  - Improve touch interactions for subject selection
  - Ensure search functionality works well on mobile
  - _Requirements: 5.2_

- [ ] 10. Improve visual hierarchy and information organization
  - Reorganize layout to emphasize most important information
  - Implement visual hierarchy using typography and spacing
  - Make appeals planner section more prominent
  - Distinguish between intermediate values and final results
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [ ] 11. Add comprehensive mobile layout improvements
  - Optimize input controls spacing and sizing for mobile
  - Improve percentage chips layout on small screens
  - Ensure all interactive elements have adequate touch targets
  - _Requirements: 5.3, 5.4_

- [ ] 12. Implement real-time calculation updates with clear indicators
  - Add visual feedback when calculations update
  - Implement smooth transitions for result changes
  - Ensure all calculation updates are clearly communicated to users
  - _Requirements: 7.3_