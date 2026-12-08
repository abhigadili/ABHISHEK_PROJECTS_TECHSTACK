Create a comprehensive **ReactJS Master Documentation Library**.

Source PDF:

`Documents/All_FILES_After_06062026/ReactJS topics list.pdf`

Output folder:

`Documents/All_FILES_After_06062026/react`

---

# PRIMARY OBJECTIVE

Read and analyze the source PDF:

`Documents/All_FILES_After_06062026/ReactJS topics list.pdf`

Start from the **Basics** topic onwards.

Generate a complete React learning documentation library.

I am a beginner.

The documentation should gradually take me from:

Beginner → Intermediate → Advanced → Expert → Enterprise Developer

The documentation should be useful for:

* Self-learning
* Daily reference
* Enterprise projects
* Technical interviews
* Senior Frontend Developer interviews
* React interviews
* Real-world projects

---

# PDF GENERATION RULE (VERY IMPORTANT)

Do NOT generate one huge PDF.

Split the documentation into multiple PDFs.

Minimum:

7 PDFs

Allowed:

7 or more PDFs

Prioritize readability and explanation quality over file count.

Need the same order topics what we have seen in the above PDF 'ReactJS topics list.pdf'

Suggested PDFs:

you have to decide the pdfs based on the above referenced pdf.
```

Generate matching `.md` and `.pdf` files for every part.

Example:

```text
React-Part-*-topics-*.md
React-Part-*-topics-*.pdf

Final part would be 
React-Part-*-Interview-Guide.md
React-Part-*-Interview-Guide.pdf
```

Save everything here:

`Documents/All_FILES_After_06062026/react`

---

# SOURCE OF TRUTH (IMPORTANT)

The PDF:

`Documents/All_FILES_After_06062026/ReactJS topics list.pdf`

is the primary source.

Read all topics from it.

Do NOT skip any topic.

If duplicate topics exist, merge them properly.

If topics are missing that are important in modern React, automatically add them.

Mark them as:

```text
Additional Recommended Topic
```

---

# EXPLANATION RULE (VERY IMPORTANT)

For EVERY topic and sub-topic:

Minimum:

8 lines explanation

Maximum:

100 lines explanation

Do NOT count:

* Code snippets
* Example outputs
* Tables

Only descriptive content counts.

Do NOT provide short explanations.

Do NOT provide one-line definitions.

Every explanation should be beginner-friendly.

Explain like teaching someone new.

---

# MANDATORY EXPLANATION STRUCTURE

For EVERY topic and sub-topic use this format.

## What is it?

## Why was it introduced?

## Why do we need it?

## What problem does it solve?

## How does it work internally?

## When should we use it?

## When should we NOT use it?

## Advantages

## Disadvantages

## Best Practices

## Common Mistakes

## Interview Tips

## Real World Usage

---

# EXAMPLE RULE (VERY IMPORTANT)

If a topic supports examples:

Always provide examples.

For EVERY example provide:

### Example Name

### Scenario

### Code

### Explanation (super detailed)

### Previous Output (if applicable)

### Current Output

### Why output changed

### Edge Cases

### Performance Consideration

---

# PROPERTIES / OPTIONS RULE (IMPORTANT)

If a topic contains:

* Properties
* Parameters
* Options
* Arguments

Explain ALL of them.

Format:

```text
Property Name

What is it

Data Type

Default Value

When to use

Example

Explanation
```

Examples:

* Props
* Hook arguments
* Fetch options
* Axios options
* Router options

Explain all.

---

# MUST INCLUDE THESE ADDITIONAL TOPICS

Even if they are missing from the source PDF.

---

# TSX (VERY IMPORTANT)

Create a dedicated chapter.

Explain:

* What is TSX
* TSX vs JSX
* Why TSX exists
* Advantages
* Examples
* Enterprise examples

Examples included.

---

# REACT ROUTING (VERY IMPORTANT)

Create a dedicated chapter.

Cover:

BrowserRouter

Routes

Route

Link

NavLink

Navigate

useNavigate

Outlet

Nested Routes

Protected Routes

Lazy Routes

Route Guards

404 Pages

Explain Browser Back concepts.

Explain history concepts.

Explain:

```text
history.push

history.replace

browser back button

browser forward button

navigation stack
```

Provide examples.

Explain every example.

---

# PROP DRILLING (VERY IMPORTANT)

Create a massive chapter.

Explain:

* What is Prop Drilling
* Why it happens
* Problems
* How to solve

Solutions:

* Context API
* Zustand
* Redux

Examples included.

Provide diagrams.

---

# INTERCEPTOR KIND OF CONCEPT IN REACT (VERY IMPORTANT)

Create a dedicated chapter.

Explain:

React doesn't have Angular interceptors.

Show interceptor-like implementations.

Examples:

Axios Interceptors

Fetch Wrapper

Global Error Handler

Request Handler

Response Handler

Token Injection

Refresh Token

Retry Mechanism

Explain:

* Why
* How
* When

Examples included.

---

# FETCH API (VERY IMPORTANT)

Massive chapter.

Explain:

Options:

```javascript
method

headers

body

mode

cache

credentials

redirect

signal
```

Examples included.

---

# AXIOS (VERY IMPORTANT)

Massive chapter.

Explain:

Properties:

```javascript
baseURL

headers

timeout

params

data

responseType

validateStatus
```

Explain interceptors.

Examples included.

---

# HOOKS (VERY IMPORTANT)

Massive chapter.

Cover ALL hooks.

Explain ALL of these.

```text
useState

useEffect

useRef

useMemo

useCallback

useReducer

useContext

useLayoutEffect

useImperativeHandle

useDebugValue

useId

useTransition

useDeferredValue

useSyncExternalStore

useActionState

useFormStatus

useOptimistic

useNavigate

useSelector
```

For every hook provide:

```text
What

Why

When

When NOT to use

Arguments

Return values

Examples

Scenario examples

Edge cases

Example explanations

Performance considerations

Interview tips
```

---

# SUPER IMPORTANT HOOKS SECTION

Create dedicated chapters for:

```text
useCallback

useContext

useEffect

useMemo

useReducer

useRef

useState
```

Provide MANY examples.

Do NOT miss examples.

Cover scenarios:

* API calls
* Timers
* Forms
* Search boxes
* Debouncing
* Parent child rerenders
* Infinite loops
* Stale closures
* Memory leaks
* Mutable references
* Derived state
* Global state

For EVERY example provide:

```text
Scenario

Code

Explanation

Previous Output

Current Output

Why output changed

Common mistakes

Edge cases

Performance considerations
```

---

# REACT QUERY / TANSTACK QUERY (VERY IMPORTANT)

Create a massive chapter.

Explain:

```text
useQuery

useMutation

queryKey

queryFn

staleTime

gcTime

invalidateQueries

prefetchQuery

retry

enabled
```

Examples included.

Explain every property.

---

# ZUSTAND (VERY IMPORTANT)

Create a massive chapter.

Explain:

```text
create

set

get

persist

middleware

selectors
```

Examples included.

Explain every line.

---

# REDUX (VERY IMPORTANT)

Massive chapter.

Explain:

Redux Fundamentals

Redux Toolkit

Store

Reducers

Actions

Slices

Dispatch

Selectors

Middleware

Thunk

RTK Query

Examples included.

Explain every line.

---

# REACT WITH OTHER TOOLS (VERY IMPORTANT)

Create a dedicated section.

Explain React integration with:

```text
Node.js

Express.js

REST APIs

GraphQL

Next.js

TypeScript

Redux

Zustand

Tanstack Query

Material UI

Tailwind CSS

Bootstrap

Firebase

Socket.io
```

Provide examples.

Provide explanations.

---

# REACT RELEASE HISTORY (VERY IMPORTANT)

Create a massive chapter.

Cover ALL versions.

Explain:

React 16

React 17

React 18

React 19

For every release explain:

```text
Release Date

New Features

Why introduced

Examples

Migration considerations

Deprecated concepts

Interview tips
```

Also explain:

```text
Current latest stable version

Why it is recommended

What enterprise projects currently use
```

Generate information based on the latest stable version available during generation time.

---

# DIAGRAM REQUIREMENTS

Generate diagrams where applicable.

Examples:

```text
Component Lifecycle

Hook Lifecycle

Rendering Flow

State Flow

Redux Flow

Tanstack Query Flow

Zustand Flow

Browser Routing Flow

Navigation Flow

Context Flow

Prop Drilling Flow
```

Use Mermaid diagrams.

---

# ADDITIONAL REQUIREMENTS

Include:

```text
Table Of Contents

Chapter Summaries

Best Practices

Common Mistakes

Performance Optimization

Security Considerations

Accessibility Considerations

Debugging Tips

Production Recommendations

Cheat Sheets

Interview Notes

Migration Notes
```

---

# INTERVIEW PREPARATION

Create a dedicated final PDF.

Generate:

```text
React-Interview-Guide.pdf
```

Sections:

```text
Beginner Questions

Intermediate Questions

Advanced Questions

Scenario Based Questions

Production Questions

Performance Questions

Hook Questions

Routing Questions

Redux Questions

React Query Questions

Zustand Questions
```

Minimum:

300+ questions with answers.

---

# CODE REQUIREMENTS

Use:

* React 19 latest stable
* TypeScript
* Functional Components
* Modern approaches only

Avoid deprecated concepts unless teaching historical context.

Explain deprecated concepts separately.

---

# IMPORTANT COMMENT REQUIREMENT

Throughout examples add comments like:

```javascript
// Why are we using this?

// When should we use this?

// When should we avoid this?

// Interview Tip

// Performance consideration

// Common mistake
```

---

# FINAL EXPECTATION

The generated documentation library should be detailed enough that a beginner can learn React from scratch and progress toward:

* Senior React Developer
* Frontend Architect
* Technical Lead

while also serving as a long-term professional reference guide and interview preparation library.

Prioritize explanation quality over document size.

