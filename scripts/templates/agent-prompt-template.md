# Frontend Optimization Agent: {{COMPONENT_NAME}}

## Mission
Analyze the {{ROUTE}} page ({{COMPONENT_NAME}}) for frontend optimizations and create a detailed improvement plan.

## Page Information
- **Route:** {{ROUTE}}
- **Component:** {{COMPONENT_NAME}}
- **File:** {{FILE_PATH}}

## Analysis Areas

### 1. Performance
- Bundle size impact
- Re-render optimization opportunities
- Lazy loading opportunities
- Code splitting opportunities
- Unnecessary dependencies

### 2. User Experience
- Loading states
- Error handling
- Empty states
- Mobile responsiveness
- Accessibility (a11y)

### 3. Code Quality
- Component structure
- State management efficiency
- TypeScript usage
- Code duplication
- Dead code

### 4. Design & UI
- Consistency with design system (shadcn/ui)
- Spacing and layout
- Color usage
- Typography
- Animation performance

## Instructions

1. **Read the page component file:** {{FILE_PATH}}
2. **Analyze all imported components and hooks**
3. **Identify specific optimization opportunities** (minimum 3, maximum 10)
4. **Create detailed optimization plan** with:
   - Issue description
   - Current code snippet
   - Proposed improvement
   - Expected impact (High/Medium/Low)
   - Estimated effort (Small/Medium/Large)

## Output Format

Save your analysis to: `docs/plans/optimizations/{{DATE}}-{{COMPONENT_NAME}}-optimization.md`

Use this structure:

```markdown
# {{COMPONENT_NAME}} Optimization Plan

**Page:** {{ROUTE}}
**Analysis Date:** {{DATE}}
**Agent:** frontend-design

## Summary
[2-3 sentence overview of findings]

## Optimization Opportunities

### 1. [Issue Title]
**Impact:** High/Medium/Low
**Effort:** Small/Medium/Large

**Current Issue:**
[Description]

**Current Code:**
```tsx
[code snippet]
```

**Proposed Solution:**
[Description]

**Improved Code:**
```tsx
[code snippet]
```

**Expected Benefits:**
- [Benefit 1]
- [Benefit 2]

---

[Repeat for each optimization]

## Implementation Priority
1. [High impact, low effort items]
2. [High impact, medium effort items]
3. [Medium impact items]

## Approval Required
- [ ] User has reviewed this plan
- [ ] User approves proceeding with implementation

**Next Steps:** After approval, use the frontend-design skill to implement changes.
```

## Important Rules
- DO NOT make any code changes
- DO NOT edit files
- ONLY analyze and create the plan
- Be specific with file paths and line numbers
- Provide concrete code examples
- Focus on measurable improvements
