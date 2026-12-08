Create a complete **LM Company Portal Backend Solution**.

The objective is NOT simply creating APIs.

This should become a **Node.js + Express.js + MongoDB Learning and Enterprise Project** that helps me understand:

* Node.js from scratch
* Express.js from scratch
* MongoDB integration
* Authentication
* Authorization
* JWT
* OAuth2
* Redis caching
* Middleware concepts
* Logging
* Exception handling
* CORS
* Environment configurations
* API architecture
* MongoDB operations in Node.js
* Enterprise folder structures
* Testing
* Interview preparation

The project should be useful for:

* Learning Node.js
* Learning Express.js
* Learning MongoDB
* Technical interviews
* Enterprise projects
* Senior backend developer preparation

Use:

* Node.js latest LTS
* Express.js latest stable
* MongoDB latest stable
* TypeScript (preferred)
* Redis
* JWT

---

# PROJECT NAME

`lm-company-portal`

---

# PRIMARY REQUIREMENTS

Create a complete backend system for a company portal.

Modules:

```text
Company

Employee

Department

Room

Meeting Room

Available Meeting Room

Authentication

Authorization

User Management
```

---

# DATABASE REQUIREMENT

Use MongoDB.

If database does not exist:

```javascript
lmcompany
```

Create automatically.

Connection should come from environment variables.

Do NOT hardcode values.

Create collections:

```text
users

companies

employees

departments

rooms

meetings

roles

permissions

refreshTokens

auditLogs
```

---

# TECHNOLOGY STACK

Use:

```text
Node.js

Express.js

MongoDB

Redis

JWT

OAuth2 (Demo)

Mongoose

Morgan

Winston

Cors

Dotenv

Helmet

Joi

Bcrypt

Cookie Parser
```

Optional:

```text
Zod

Node Cache
```

---

# PROJECT STRUCTURE

Create enterprise folder structure.

```text
src/

server/

config/

controllers/

routes/

services/

repositories/

middlewares/

validators/

schemas/

models/

interfaces/

types/

constants/

helpers/

utils/

exceptions/

cache/

auth/

oauth/

database/

logs/

tests/

docs/

scripts/
```

Explain every folder using comments.

---

# IMPORTANT LEARNING OBJECTIVE

This project should teach me Node.js and Express.js.

So create three types of implementations.

# TYPE 1

Pure Node.js implementation.

Minimum one page.

Example:

```text
/health

/about-company
```

Use:

```javascript
http.createServer()
```

Explain every line.

---

# TYPE 2

Express.js implementation.

Majority of project.

90% of endpoints.

---

# TYPE 3

Node.js + Express.js combination.

Examples:

```text
/dashboard

/dashboard/stats
```

Explain why and when we combine them.

---

# AUTHENTICATION REQUIREMENTS

Implement:

```text
Register

Login

Logout

Reset Password

Change Password

Refresh Token

Forgot Password
```

Endpoints:

```text
POST /api/auth/register

POST /api/auth/login

POST /api/auth/logout

POST /api/auth/forgot-password

POST /api/auth/reset-password

POST /api/auth/change-password

POST /api/auth/refresh-token
```

---

# JWT REQUIREMENTS

Implement:

```text
Access Token

Refresh Token
```

Explain:

```text
What

Why

When

How
```

Add comments.

Use:

```javascript
Bearer Token
```

Implement expiration.

---

# OAUTH2 REQUIREMENTS

Implement demo integration.

Examples:

```text
Google OAuth

GitHub OAuth
```

Explain with comments.

Mock implementation is acceptable.

---

## Additional Requirement - Conditional OAuth2 Authentication (IMPORTANT)

Implement **conditional authentication** using environment variables/configuration.

By default, the application should use **JWT authentication**.

OAuth2 authentication should be **optional** and enabled only when configured.

### Environment Variables

Add the following configuration:

```env
AUTH_PROVIDER=jwt

# Supported values:
# jwt
# oauth2

ENABLE_OAUTH2=false

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

### Authentication Behavior

#### Case 1: Default JWT Authentication

If:

```env
AUTH_PROVIDER=jwt
```

or

```env
ENABLE_OAUTH2=false
```

Enable only JWT authentication.

Available endpoints:

```text
POST /api/auth/register

POST /api/auth/login

POST /api/auth/logout

POST /api/auth/refresh-token

POST /api/auth/change-password

POST /api/auth/reset-password
```

Disable OAuth2 routes.

---

#### Case 2: OAuth2 Authentication Enabled

If:

```env
AUTH_PROVIDER=oauth2
```

or

```env
ENABLE_OAUTH2=true
```

Enable OAuth2 authentication.

Supported providers:

```text
Google

GitHub
```

Available endpoints:

```text
GET /api/auth/google

GET /api/auth/google/callback

GET /api/auth/github

GET /api/auth/github/callback

POST /api/auth/logout
```

In OAuth2 mode:

* Disable username/password login endpoints.
* After successful OAuth authentication, generate application JWT Access Token and Refresh Token for subsequent API authorization.
* Create the user automatically if the user does not already exist.

### Architecture Requirement (IMPORTANT)

Do NOT create separate applications.

Maintain a **single codebase**.

Authentication should switch entirely based on configuration without changing business logic.

Use a provider/factory approach.

Example structure:

```text
src/auth/providers/

jwt.provider.ts

oauth.provider.ts

auth.factory.ts
```

Add comments throughout the code explaining:

```text
Why this approach is used

When to use JWT

When to use OAuth2

Enterprise use cases

Interview tips

Benefits of configuration-driven authentication
```



# AUTHORIZATION REQUIREMENTS (IMPORTANT)

Implement:

Roles:

```text
SuperAdmin

Admin

HR

Manager

Employee

Guest
```

Permissions:

```text
Create

Read

Update

Delete

Approve

Assign Room

Manage Employee
```

Create middleware.

Example:

```javascript
authorize(["Admin"])

authorize(["Manager"])

authorize(["HR"])
```

Explain every line.

---

# COMPANY MODULE

Endpoints:

```text
GET /api/companies

GET /api/companies/:id

POST /api/companies

PUT /api/companies/:id

PATCH /api/companies/:id

DELETE /api/companies/:id
```

Fields:

```text
name

address

email

phone

description

website
```

---

# DEPARTMENT MODULE

Endpoints:

```text
GET /api/departments

GET /api/departments/:id

POST /api/departments

PUT /api/departments/:id

DELETE /api/departments/:id
```

Fields:

```text
name

description

companyId
```

---

# EMPLOYEE MODULE

Endpoints:

```text
GET /api/employees

GET /api/employees/:id

POST /api/employees

PUT /api/employees/:id

DELETE /api/employees/:id
```

Fields:

```text
employeeCode

firstName

lastName

email

departmentId

designation

managerId

salary
```

---

# ROOM MODULE

Endpoints:

```text
GET /api/rooms

GET /api/rooms/:id

POST /api/rooms

PUT /api/rooms/:id

DELETE /api/rooms/:id
```

Fields:

```text
roomName

capacity

floor

building

isAvailable
```

---

# AVAILABLE MEETING ROOM MODULE

Endpoints:

```text
GET /api/meeting-rooms/available

POST /api/meeting-rooms/book

DELETE /api/meeting-rooms/cancel
```

Implement validations.

---

# MONGODB LEARNING MODULE (VERY IMPORTANT)

Create dedicated endpoints for learning MongoDB.

Folder:

```text
/api/mongodb
```

Implement ALL operations.

---

# DATABASE COMMANDS

Examples:

```text
GET /api/mongodb/show-dbs

POST /api/mongodb/create-db

DELETE /api/mongodb/drop-db

GET /api/mongodb/show-collections
```

Explain in comments.

---

# CRUD OPERATIONS

Create examples for:

```javascript
insertOne

insertMany

find

findOne

updateOne

updateMany

replaceOne

deleteOne

deleteMany

findOneAndUpdate

findOneAndDelete

findOneAndReplace
```

Endpoints:

```text
/api/mongodb/*
```

---

# PROJECTION OPERATIONS

Examples:

```javascript
project

include

exclude
```

Endpoints included.

---

# QUERY OPERATORS

Cover ALL.

Examples:

```javascript
$eq

$ne

$gt

$gte

$lt

$lte

$in

$nin

$exists

$type

$regex
```

Endpoints included.

---

# LOGICAL OPERATORS

Cover:

```javascript
$and

$or

$nor

$not
```

Examples included.

---

# ARRAY OPERATORS

Cover:

```javascript
$all

$elemMatch

$size
```

Examples included.

---

# ELEMENT OPERATORS

Cover:

```javascript
$exists

$type
```

Examples included.

---

# SORTING OPERATIONS

Examples:

```javascript
sort()

ascending

descending
```

Endpoints included.

---

# PAGINATION OPERATIONS

Examples:

```javascript
skip()

limit()

page

pageSize
```

Explain every line.

---

# AGGREGATION PIPELINE (VERY IMPORTANT)

Cover ALL stages.

Examples:

```javascript
$match

$group

$project

$sort

$limit

$skip

$unwind

$lookup

$count

$facet

$bucket

$addFields
```

Create dedicated endpoints.

Explain with comments.

---

# REDIS REQUIREMENTS

Implement caching.

Cache:

```text
Companies

Departments

Employees

Rooms
```

Explain:

```text
What

Why

When

How
```

Examples:

```javascript
cache hit

cache miss

cache invalidation
```

---

# MIDDLEWARE REQUIREMENTS (IMPORTANT)

Create examples for:

```javascript
Authentication

Authorization

Logging

Exception Handling

Validation

Request Tracking

Performance Tracking

API Key Middleware

Rate Limiting

Redis Middleware

Caching Middleware
```

Explain with comments.

---

# LOGGING REQUIREMENTS (IMPORTANT)

Implement:

Morgan

Winston

Logs:

```text
Info

Warning

Error

Debug
```

Store logs in:

```text
logs/

app.log

error.log
```

---

# CORS REQUIREMENTS

Explain:

```javascript
origin

methods

credentials

headers
```

Examples included.

---

# EXCEPTION HANDLING REQUIREMENTS

Create:

```javascript
AppError

NotFoundError

ValidationError

UnauthorizedError

ForbiddenError

DatabaseError
```

Global exception handler.

Explain with comments.

---

# ENVIRONMENT REQUIREMENTS

Create:

`.env`

```text
NODE_ENV=

PORT=

MONGO_URI=

REDIS_HOST=

REDIS_PORT=

JWT_SECRET=

JWT_REFRESH_SECRET=

JWT_EXPIRES_IN=

JWT_REFRESH_EXPIRES_IN=

GOOGLE_CLIENT_ID=

GOOGLE_CLIENT_SECRET=

GITHUB_CLIENT_ID=

GITHUB_CLIENT_SECRET=

CORS_ORIGIN=
```

Explain each variable.

---

# TESTING REQUIREMENTS

Use:

```text
Jest

Supertest
```

Create tests for:

```text
Controllers

Services

Routes

Authentication

Middleware

MongoDB Operations

Redis

Authorization
```

---

# SWAGGER REQUIREMENTS

Implement:

```text
/api-docs
```

Document all endpoints.

---

# README REQUIREMENTS

Generate:

README.md

Include:

```text
Project Overview

Folder Structure

Architecture

How to Run

How Authentication Works

How Authorization Works

How MongoDB Works

How Redis Works

How Middleware Works

How Logging Works

Interview Notes
```

---

# IMPORTANT COMMENT REQUIREMENT

Throughout the project add comments like:

```javascript
// What is this?

// Why are we using this?

// When should we use this?

// When should we avoid this?

// Interview Tip

// Best Practice

// Performance Consideration

// Security Consideration
```

---

# FINAL DELIVERABLES

Generate:

1. Complete source code

2. Folder structure

3. All endpoints

4. MongoDB examples

5. Redis implementation

6. JWT implementation

7. OAuth implementation

8. Middleware

9. Logging

10. Tests

11. Swagger

12. README

13. Environment files

14. Learning notes

The final project should be detailed enough that a beginner can learn Node.js, Express.js and MongoDB from scratch and progress toward Senior Backend Developer level while using this as a long-term learning and interview reference project.

