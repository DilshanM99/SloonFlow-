# API Contracts

## Base URL
- Development: `http://localhost:3001/api`
- Production: `https://api.saloonflow.com/api`

## Common Headers
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

## Standard Response Format
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 25,
    "total": 100
  }
}
```

## Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "SLOT_UNAVAILABLE",
    "message": "The selected time slot is no longer available.",
    "details": { ... }
  }
}
```

## Error Codes
| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Request body/params failed Zod validation |
| `UNAUTHORIZED` | 401 | Missing or invalid JWT |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Duplicate resource or booking conflict |
| `SLOT_UNAVAILABLE` | 409 | Requested booking slot is taken |
| `HOLD_EXPIRED` | 410 | Temporary hold has expired |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Auth Module

### POST /auth/register
Create a new company and owner account.

**Request:**
```json
{
  "companyName": "Acme Salon",
  "companySlug": "acme",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@acmesalon.com",
  "password": "SecurePass123!",
  "timezone": "Asia/Colombo"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "john@acmesalon.com",
      "firstName": "John",
      "lastName": "Doe",
      "isOwner": true
    },
    "company": {
      "id": 1,
      "name": "Acme Salon",
      "slug": "acme"
    },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST /auth/login
**Request:**
```json
{
  "email": "john@acmesalon.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "email": "...", "firstName": "...", "lastName": "...", "companyId": 1 },
    "company": { "id": 1, "name": "...", "slug": "...", "primaryColor": "#6C5CE7" },
    "permissions": ["bookings:create", "bookings:read-all", "..."],
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST /auth/refresh
**Request:**
```json
{
  "refreshToken": "eyJ..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

---

## Company Module

### GET /companies/me
Get current company details.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Acme Salon",
    "slug": "acme",
    "logo": "https://...",
    "primaryColor": "#6C5CE7",
    "timezone": "Asia/Colombo",
    "createdAt": "2026-07-13T00:00:00Z"
  }
}
```

### PATCH /companies/me
**Request:**
```json
{
  "name": "Acme Premium Salon",
  "primaryColor": "#E74C3C",
  "logo": "https://..."
}
```

---

## Branch Module

### GET /branches
**Query:** `?page=1&limit=25&search=downtown`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Downtown Branch",
      "address": "123 Main St",
      "city": "Colombo",
      "phone": "+94771234567",
      "timezone": "Asia/Colombo",
      "isActive": true
    }
  ],
  "meta": { "page": 1, "limit": 25, "total": 2 }
}
```

### POST /branches
**Request:**
```json
{
  "name": "Uptown Branch",
  "address": "456 High St",
  "city": "Kandy",
  "phone": "+94779876543",
  "timezone": "Asia/Colombo"
}
```

---

## User (Employee) Module

### GET /users
**Query:** `?branchId=1&page=1&limit=25&search=john&isActive=true`

### POST /users
**Request:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@acmesalon.com",
  "password": "TempPass123!",
  "phone": "+94771112222",
  "branchId": 1,
  "roleIds": [2, 3]
}
```

### PATCH /users/:id
**Request:**
```json
{
  "firstName": "Jane",
  "branchId": 2,
  "isActive": false,
  "roleIds": [2]
}
```

---

## Role Module

### GET /roles
**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Owner",
      "permissions": ["*"],
      "isSystem": true,
      "userCount": 1
    },
    {
      "id": 2,
      "name": "Senior Barber",
      "permissions": ["bookings:read-own", "bookings:create", "shifts:read"],
      "isSystem": false,
      "userCount": 3
    }
  ]
}
```

### POST /roles
**Request:**
```json
{
  "name": "Junior Stylist",
  "permissions": ["bookings:read-own", "shifts:read"]
}
```

---

## Service Module

### GET /categories
List all categories for current company.

### POST /categories
**Request:**
```json
{
  "name": "Haircuts",
  "description": "All hair cutting services",
  "sortOrder": 0
}
```

### PATCH /categories/:id
**Request:**
```json
{
  "name": "Hair & Styling",
  "description": "Updated description"
}
```

### DELETE /categories/:id
Deletes category. Blocked if category contains active services.

---

### GET /services
**Query:** `?categoryId=1&isActive=true`

### GET /services/:id
Includes `category` relation and array of `stylistServices` overrides.

### POST /services
**Request:**
```json
{
  "name": "Men's Haircut",
  "description": "Classic men's haircut with styling",
  "basePrice": 2500,
  "promotionalPrice": 2000,
  "baseDuration": 30,
  "bufferTime": 5,
  "categoryId": 1,
  "isActive": true,
  "sortOrder": 0
}
```

### PATCH /services/:id
Partial update for service details or active status toggle.

### DELETE /services/:id
Soft-deletes service (`isActive = false`) to preserve appointment history.

---

### GET /services/:id/stylist-overrides
List all stylist price/duration overrides for a service.

### POST /services/:id/stylist-overrides
**Request:**
```json
{
  "stylistId": 3,
  "price": 4000,
  "duration": 20
}
```

### DELETE /services/:id/stylist-overrides/:stylistId
Removes custom price/duration override for specified stylist.

---

## Shift Module

### GET /shifts
**Query:** `?userId=3&branchId=1`

### POST /shifts
**Request:**
```json
{
  "userId": 3,
  "branchId": 1,
  "dayOfWeek": 1,
  "startTime": "09:00",
  "endTime": "17:00"
}
```

### POST /blockouts
**Request:**
```json
{
  "userId": 3,
  "startDate": "2026-07-20T00:00:00Z",
  "endDate": "2026-07-25T23:59:59Z",
  "reason": "Vacation",
  "allDay": true
}
```

---

## Booking Module

### GET /bookings
**Query:** `?branchId=1&date=2026-07-15&stylistId=3&status=confirmed`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "customerName": "Alice Johnson",
      "customerPhone": "+94771234567",
      "date": "2026-07-15",
      "startTime": "2026-07-15T09:00:00Z",
      "endTime": "2026-07-15T09:35:00Z",
      "status": "confirmed",
      "isRequested": true,
      "isWalkIn": false,
      "stylist": { "id": 3, "firstName": "Jane", "lastName": "Smith" },
      "services": [
        { "id": 1, "name": "Men's Haircut", "price": 2500, "duration": 30, "sortOrder": 0 }
      ],
      "branch": { "id": 1, "name": "Downtown" }
    }
  ]
}
```

### POST /bookings
**Request:**
```json
{
  "branchId": 1,
  "stylistId": 3,
  "customerName": "Alice Johnson",
  "customerPhone": "+94771234567",
  "customerEmail": "alice@email.com",
  "date": "2026-07-15",
  "startTime": "2026-07-15T09:00:00Z",
  "serviceIds": [1],
  "isRequested": true,
  "isWalkIn": false,
  "notes": "Prefers short on sides"
}
```

### PATCH /bookings/:id
**Request:**
```json
{
  "status": "completed"
}
```

---

## Notification Module

### GET /notifications
**Query:** `?isRead=false&limit=20`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "booking_confirmed",
      "channel": "in_app",
      "title": "New Booking",
      "body": "Alice Johnson booked Men's Haircut at 9:00 AM",
      "data": { "bookingId": 1 },
      "isRead": false,
      "createdAt": "2026-07-15T08:30:00Z"
    }
  ],
  "meta": { "unreadCount": 5 }
}
```

### PATCH /notifications/:id/read
### PATCH /notifications/read-all

---

## Public Endpoints

### GET /public/:slug/info
**Response (200):**
```json
{
  "success": true,
  "data": {
    "name": "Acme Salon",
    "logo": "https://...",
    "primaryColor": "#6C5CE7",
    "branches": [
      { "id": 1, "name": "Downtown", "address": "123 Main St", "timezone": "Asia/Colombo" }
    ]
  }
}
```

### GET /public/:slug/services
**Query:** `?branchId=1`

### GET /public/:slug/stylists
**Query:** `?branchId=1&serviceId=1`

### GET /public/:slug/availability
**Query:** `?branchId=1&serviceId=1&stylistId=3&date=2026-07-15`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "date": "2026-07-15",
    "slots": [
      { "startTime": "09:00", "endTime": "09:30", "score": 95 },
      { "startTime": "09:15", "endTime": "09:45", "score": 80 },
      { "startTime": "11:00", "endTime": "11:30", "score": 60 }
    ]
  }
}
```

### POST /public/:slug/book
Same as `POST /bookings` but unauthenticated (public-facing).

### POST /public/:slug/hold
**Request:**
```json
{
  "branchId": 1,
  "stylistId": 3,
  "startTime": "2026-07-15T09:00:00Z",
  "duration": 30
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "holdId": "hold_abc123",
    "expiresAt": "2026-07-15T08:35:00Z"
  }
}
```
