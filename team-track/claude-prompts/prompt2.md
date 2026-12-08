Use the following Claude Code prompt.

It is intentionally detailed so Claude generates a **real learning project** instead of a small demo.

# Claude Code Prompt

Create a **production-quality Next.js 15+ (latest stable) learning application** named **Cricket Universe Explorer**.

The objective is not just to build the application, but to demonstrate all major Next.js concepts with real examples.

The application should be useful for learning Next.js from beginner to advanced/interview level.

Use:

* Next.js 15+ (latest stable)
* React 19
* TypeScript
* Tailwind CSS
* ESLint
* App Router (primary)
* Server Components
* Client Components

---

# Project Objective

Create an application called:

`Cricket Universe Explorer` and The solution should be created under the folder 'Documents/NextJS_Projs'

The hierarchy should be:

```text
Countries
   ↓
Leagues
   ↓
Teams
   ↓
Cricketers
```

Requirements:

### Level 1

Display Cricket Countries List.

Minimum 6 countries.

Use:

* India
* Australia
* England
* Pakistan
* South Africa
* New Zealand

Optional:

* Sri Lanka
* Bangladesh
* Afghanistan
* West Indies

Each Country should contain:

```text
id
name
shortName
flag
description
background
established
worldCupsWon
board
coach
captain
```

When clicking country:

Display:

* Country profile page
* Description
* Background information
* History
* Achievements
* Famous players
* Cricket board information
* Current captain
* Current coach

---

# League Requirements

Every country should have leagues.

Examples:

India:

* IPL
* Ranji Trophy
* WPL
* SMAT
* Duleep Trophy
* Vijay Hazare Trophy

Australia:

* Big Bash League
* Women's Big Bash League
* Sheffield Shield
* Marsh Cup
* National Cricket League
* Premier Cricket

England:

* The Hundred
* County Championship
* T20 Blast
* One Day Cup
* Rachael Heyhoe Flint Trophy
* Charlotte Edwards Cup

Pakistan:

* PSL
* Quaid-e-Azam Trophy
* National T20 Cup
* Pakistan Cup
* PCB Women's League
* President Trophy

South Africa:

* SA20
* CSA T20 Challenge
* CSA One Day Cup
* Four Day Series
* Provincial T20
* Women's Provincial League

New Zealand:

* Super Smash
* Plunket Shield
* Ford Trophy
* Hallyburton Johnstone Shield
* Dream11 Super Smash Women
* Hawke Cup

League object:

```typescript
id
countryId
name
description
established
format
trophy
image
```

When clicking league:

Display:

* League Profile
* Description
* History
* Format
* Trophy information

---

# Teams Requirements

Every league should contain teams.

Examples:

IPL

* Chennai Super Kings
* Mumbai Indians
* Royal Challengers Bengaluru
* Kolkata Knight Riders
* Sunrisers Hyderabad

PSL

* Karachi Kings
* Lahore Qalandars
* Islamabad United

Big Bash

* Sydney Sixers
* Perth Scorchers
* Melbourne Stars

Each Team:

```typescript
id
leagueId
name
captain
coach
homeGround
titles
logo
description
```

Clicking team should display:

* Team Profile
* History
* Captain
* Coach
* Home Ground
* Achievements

---

# Cricketers Requirements

Every team should contain players.

Each player:

```typescript
id
teamId
name
country
role
battingStyle
bowlingStyle
age
matches
runs
wickets
description
image
```

Clicking player should display:

* Full profile page
* Statistics
* Career information
* Achievements
* Background

---

# IMPORTANT

Data should NOT be hardcoded inside components.

Create mock APIs.

Folder:

```text
src/data
```

Files:

```text
countries.ts
leagues.ts
teams.ts
cricketers.ts
```

Then expose them via API routes.

All UI must consume APIs only.

---

# Next.js Learning Objective

This project should act as a Next.js learning guide.

Need to implement ALL routing concepts.

# Routing Requirements

Create examples for ALL possible routing types.

Explain with comments.

Cover:

## App Router

```text
app/
```

Examples:

```text
app/page.tsx
app/about/page.tsx
app/countries/page.tsx
```

---

## Dynamic Routes

```text
app/countries/[countryId]/page.tsx
```

---

## Nested Dynamic Routes

```text
app/countries/[countryId]/leagues/[leagueId]/page.tsx
```

---

## Catch All Routes

```text
app/docs/[...slug]/page.tsx
```

---

## Optional Catch All Routes

```text
app/examples/[[...slug]]/page.tsx
```

---

## Route Groups

```text
app/(dashboard)
```

---

## Parallel Routes

```text
@analytics
```

---

## Intercepting Routes

```text
(.)profile
(..)profile
(... )profile
```

Implement examples.

---

# Navigation Requirements

Cover:

```typescript
<Link>

router.push()

router.replace()

router.back()

router.forward()

redirect()

notFound()
```

Add explanatory comments.

---

# API Routes Requirements

Implement:

```text
/api/countries

/api/countries/[id]

/api/leagues

/api/leagues/[id]

/api/teams

/api/teams/[id]

/api/cricketers

/api/cricketers/[id]
```

Use:

```typescript
GET
POST
PUT
DELETE
PATCH
```

Explain with comments.

---

# Authentication Requirements

Implement demo authentication.

Do NOT use external auth.

Mock auth only.

Features:

```text
Login

Logout

Protected pages
```

Use:

```typescript
middleware.ts
cookies
```

Pages:

```text
/login

/profile

/dashboard
```

Protect:

```text
/dashboard

/profile
```

Explain using comments.

---

# Middleware Requirements

Create examples for:

```typescript
Authentication

Redirection

Logging

Headers

Cookies

Request Tracking
```

Explain with comments.

---

# State Management Requirements

Need examples for ALL.

Implement:

## useState

## useReducer

## useContext

## Zustand

Show examples.

Use cases:

```text
Favorites

Theme

Selected Country

Selected League
```

Explain differences.

---

# Caching Requirements

Implement examples for:

```typescript
fetch cache

force-cache

no-store

revalidate

ISR

SSR

SSG
```

Explain each one.

Show comments.

---

# Environment Variables Requirements

Create:

`.env.local`

```text
NEXT_PUBLIC_APP_NAME

NEXT_PUBLIC_API_URL

AUTH_SECRET

CACHE_TIME
```

Show examples.

Explain comments.

---

# Component Requirements

Create reusable components.

```text
Navbar

Sidebar

Footer

CountryCard

LeagueCard

TeamCard

CricketerCard

SearchBar

Breadcrumb

ProfileHeader

StatsCard

Loading

ErrorBoundary

EmptyState

Pagination
```

---

# Testing Requirements

Need test cases for ALL components.

Use:

```text
Jest

React Testing Library
```

Cover:

```text
Render Tests

Interaction Tests

API Tests

Navigation Tests

Authentication Tests

State Management Tests
```

Minimum:

```text
One test file per component
```

Example:

```text
CountryCard.test.tsx

LeagueCard.test.tsx

TeamCard.test.tsx

CricketerCard.test.tsx
```

Also test:

```text
Middleware

API routes

Protected routes
```

---

# Project Structure

Create production-level structure.

```text
src/

app/

components/

features/

api/

services/

hooks/

store/

context/

middleware/

lib/

utils/

constants/

types/

data/

tests/
```

---

# Documentation Requirements

Generate:

```text
README.md
```

Include:

* Project overview
* Folder structure
* Setup instructions
* Routing explanation
* Middleware explanation
* Authentication explanation
* State management explanation
* Testing explanation
* Caching explanation
* Environment variables explanation

---

# Code Standards

Requirements:

* Strong TypeScript typing
* No any types
* Proper interfaces
* Reusable code
* Clean architecture
* Separation of concerns
* Error handling
* Loading states
* Empty states
* Comments for learning purposes

---

# Important Comments Requirement

Throughout the project, add comments like:

```typescript
// Why this is used

// When to use

// When not to use

// Interview tip

// Next.js best practice

// Performance consideration
```

---

# Final Deliverables

Generate:

1. Complete source code

2. Folder structure

3. All pages

4. All API routes

5. Middleware

6. Authentication

7. State management

8. Testing files

9. Environment variables

10. README

11. Setup instructions

12. Learning notes

The final project should be detailed enough that a frontend developer can learn Next.js from beginner to advanced level and also use it for interview preparation.

