# REST API with JSON Schema Validation and Google OAuth

A RESTful API that handles structured JSON data with comprehensive CRUD operations, JSON schema validation, and Google OAuth authentication using the official Google Auth Library.

## Features

### Core Functionality
- ✅ REST API handling structured JSON data
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ PATCH/Merge operations with deep merging
- ✅ JSON Schema validation for all operations
- ✅ Key-value storage using Redis
- ✅ ETag support for conditional reads and writes
- ✅ Conditional operations (If-Match, If-None-Match)

### Security & Authentication
- ✅ Google OAuth integration using official Google Auth Library
- ✅ ID Token validation with RS256 algorithm
- ✅ Bearer token authentication
- ✅ Secure token verification

### Advanced Features
- ✅ Conditional read (304 Not Modified)
- ✅ Conditional write (412 Precondition Failed)
- ✅ Deep merge for PATCH operations
- ✅ Comprehensive error handling
- ✅ Health check endpoint

## Prerequisites

- Node.js (v14 or higher)
- Redis server
- Google Cloud Console account

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Start Redis server:
```bash
redis-server
```

4. Set up environment variables:
```bash
export GOOGLE_CLIENT_ID="your-google-client-id"
```

5. Start the server:
```bash
npm start
```

## Google OAuth Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API

### 2. Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Select "Web application"
4. Add authorized redirect URIs:
   - For Postman Desktop: `https://oauth.pstmn.io/v1/callback`
   - For Postman Web: `https://go.postman.co/oauth/callback`

### 3. Configure Postman

1. In Postman, go to Authorization tab
2. Select "OAuth 2.0" as Type
3. Configure:
   - **Grant Type**: Authorization Code
   - **Callback URL**: `https://oauth.pstmn.io/v1/callback` (desktop) or `https://go.postman.co/oauth/callback` (web)
   - **Auth URL**: `https://accounts.google.com/o/oauth2/v2/auth`
   - **Access Token URL**: `https://oauth2.googleapis.com/token`
   - **Client ID**: Your Google Client ID
   - **Client Secret**: Your Google Client Secret
   - **Scope**: `openid email profile`

4. Click "Get New Access Token"
5. **Important**: Select "ID Token" as token type (not Access Token)

### 4. Environment Setup

Set your Google Client ID as an environment variable:
```bash
export GOOGLE_CLIENT_ID="your-actual-google-client-id"
```

## API Endpoints

### Authentication
All endpoints require a valid Google OAuth ID token in the Authorization header:
```
Authorization: Bearer <your-id-token>
```

**Important**: Use the ID Token from Google, not the Access Token.

### Endpoints

#### POST /api/v1/plans
Create a new plan
- **Body**: JSON conforming to schema.json
- **Response**: 201 Created with Location header and ETag

#### GET /api/v1/plans/:planId
Retrieve a plan
- **Headers**: Optional `If-None-Match` for conditional read
- **Response**: 200 OK with ETag, or 304 Not Modified

#### PATCH /api/v1/plans/:planId
Update a plan with merge operation
- **Headers**: `If-Match` for conditional write
- **Body**: Partial JSON to merge
- **Response**: 200 OK with new ETag

#### DELETE /api/v1/plans/:planId
Delete a plan
- **Headers**: Optional `If-Match` for conditional delete
- **Response**: 204 No Content

#### GET /health
Health check (no authentication required)
- **Response**: 200 OK

## Example Usage

### 1. Create a Plan
```bash
curl -X POST http://localhost:3000/api/v1/plans \
  -H "Authorization: Bearer <your-id-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "planCostShares": {
      "deductible": 2000,
      "_org": "example.com",
      "copay": 23,
      "objectId": "1234vxc2324sdf-501",
      "objectType": "membercostshare"
    },
    "linkedPlanServices": [],
    "_org": "example.com",
    "objectId": "12xvxc345ssdsds-508",
    "objectType": "plan",
    "planType": "inNetwork",
    "creationDate": "12-12-2023"
  }'
```

### 2. Get Plan with Conditional Read
```bash
curl -X GET http://localhost:3000/api/v1/plans/12xvxc345ssdsds-508 \
  -H "Authorization: Bearer <your-id-token>" \
  -H "If-None-Match: <etag>"
```

### 3. PATCH Plan with Conditional Write
```bash
curl -X PATCH http://localhost:3000/api/v1/plans/12xvxc345ssdsds-508 \
  -H "Authorization: Bearer <your-id-token>" \
  -H "If-Match: <etag>" \
  -H "Content-Type: application/json" \
  -d '{
    "objectId": "12xvxc345ssdsds-508A"
  }'
```

### 4. Delete Plan
```bash
curl -X DELETE http://localhost:3000/api/v1/plans/12xvxc345ssdsds-508 \
  -H "Authorization: Bearer <your-id-token>" \
  -H "If-Match: <etag>"
```

## Error Responses

### 401 Unauthorized
```json
{
  "error": "Access token required",
  "details": "Authorization header with Bearer token is required"
}
```

### 403 Forbidden
```json
{
  "error": "Invalid token",
  "details": "Token verification failed: [specific error message]"
}
```

### 412 Precondition Failed
```json
{
  "error": "Precondition Failed",
  "details": "ETag mismatch - resource has been modified"
}
```

### 400 Bad Request
```json
{
  "error": "Invalid payload",
  "details": [/* validation errors */]
}
```

## Schema Validation

The API validates all data against the JSON schema defined in `schema.json`. The schema ensures:
- Required fields are present
- Data types are correct
- Enums are respected
- Date formats are valid

## Conditional Operations

### Conditional Read (If-None-Match)
- Returns 304 Not Modified if ETag matches
- Saves bandwidth by not returning unchanged data

### Conditional Write (If-Match)
- Returns 412 Precondition Failed if ETag doesn't match
- Prevents overwriting changes made by other clients

## Development

```bash
# Run in development mode with auto-restart
npm run dev

# Run tests (if available)
npm test
```

## Security Notes

- Uses official Google Auth Library for secure token verification
- ID Tokens are validated using Google's public keys
- RS256 algorithm ensures secure token verification
- All API endpoints require valid authentication
- ETags prevent race conditions and data conflicts

## Troubleshooting

### Common Issues

1. **"Token verification failed"**: Make sure you're using the ID Token, not the Access Token
2. **"Invalid audience"**: Verify your GOOGLE_CLIENT_ID matches the one in Google Cloud Console
3. **"Token expired"**: Get a fresh ID Token from Postman
4. **"Invalid issuer"**: This is handled automatically by the Google Auth Library

### Testing Without Google OAuth

For development/testing, you can temporarily disable authentication by commenting out the `authenticateToken` middleware in `server.js`. 