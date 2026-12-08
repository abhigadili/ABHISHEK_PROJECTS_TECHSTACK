# Claude Code Prompt — Registration Page in Angular and React EMS Applications

Create a complete **User Registration Page** in both existing frontend projects and integrate it with the existing Express.js backend.

## Project Locations

**Angular:**
```text
~/Documents/Angular_Projects/EMS-Angular
```

**React:**
```text
~/Documents/React_Projects/EMS-React
```

**Express.js Backend:**
```text
~/Documents/NodeJS_Projects/EMS-ExpressJS
```

## Requirements

### 1. Registration Page

Implement a professional, responsive registration page in both Angular and React applications.

Include the following fields:

- First Name
- Last Name
- Username
- Email Address
- Mobile Number
- Password
- Confirm Password
- Date of Birth
- Gender
- Address
- Profile Picture (optional)
- Department (where applicable)
- Designation (where applicable)

Username and password must be mandatory because they are required for login.

### 2. Form Validation

Implement proper frontend validation in both applications:

- Required-field validation.
- Username uniqueness validation through the backend, if an endpoint exists.
- Valid email format.
- Valid mobile number.
- Password strength validation.
- Confirm Password must match Password.
- Appropriate minimum and maximum lengths.
- Display validation messages beside the relevant fields.
- Prevent submission when validation fails.

Use the existing form validation libraries and patterns already configured in each project.

### 3. Backend Integration

First inspect the existing Express.js backend:

```text
~/Documents/NodeJS_Projects/EMS-ExpressJS
```

Check whether user registration APIs and required database tables already exist.

- If a registration endpoint exists, reuse it.
- If the endpoint does not exist, implement the required registration endpoint in the existing backend.
- Do not create duplicate endpoints or database tables.
- Reuse existing authentication, user, and role-management architecture.
- Create or modify database tables only if required.
- Store passwords securely using the existing password-hashing approach (bcrypt or equivalent).
- Never store plain-text passwords.
- Never return password hashes in API responses.
- Assign an appropriate default role to newly registered users based on the existing backend authorization design.
- Validate all registration data on the backend.
- Handle duplicate usernames and email addresses.
- Return appropriate success and error responses.

Do not modify unrelated backend functionality.

### 4. Frontend API Integration

Integrate both Angular and React registration forms with the same Express.js registration endpoint.

- Submit registration details to the backend.
- Display successful registration messages.
- Display backend validation errors.
- Handle duplicate username/email errors.
- Handle API/network failures.
- Prevent duplicate submissions.
- Show loading indicators during submission.
- Navigate to the login page after successful registration.

### 5. Login Integration

Ensure newly registered users can log in using their registered username and password.

Verify that the existing login implementation works with the newly registered accounts.

Do not store or send the Confirm Password field to the backend unless the existing API contract explicitly requires it. Confirm Password is primarily for frontend validation.

### 6. Project-Specific Requirements

- Implement the registration page independently in both Angular and React projects.
- Follow each project's existing architecture, UI components, styling, routing, and API service conventions.
- Do not compare the Angular and React implementations.
- Do not create new frontend projects.
- Do not break existing login or other EMS features.
- Reuse existing components and services wherever appropriate.
- Do not introduce unnecessary dependencies.

### 7. Final Verification

Verify:

1. Registration page works in Angular.
2. Registration page works in React.
3. Both applications use the same backend registration API.
4. Backend validation works.
5. Passwords are securely hashed.
6. Duplicate usernames and emails are rejected.
7. Newly registered users can log in.
8. Existing login functionality remains unaffected.
9. Responsive UI works.
10. No existing EMS functionality is broken.

Finally, provide a summary of modified files, API endpoints created or reused, database changes (if any), and testing results.
