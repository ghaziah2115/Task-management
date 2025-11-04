# 🔔 Notification System - How It Works

## ⚠️ Important: Notifications are AUTO-CREATED

Notifications are **not manually created**. They are **automatically generated** when certain actions happen:

---

## 🔄 When Notifications Are Created

### 1️⃣ **When You Assign Users to a Task**
```
Action: Create task with assignedUserIds
Result: Assigned users receive notification
```

### 2️⃣ **When You Send an Invitation**
```
Action: Send task invitation to a user
Result: Invited user receives notification
```

### 3️⃣ **When Invitation is Accepted**
```
Action: User accepts your invitation
Result: You receive notification
```

### 4️⃣ **When Invitation is Rejected**
```
Action: User rejects your invitation
Result: You receive notification
```

### 5️⃣ **When SubTask is Assigned**
```
Action: Create subtask with assignedUserId
Result: Assigned user receives notification
```

---

## 🧪 How to Test Notifications (Step by Step)

### **Method 1: Two Browser Test (Best Way)**

#### **Browser 1 (User A):**
1. Open http://localhost:3000
2. Click "Sign Up"
3. Create account:
   - Name: Alice
   - Email: alice@test.com
   - Password: Test123!
4. You're now on dashboard

#### **Browser 2 (Incognito - User B):**
5. Open http://localhost:3000 in incognito/private mode
6. Click "Sign Up"
7. Create account:
   - Name: Bob
   - Email: bob@test.com
   - Password: Test123!
8. You're now on dashboard

#### **Back to Browser 1 (Alice):**
9. Click "+ Create Task"
10. Fill in:
    - Title: "Test Task"
    - Description: "Testing notifications"
11. Create the task (DO NOT assign anyone yet)

12. Now click "📨 Invite User"
13. In the modal:
    - Select your task "Test Task"
    - In search box, type "Bob"
    - Click on Bob's name to select him
    - Click "Send Invitation"

#### **Switch to Browser 2 (Bob):**
14. **INSTANTLY** you should see:
    - ✅ Toast popup: "Alice invited you..."
    - ✅ Yellow invitation box appears
    - ✅ Notification bell gets a badge (1)

15. Click "Accept" button

#### **Back to Browser 1 (Alice):**
16. **INSTANTLY** you should see:
    - ✅ Toast popup: "Bob accepted your invitation"
    - ✅ Notification bell gets a badge

---

## 🎯 Testing in Browser Console

If you want to test via console, follow these steps:

### **Step 1: Create Two Users**

**Open http://localhost:3000 in Browser 1:**
```javascript
// Signup User 1
fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user1@test.com',
    password: 'Test123!',
    name: 'User One'
  })
})
.then(r => r.json())
.then(data => {
  console.log('User 1 created:', data);
  localStorage.setItem('user1_token', data.access_token);
  localStorage.setItem('user1_id', data.user.id);
});
```

**Open http://localhost:3000 in Browser 2 (Incognito):**
```javascript
// Signup User 2
fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user2@test.com',
    password: 'Test123!',
    name: 'User Two'
  })
})
.then(r => r.json())
.then(data => {
  console.log('User 2 created:', data);
  localStorage.setItem('user2_token', data.access_token);
  localStorage.setItem('user2_id', data.user.id);
});
```

### **Step 2: User 1 Creates Task**

**In Browser 1:**
```javascript
// Create a task
fetch('/api/tasks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('user1_token')
  },
  body: JSON.stringify({
    title: 'Collaborative Task',
    description: 'Testing notifications',
    status: 'PENDING'
  })
})
.then(r => r.json())
.then(data => {
  console.log('Task created:', data);
  localStorage.setItem('task_id', data.id);
});
```

### **Step 3: User 1 Invites User 2**

**In Browser 1:**
```javascript
// Send invitation
fetch('/api/invitations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('user1_token')
  },
  body: JSON.stringify({
    taskId: localStorage.getItem('task_id'),
    receiverId: localStorage.getItem('user2_id') // You'll need User 2's ID
  })
})
.then(r => r.json())
.then(data => console.log('Invitation sent:', data));
```

### **Step 4: User 2 Checks Notifications**

**In Browser 2:**
```javascript
// Check unread notifications
fetch('/api/notifications/unread', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('user2_token')
  }
})
.then(r => r.json())
.then(data => {
  console.log('🔔 Notifications:', data);
  // You should see the invitation notification!
});
```

---

## ⚠️ Common Issues

### **Issue 1: "No notifications appearing"**

**Reason:** Notifications only appear when:
- You assign users to tasks
- You send invitations
- Someone accepts/rejects your invitation
- Subtasks are assigned

**Solution:** You need **2 users** to test! One to send, one to receive.

### **Issue 2: "WebSocket not working"**

**Check:**
1. Is backend running? `curl http://localhost:3001`
2. Is frontend connected? Check browser console for Socket.IO logs
3. Did you register the user? WebSocket needs `socket.emit('register', userId)`

### **Issue 3: "Toast notifications not showing"**

**Frontend must:**
1. Connect to WebSocket
2. Register user ID
3. Listen for 'notification' events

**Check the dashboard code** - WebSocket is connected in `useEffect`

---

## 🔍 Debug Notifications

### **Check Backend (API Calls)**

```bash
# 1. Check if notifications exist in database
curl http://localhost:3000/api/notifications \
  -H "Authorization: Bearer YOUR_TOKEN"

# 2. Check unread count
curl http://localhost:3000/api/notifications/unread/count \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Get unread notifications
curl http://localhost:3000/api/notifications/unread \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **Check Database Directly**

```bash
cd /home/ghazia/Task_management/backend
npx prisma studio
```

Then:
1. Open http://localhost:5555
2. Click "Notification" table
3. See all notifications created

---

## ✅ Notifications SHOULD Work When:

### ✅ **Creating Task with Assigned Users**
```javascript
// This WILL create notifications
fetch('/api/tasks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token
  },
  body: JSON.stringify({
    title: 'Task Title',
    description: 'Description',
    assignedUserIds: ['OTHER_USER_ID'] // ← This triggers notification!
  })
})
```

### ✅ **Sending Invitation**
```javascript
// This WILL create notification
fetch('/api/invitations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token
  },
  body: JSON.stringify({
    taskId: 'TASK_ID',
    receiverId: 'OTHER_USER_ID' // ← This triggers notification!
  })
})
```

### ❌ **Creating Task Without Assignment**
```javascript
// This will NOT create notifications (no one to notify)
fetch('/api/tasks', {
  method: 'POST',
  body: JSON.stringify({
    title: 'My Task',
    description: 'Just for me'
    // No assignedUserIds = No notifications
  })
})
```

---

## 🎯 Quick Test in UI

### **Easiest Way to Test:**

1. **Open Browser 1**: http://localhost:3000
2. **Sign up** as User A
3. **Open Browser 2** (Incognito): http://localhost:3000
4. **Sign up** as User B
5. **In Browser 1**: 
   - Click "📨 Invite User"
   - Search for User B
   - Send invitation
6. **In Browser 2**: 
   - **SHOULD SEE**: Toast notification popup!
   - **SHOULD SEE**: Yellow invitation box
   - **SHOULD SEE**: Bell icon with "1" badge
7. **Click Accept**
8. **In Browser 1**:
   - **SHOULD SEE**: Toast "User B accepted..."

---

## 📝 Summary

**Notifications are automatic!** They appear when:
- ✅ Users are invited to tasks
- ✅ Tasks are assigned to users
- ✅ Subtasks are assigned
- ✅ Invitations are accepted/rejected

**To see notifications, you need:**
- ✅ At least 2 users
- ✅ One user performing an action
- ✅ Another user receiving the notification

**Notifications will show as:**
- ✅ Toast popup (real-time)
- ✅ Bell icon badge
- ✅ In notification dropdown

---

## 🚀 Your Notification System is Working!

Just follow the **Two Browser Test** above and you'll see notifications working perfectly! 🎉

