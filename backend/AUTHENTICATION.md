# Authentication System

This document describes the authentication system implemented for the Momentum habit tracker.

## Features

- User registration with password hashing using bcrypt
- User login with password verification
- JWT token generation and verification
- Secure password storage with salt rounds
- Session management with token expiration

## API Endpoints

### Register User

**Mutation:** `register`

**Parameters:**
- `email` (string): User's email address
- `name` (string): User's display name
- `password` (string): User's password (will be hashed)
- `timezone` (string): User's timezone
- `avatar` (string, optional): User's avatar URL

**Returns:**
```json
{
  "userId": "user_id",
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "timezone": "UTC",
    "avatar": "avatar_url"
  }
}
```

### Login User

**Mutation:** `login`

**Parameters:**
- `email` (string): User's email address
- `password` (string): User's password

**Returns:**
```json
{
  "userId": "user_id",
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "timezone": "UTC",
    "avatar": "avatar_url"
  }
}
```

### Verify Token

**Query:** `verifyToken`

**Parameters:**
- `token` (string): JWT token to verify

**Returns:**
```json
{
  "userId": "user_id",
  "email": "user@example.com",
  "name": "User Name",
  "timezone": "UTC",
  "avatar": "avatar_url"
}
```

Or `null` if token is invalid.

## Security Features

- **Password Hashing**: Passwords are hashed using bcrypt with 12 salt rounds
- **JWT Tokens**: Secure token generation with 7-day expiration
- **Input Validation**: All inputs are validated using Convex value schemas
- **Error Handling**: Proper error messages for authentication failures

## Environment Variables

Set the following environment variable for production:

```bash
JWT_SECRET=your-secure-secret-key-here
```

If not set, a default secret will be used (not recommended for production).

## Usage Example

```typescript
// Register a new user
const registerResult = await convex.mutation(api.auth.register, {
  email: "user@example.com",
  name: "John Doe",
  password: "securePassword123",
  timezone: "UTC"
});

// Login existing user
const loginResult = await convex.mutation(api.auth.login, {
  email: "user@example.com",
  password: "securePassword123"
});

// Verify token
const user = await convex.query(api.auth.verifyToken, {
  token: loginResult.token
});
```

## Database Schema Changes

The `users` table now includes:
- `passwordHash` (string): Hashed password using bcrypt
- All existing fields remain unchanged

## Backward Compatibility

The original `createUser` mutation is still available for backward compatibility, but it creates users with empty password hashes. New applications should use the `register` mutation instead.