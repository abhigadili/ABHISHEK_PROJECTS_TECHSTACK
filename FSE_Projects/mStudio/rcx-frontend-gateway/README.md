# RCX Frontend Gateway

A Node.js Express gateway service that acts as a proxy between frontend applications and backend REST APIs. This service handles authentication, request routing, and provides a unified API interface for RCX (ReactorCX) frontend applications.

## Features

- **Authentication Gateway**: Supports both traditional JWT authentication and OKTA OAuth integration
- **API Proxy**: Routes requests to appropriate backend services (REST API and FX Metadata API)
- **File Upload Support**: Handles file uploads for templates, integrations, and connections
- **Security**: Implements CORS, Helmet security headers, and request validation
- **Caching**: User and role-based caching for improved performance
- **Logging**: Comprehensive logging with request tracking

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Access to backend REST API services
- OKTA configuration (if using OAuth authentication)

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd rcx-frontend-gateway
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables (see Configuration section)

4. Start the application:

```bash
npm start
```

The server will start on port 8080 by default.

## Configuration

The application uses `config/index.js` for configuration management. All settings can be overridden using environment variables.

### Core Configuration

| Variable          | Default                 | Description               |
| ----------------- | ----------------------- | ------------------------- |
| `REST_URL`        | `http://localhost:3000` | Backend REST API base URL |
| `FX_METADATA_URL` | `http://localhost:3003` | FX Metadata API base URL  |
| `VERSION`         | `/api/v1`               | API version prefix        |
| `PORT`            | `8080`                  | Server port               |
| `JWT_SECRET`      | `mysecret`              | JWT secret key            |
| `JWT_PL_SECRET`   | `myplsecret`            | JWT payload secret        |
| `JWT_SALT`        | `p3pper`                | JWT salt                  |

### OKTA OAuth Configuration

| Variable             | Default                                                     | Description                |
| -------------------- | ----------------------------------------------------------- | -------------------------- |
| `OKTA_ENABLED`       | `false`                                                     | Enable OKTA authentication |
| `OKTA_CLIENT_ID`     | `0oax7z15d54AKEl8I5d6`                                      | OKTA client ID             |
| `OKTA_CLIENT_SECRET` | `mRjePIcztEHfP2G_H3iZoDQhX4wU6fAgV3gB0bX0`                  | OKTA client secret         |
| `OKTA_AUTH_URL`      | `https://dev-57871111.okta.com/oauth2/default/v1/authorize` | OKTA authorization URL     |
| `OKTA_TOKEN_URL`     | `https://dev-57871111.okta.com/oauth2/default/v1/token`     | OKTA token URL             |
| `OKTA_LOGOUT_URL`    | `https://dev-57871111.okta.com/oauth2/default/v1/logout`    | OKTA logout URL            |
| `OKTA_REDIRECT_URI`  | `http://localhost:8080/callback`                            | OAuth redirect URI         |

### File Upload Configuration

| Variable                  | Default | Description                    |
| ------------------------- | ------- | ------------------------------ |
| `TEMPLATE_TEST_FILE_SIZE` | `100`   | Max template file size (KB)    |
| `INTEGRARTION_FILE_SIZE`  | `25600` | Max integration file size (KB) |
| `MAX_CONTROL_RATE`        | `4000`  | Max control rate (TPS)         |

### Example Environment Configuration

Create a `.env` file in the project root:

```env
# Core Configuration
REST_URL=http://your-backend-api.com
FX_METADATA_URL=http://your-fx-metadata-api.com
PORT=8080
JWT_SECRET=your-secure-jwt-secret

# OKTA Configuration
OKTA_ENABLED=true
OKTA_CLIENT_ID=your-okta-client-id
OKTA_CLIENT_SECRET=your-okta-client-secret
OKTA_AUTH_URL=https://your-domain.okta.com/oauth2/default/v1/authorize
OKTA_TOKEN_URL=https://your-domain.okta.com/oauth2/default/v1/token
OKTA_LOGOUT_URL=https://your-domain.okta.com/oauth2/default/v1/logout
OKTA_REDIRECT_URI=http://localhost:8080/callback
```

## API Endpoints

### Authentication Endpoints

#### Login

```http
POST /login
Content-Type: application/json

{
  "username": "user@example.com",
  "password": "password123",
  "locale": "en"
}
```

**Response:**

```json
{
  "token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "login": "user@example.com",
    "role": "admin"
  }
}
```

#### OKTA OAuth Login

```http
GET /int-login
```

Redirects to OKTA authentication page.

#### OKTA Callback

```http
GET /callback?code=authorization-code&state=test
```

Handles OKTA OAuth callback and returns user information.

#### Logout

```http
GET /api/logout
Authorization: Bearer <jwt-token>
```

**Response:**

```json
{
  "logoutRedirect": "https://your-domain.okta.com/oauth2/default/v1/logout",
  "postLogoutRedirect": "http://localhost:8080"
}
```

### User Management Endpoints

#### Get Users

```http
GET /api/users
Authorization: Bearer <jwt-token>
```

#### Create User

```http
POST /api/users
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "login": "newuser",
  "role": "user"
}
```

#### Update User

```http
PUT /api/users/{userId}
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "email": "updated@example.com",
  "role": "admin"
}
```

### Role and Permission Endpoints

#### Get Roles

```http
GET /api/acl/roles
Authorization: Bearer <jwt-token>
```

#### Get Role Permissions

```http
GET /api/acl/roles/{roleId}
Authorization: Bearer <jwt-token>
```

#### Assign Role

```http
POST /api/acl/assign
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "userId": "user-id",
  "roleId": "role-id"
}
```

### File Upload Endpoints

#### Upload Template

```http
POST /api/templates/import
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

file: <template-file>
templateId: "template-id"
overrideExistingTemplate: "true"
```

#### Upload Integration File

```http
POST /api/integrations/fileupload
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

file: <integration-file>
integrationId: "integration-id"
programId: "program-id"
```

#### Validate Template

```http
POST /api/templates/validate
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

file: <template-file>
```

### Connection Management Endpoints

#### Create SFTP Connection

```http
POST /api/sftpconnections
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

data: <connection-config-json>
keyFile: <private-key-file>
encryptionKey: <encryption-key-file>
```

#### Create S3 Connection

```http
POST /api/s3connections
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

data: <connection-config-json>
keyFile: <access-key-file>
encryptionKey: <encryption-key-file>
```

#### Test Connection

```http
POST /api/testconnections
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data

data: <connection-config-json>
```

### Utility Endpoints

#### Health Check

```http
GET /app/status
```

**Response:**

```json
{
  "status": "OK"
}
```

#### Server Information

```http
GET /serverinfo
```

**Response:**

```json
{
  "MAX_CONTROL_RATE": 4000,
  "INTEGRARTION_FILE_SIZE": 25600,
  "TEMPLATE_TEST_FILE_SIZE": 100
}
```

#### Password Reset

```http
POST /reset-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Send User ID

```http
POST /send-userid
Content-Type: application/json

{
  "email": "user@example.com"
}
```

## Error Handling

The API returns standard HTTP status codes and JSON error responses:

```json
{
  "error": "Error message",
  "message": "Detailed error description"
}
```

Common error codes:

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Development

### Running in Development Mode

```bash
npm start
```

This uses nodemon for automatic server restarts on file changes.

### Project Structure

```
rcx-frontend-gateway/
├── app.js                 # Main application entry point
├── config/
│   └── index.js          # Configuration management
├── controllers/
│   ├── api.js            # Main API proxy controller
│   ├── auth-mw.js        # Authentication middleware
│   ├── login.js          # Login controller
│   ├── password.js       # Password management
│   ├── serverinfo.js     # Server information
│   └── userid.js         # User ID management
├── custom-logger.js      # Logging utility
├── utils.js              # Utility functions
└── package.json          # Dependencies and scripts
```

## Security Considerations

- All API endpoints (except health check and login) require authentication
- JWT tokens are validated on each request
- CORS is enabled for cross-origin requests
- Helmet security headers are implemented
- File uploads have size limits and validation
- Request rate limiting is configurable

## License

This project is private and proprietary.
