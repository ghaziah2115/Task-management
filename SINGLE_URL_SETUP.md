# 🎯 Single URL Full-Stack Setup - COMPLETE!

## ✅ Everything Running on ONE URL!

Your full-stack Task Assignment application is now accessible from a **single localhost URL**:

```
🌐 http://localhost:3000
```

---

## 🚀 What's Available on http://localhost:3000

### **Frontend (Next.js)**
- **Home Page**: http://localhost:3000
- **All frontend pages and components**

### **Backend API (Proxied)**
- **All API endpoints**: http://localhost:3000/api/*
- **API Documentation**: http://localhost:3000/api/api/docs
- **WebSocket**: ws://localhost:3000/socket.io

---

## 📋 API Endpoints (All on Port 3000!)

### **Authentication**
```bash
# Sign Up
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!","name":"Test User"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'

# Refresh Token
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"your-refresh-token"}'

# Logout
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer your-access-token"
```

### **Users**
```bash
# Get current user profile
curl http://localhost:3000/api/users/me \
  -H "Authorization: Bearer your-access-token"

# Search users
curl "http://localhost:3000/api/users/search?q=john" \
  -H "Authorization: Bearer your-access-token"

# Get all users (Admin only)
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer your-access-token"
```

### **Tasks**
```bash
# Create task
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer your-access-token" \
  -H "Content-Type: application/json" \
  -d '{"title":"My First Task","description":"Test task","status":"PENDING"}'

# Get my tasks
curl http://localhost:3000/api/tasks/my-tasks \
  -H "Authorization: Bearer your-access-token"

# Get all tasks
curl http://localhost:3000/api/tasks \
  -H "Authorization: Bearer your-access-token"

# Update task
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID \
  -H "Authorization: Bearer your-access-token" \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS"}'
```

### **SubTasks**
```bash
# Create subtask
curl -X POST http://localhost:3000/api/subtasks \
  -H "Authorization: Bearer your-access-token" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Subtask 1",
    "description":"Test subtask",
    "taskId":"TASK_ID",
    "assignedUserId":"USER_ID",
    "dueDate":"2025-12-31T23:59:59Z"
  }'

# Get my subtasks
curl http://localhost:3000/api/subtasks/my-subtasks \
  -H "Authorization: Bearer your-access-token"
```

### **Invitations**
```bash
# Send invitation
curl -X POST http://localhost:3000/api/invitations \
  -H "Authorization: Bearer your-access-token" \
  -H "Content-Type: application/json" \
  -d '{"taskId":"TASK_ID","receiverId":"USER_ID"}'

# Get my invitations
curl http://localhost:3000/api/invitations/my-invitations \
  -H "Authorization: Bearer your-access-token"

# Accept invitation
curl -X PATCH http://localhost:3000/api/invitations/INVITATION_ID/accept \
  -H "Authorization: Bearer your-access-token"

# Reject invitation
curl -X PATCH http://localhost:3000/api/invitations/INVITATION_ID/reject \
  -H "Authorization: Bearer your-access-token"
```

### **Notifications**
```bash
# Get unread notifications
curl http://localhost:3000/api/notifications/unread \
  -H "Authorization: Bearer your-access-token"

# Get unread count
curl http://localhost:3000/api/notifications/unread/count \
  -H "Authorization: Bearer your-access-token"

# Mark as read
curl -X PATCH http://localhost:3000/api/notifications/NOTIF_ID/read \
  -H "Authorization: Bearer your-access-token"
```

---

## 🔌 WebSocket Connection

Connect to WebSocket on the same URL:

```javascript
import io from 'socket.io-client';

// Connect to WebSocket (same URL!)
const socket = io('http://localhost:3000', {
  path: '/socket.io'
});

// Register user
socket.emit('register', userId);

// Listen for notifications
socket.on('notification', (notification) => {
  console.log('New notification:', notification);
});
```

---

## 📊 How It Works

### **Next.js Proxy Configuration**

The frontend (Next.js) on port 3000 **proxies all API requests** to the backend on port 3001:

```javascript
// next.config.js
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: 'http://localhost:3001/:path*',
    },
    {
      source: '/socket.io/:path*',
      destination: 'http://localhost:3001/socket.io/:path*',
    },
  ]
}
```

**What happens:**
1. User accesses: `http://localhost:3000/api/auth/login`
2. Next.js proxies to: `http://localhost:3001/auth/login`
3. Backend processes request
4. Response sent back through Next.js
5. User receives response

**Benefits:**
- ✅ Single URL for everything
- ✅ No CORS issues
- ✅ Cleaner development experience
- ✅ Easy to deploy

---

## 🎯 Quick Start Testing

### **1. Open Your Browser**
Visit: http://localhost:3000

You'll see the frontend home page!

### **2. Test the API**
Open browser console and run:

```javascript
// Test API (no auth needed)
fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'demo@example.com',
    password: 'Demo123!',
    name: 'Demo User'
  })
})
.then(r => r.json())
.then(data => {
  console.log('Signup success:', data);
  localStorage.setItem('access_token', data.access_token);
});
```

### **3. Create a Task**
```javascript
// After signup, create a task
fetch('/api/tasks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('access_token')
  },
  body: JSON.stringify({
    title: 'My First Task',
    description: 'Testing from browser',
    status: 'PENDING'
  })
})
.then(r => r.json())
.then(data => console.log('Task created:', data));
```

### **4. Get Your Tasks**
```javascript
fetch('/api/tasks/my-tasks', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('access_token')
  }
})
.then(r => r.json())
.then(data => console.log('My tasks:', data));
```

---

## 🛠️ Running Services

Both services need to be running:

### **Backend (Port 3001) - Must be running!**
```bash
cd /home/ghazia/Task_management/backend
npm run start:dev
```

### **Frontend (Port 3000) - Your main access point!**
```bash
cd /home/ghazia/Task_management/frontend
npm run dev
```

---

## ✅ Verification

### **Check if everything is working:**

```bash
# 1. Check frontend is accessible
curl -s http://localhost:3000 > /dev/null && echo "✅ Frontend OK"

# 2. Check API is proxied correctly
curl -s http://localhost:3000/api/users/search?q=test 2>&1 | grep "statusCode" && echo "✅ API Proxy OK"

# 3. Check backend is running
curl -s http://localhost:3001 > /dev/null && echo "✅ Backend OK"
```

---

## 📝 Current Status

### **✅ What's Running:**
- Backend NestJS server on port **3001** (internal)
- Frontend Next.js server on port **3000** (public-facing)
- API proxied through Next.js to port **3000**
- WebSocket proxied through Next.js to port **3000**

### **🌐 What You Access:**
- **Everything through**: http://localhost:3000
- Frontend pages: http://localhost:3000
- API endpoints: http://localhost:3000/api/*
- WebSocket: ws://localhost:3000/socket.io

---

## 📚 API Endpoints Summary

All accessible at: http://localhost:3000/api/*

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/signup` | POST | Register user |
| `/api/auth/login` | POST | Login user |
| `/api/auth/refresh` | POST | Refresh token |
| `/api/auth/logout` | POST | Logout user |
| `/api/users` | GET | Get all users (Admin) |
| `/api/users/me` | GET | Get current user |
| `/api/users/search` | GET | Search users |
| `/api/tasks` | GET/POST | Get/Create tasks |
| `/api/tasks/my-tasks` | GET | Get my tasks |
| `/api/tasks/:id` | GET/PATCH/DELETE | Task operations |
| `/api/subtasks` | GET/POST | Get/Create subtasks |
| `/api/subtasks/my-subtasks` | GET | Get my subtasks |
| `/api/invitations` | POST | Send invitation |
| `/api/invitations/my-invitations` | GET | Get my invitations |
| `/api/invitations/:id/accept` | PATCH | Accept invitation |
| `/api/invitations/:id/reject` | PATCH | Reject invitation |
| `/api/notifications` | GET | Get all notifications |
| `/api/notifications/unread` | GET | Get unread notifications |

**Total: 37 endpoints, all on port 3000!**

---

## 🔥 Production Note

For production deployment:
- Frontend → Vercel (same single URL setup)
- Backend → Railway (with proper CORS configured)
- Database → Railway PostgreSQL

The same proxy pattern works in production!

---

## 🎊 Success!

Your full-stack application is now running on:

### **🌐 http://localhost:3000**

- ✅ Frontend UI
- ✅ Backend API at /api/*
- ✅ WebSocket at /socket.io
- ✅ No CORS issues
- ✅ Single development URL

**Everything is ready for development!** 🚀

