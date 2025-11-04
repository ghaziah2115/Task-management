# Task Invitation System - Complete Guide

## 🎯 Overview

The Task Assignment application now has a complete **invitation system** where users can invite others to join tasks, and invited users can **accept** or **reject** the invitation.

---

## 🗄️ Database Schema

### TaskInvitation Model

```prisma
model TaskInvitation {
  id         String           @id @default(uuid())
  status     InvitationStatus @default(PENDING)
  createdAt  DateTime         @default(now())
  updatedAt  DateTime         @updatedAt

  // Relations
  senderId   String
  sender     User             @relation("InvitationSender")
  
  receiverId String
  receiver   User             @relation("InvitationReceiver")
  
  taskId     String
  task       Task             @relation()

  @@unique([receiverId, taskId])  // One invitation per user per task
  @@map("task_invitations")
}

enum InvitationStatus {
  PENDING   // Waiting for response
  ACCEPTED  // User accepted and joined the task
  REJECTED  // User declined the invitation
}
```

**Constraints:**
- A user can only receive **one invitation per task** (unique constraint)
- Once accepted, the user is added to the task's `assignedUsers`
- Status transitions: PENDING → ACCEPTED or PENDING → REJECTED

---

## 🔌 API Endpoints

### **1. Send Invitation**
**POST** `/invitations`

Send a task invitation to a user.

**Authorization:** Task creator or Admin

**Request Body:**
```json
{
  "taskId": "task-uuid",
  "receiverId": "user-uuid"
}
```

**Response:**
```json
{
  "id": "invitation-uuid",
  "status": "PENDING",
  "createdAt": "2025-11-03T...",
  "updatedAt": "2025-11-03T...",
  "sender": {
    "id": "sender-uuid",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "receiver": {
    "id": "receiver-uuid",
    "name": "Jane Smith",
    "email": "jane@example.com"
  },
  "task": {
    "id": "task-uuid",
    "title": "Build Authentication System",
    "description": "..."
  }
}
```

**Real-time:** Receiver gets instant notification via WebSocket! 🔔

---

### **2. Get My Invitations (Pending)**
**GET** `/invitations/my-invitations`

Get all pending invitations for the current user.

**Response:**
```json
[
  {
    "id": "invitation-uuid",
    "status": "PENDING",
    "createdAt": "2025-11-03T...",
    "sender": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "task": {
      "id": "task-uuid",
      "title": "Build Authentication System",
      "description": "Implement JWT auth",
      "status": "IN_PROGRESS"
    }
  }
]
```

---

### **3. Accept Invitation**
**PATCH** `/invitations/:id/accept`

Accept a task invitation.

**Response:**
```json
{
  "id": "invitation-uuid",
  "status": "ACCEPTED",
  "updatedAt": "2025-11-03T...",
  "sender": {...},
  "receiver": {...},
  "task": {...}
}
```

**What Happens:**
1. ✅ Invitation status → ACCEPTED
2. ✅ User added to task's `assignedUsers`
3. ✅ Task creator receives notification (real-time)
4. ✅ User can now view and work on the task

---

### **4. Reject Invitation**
**PATCH** `/invitations/:id/reject`

Decline a task invitation.

**Response:**
```json
{
  "id": "invitation-uuid",
  "status": "REJECTED",
  "updatedAt": "2025-11-03T...",
  ...
}
```

**What Happens:**
1. ✅ Invitation status → REJECTED
2. ✅ Task creator receives notification (real-time)
3. ✅ User is NOT added to the task

---

### **5. Get Sent Invitations**
**GET** `/invitations/sent`

Get all invitations I sent to others.

**Response:**
```json
[
  {
    "id": "invitation-uuid",
    "status": "PENDING",
    "createdAt": "2025-11-03T...",
    "receiver": {
      "id": "uuid",
      "name": "Jane Smith",
      "email": "jane@example.com"
    },
    "task": {
      "id": "task-uuid",
      "title": "Build Authentication System"
    }
  }
]
```

---

### **6. Get Task Invitations**
**GET** `/invitations/task/:taskId`

Get all invitations for a specific task (creator/admin only).

**Response:**
```json
[
  {
    "id": "invitation-uuid",
    "status": "PENDING",
    "sender": {...},
    "receiver": {...}
  }
]
```

---

### **7. Cancel Invitation**
**DELETE** `/invitations/:id`

Cancel a pending invitation (sender/creator/admin only).

**Response:**
```json
{
  "message": "Invitation cancelled successfully"
}
```

---

## 🔔 Notifications

### Invitation Sent
**When:** User sends an invitation  
**Recipient:** Invited user  
**Message:** `"John Doe invited you to join task: Build Authentication System"`  
**Delivery:** Real-time via WebSocket + stored in database

### Invitation Accepted
**When:** User accepts invitation  
**Recipient:** Task creator  
**Message:** `"Jane Smith accepted your invitation to join task: Build Authentication System"`  
**Delivery:** Real-time via WebSocket + stored in database

### Invitation Rejected
**When:** User rejects invitation  
**Recipient:** Task creator  
**Message:** `"Jane Smith declined your invitation to join task: Build Authentication System"`  
**Delivery:** Real-time via WebSocket + stored in database

---

## 🛡️ Access Control

### Send Invitation
- ✅ Task creator can invite anyone
- ✅ Admin can invite anyone to any task
- ❌ Regular users cannot invite to tasks they don't own

### Accept/Reject Invitation
- ✅ Only the invited user (receiver) can accept/reject
- ❌ Others cannot accept on behalf of someone else

### Cancel Invitation
- ✅ Sender can cancel
- ✅ Task creator can cancel
- ✅ Admin can cancel
- ❌ Receiver cannot cancel (they should reject instead)

### View Invitations
- ✅ Users see their own pending invitations
- ✅ Users see invitations they sent
- ✅ Task creator/admin can see all task invitations

---

## 🔄 Invitation Flow

### Complete User Journey

```
1. John creates a task "Build Authentication"
   └─> Task is created with John as creator

2. John searches for Jane in the user search
   └─> Finds Jane's profile

3. John clicks "Invite to Task"
   └─> POST /invitations { taskId, receiverId: Jane }
   └─> Invitation created with status: PENDING
   └─> Jane receives real-time notification 🔔

4. Jane opens notifications
   └─> Sees: "John invited you to join task: Build Authentication"
   └─> Clicks to view invitation

5. Jane has two options:

   Option A - ACCEPT:
   ├─> PATCH /invitations/:id/accept
   ├─> Jane is added to task's assignedUsers
   ├─> John receives notification: "Jane accepted..."
   └─> Jane can now see and work on the task

   Option B - REJECT:
   ├─> PATCH /invitations/:id/reject
   ├─> Jane is NOT added to the task
   └─> John receives notification: "Jane declined..."
```

---

## ⚠️ Business Rules

### Validation Rules

1. **Cannot invite if:**
   - User is already assigned to the task
   - User has a pending invitation for the task
   - Task doesn't exist
   - Receiver doesn't exist

2. **Cannot accept/reject if:**
   - Invitation is already accepted or rejected
   - User is not the receiver
   - Invitation doesn't exist

3. **Cannot cancel if:**
   - Invitation is already accepted or rejected
   - User is not sender, creator, or admin

### Database Constraints

- **Unique Constraint:** `[receiverId, taskId]`
  - One invitation per user per task
  - Prevents duplicate invitations

---

## 🧪 Testing Examples

### Example 1: Send Invitation
```bash
POST http://localhost:3001/invitations
Authorization: Bearer <token>

{
  "taskId": "550e8400-e29b-41d4-a716-446655440000",
  "receiverId": "660e8400-e29b-41d4-a716-446655440000"
}

# Result: Invitation sent, receiver gets notification
```

### Example 2: Get My Invitations
```bash
GET http://localhost:3001/invitations/my-invitations
Authorization: Bearer <jane-token>

# Result: List of pending invitations for Jane
```

### Example 3: Accept Invitation
```bash
PATCH http://localhost:3001/invitations/:id/accept
Authorization: Bearer <jane-token>

# Result:
# - Invitation status: ACCEPTED
# - Jane added to task
# - John gets notification
```

### Example 4: Reject Invitation
```bash
PATCH http://localhost:3001/invitations/:id/reject
Authorization: Bearer <jane-token>

# Result:
# - Invitation status: REJECTED
# - Jane NOT added to task
# - John gets notification
```

---

## 🆚 Invitation vs Direct Assignment

### Two Ways to Add Users to Tasks:

#### 1. **Invitation System** (Requires Acceptance)
- **Endpoint:** `POST /invitations`
- **Process:** Send → Pending → Accept/Reject
- **Use Case:** Formal collaboration request
- **User Control:** Receiver decides to accept or reject

#### 2. **Direct Assignment** (Immediate)
- **Endpoint:** `POST /tasks/:id/assign`
- **Process:** Immediate assignment
- **Use Case:** Admin assigning tasks to team
- **User Control:** No acceptance needed

---

## 📊 Invitation States

```
PENDING
  ↓
  ├─→ ACCEPTED (User joins task)
  └─→ REJECTED (User declines)
```

**State Transitions:**
- PENDING → ACCEPTED ✅
- PENDING → REJECTED ✅
- ACCEPTED → (final state) 🔒
- REJECTED → (final state) 🔒

---

## 🎨 Frontend UI Suggestions

### Notifications Panel
```
🔔 Notifications
├─ John invited you to join "Build Auth"
│  [Accept] [Reject]
├─ Jane accepted your invitation
└─ Mike declined your invitation
```

### My Invitations Page
```
Pending Invitations (3)
┌────────────────────────────────────────┐
│ Build Authentication System            │
│ From: John Doe (john@example.com)      │
│ Status: PENDING                         │
│ [Accept] [Reject]                       │
└────────────────────────────────────────┘
```

### Task Detail Page
```
Build Authentication System
Created by: John Doe

Assigned Users:
- John Doe (Creator)
- Jane Smith (Member)

Pending Invitations:
- Mike Johnson (Pending) [Cancel]
- Sarah Lee (Pending) [Cancel]
```

---

## 🚀 Implementation Complete

### Files Created:
1. ✅ `invitations.service.ts` - Business logic
2. ✅ `invitations.controller.ts` - REST endpoints
3. ✅ `dto/invite-user-to-task.dto.ts` - Data validation
4. ✅ Updated Prisma schema with `TaskInvitation` model

### Features Implemented:
- ✅ Send invitation
- ✅ Accept invitation
- ✅ Reject invitation
- ✅ View my invitations
- ✅ View sent invitations
- ✅ View task invitations
- ✅ Cancel invitation
- ✅ Real-time notifications on all actions
- ✅ Access control and validation
- ✅ Duplicate prevention

---

## 🎯 Total Backend Stats

**Files:** 41 TypeScript files  
**API Endpoints:** 37 endpoints  
**WebSocket Events:** 3 events  
**Database Models:** 5 models  

---

## 📚 Next: Frontend Implementation

The backend is complete! Now ready to build:
1. Dashboard with invitation notifications
2. Invitation management UI
3. Accept/Reject buttons
4. Real-time notification toasts

The invitation system is **production-ready**! 🎉

