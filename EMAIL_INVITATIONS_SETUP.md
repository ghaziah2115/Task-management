# 📧 Email Invitations for Unknown Users - Setup Guide

## 🎯 New Feature: Invite Anyone by Email!

You can now invite **unknown users** (who don't have accounts yet) to collaborate on tasks via email!

---

## ✅ What's Been Added

### **1. Email Service (Nodemailer)**
- ✅ Gmail SMTP integration
- ✅ Beautiful HTML email templates
- ✅ Invitation emails with accept links
- ✅ Welcome emails for new users

### **2. Database Changes**
- ✅ `email` field in TaskInvitation
- ✅ `invitationToken` for unique email links
- ✅ Optional `receiverId` (null for unknown users)

### **3. Updated API**
- ✅ Invite by user ID **OR** email
- ✅ Email sent to unknown users
- ✅ Token-based acceptance link

---

## 🔧 Setup Email Service

### **Step 1: Get Gmail App Password**

Since Gmail doesn't allow less secure apps, you need an **App Password**:

1. **Go to Google Account**: https://myaccount.google.com/
2. **Search** for "App Passwords" or go to: https://myaccount.google.com/apppasswords
3. **Create a new app password**:
   - App name: "TaskFlow App"
   - Click "Generate"
4. **Copy the 16-character password** (e.g., `abcd efgh ijkl mnop`)

### **Step 2: Update Backend `.env` File**

```bash
cd /home/ghazia/Task_management/backend
```

**Add these to your `.env` file:**
```env
# Email (Gmail SMTP)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=ghaziah053@gmail.com
MAIL_PASSWORD=your-16-char-app-password-here
MAIL_FROM=ghaziah053@gmail.com
```

**Replace** `your-16-char-app-password-here` with the app password you generated!

### **Step 3: Run Database Migration**

```bash
cd /home/ghazia/Task_management/backend
npx prisma migrate dev --name add_email_invitations
```

When prompted, press **Y** to apply the migration.

### **Step 4: Restart Backend**

```bash
# Stop backend
pkill -f "nest start"

# Start backend
npm run start:dev > /tmp/backend.log 2>&1 &
```

---

## 🎯 How It Works

### **Inviting Existing Users (Already Working)**
```json
POST /api/invitations
{
  "taskId": "task-uuid",
  "receiverId": "user-uuid"
}
```
→ User gets in-app notification

### **Inviting Unknown Users (NEW!)**
```json
POST /api/invitations
{
  "taskId": "task-uuid",
  "email": "newuser@example.com"
}
```
→ Email sent to newuser@example.com

---

## 📧 Email Invitation Flow

### **When You Invite Unknown User:**

1. **You**: Click "Invite User" → Enter email address
2. **System**: Checks if email exists
   - If exists → Normal in-app invitation
   - If NOT exists → Send email invitation
3. **Email**: Recipient gets beautiful HTML email with:
   - "Accept Invitation" button
   - Task details
   - Unique acceptance link
4. **Recipient**: Clicks link in email
5. **System**: Redirects to signup/login page
6. **Recipient**: Creates account or logs in
7. **System**: Automatically adds them to the task
8. **You**: Get notification that they accepted!

---

## 🎨 Email Template Preview

The email includes:
- ✅ TaskFlow branding with gradient header
- ✅ Sender's name
- ✅ Task title
- ✅ "Accept Invitation" button
- ✅ Unique acceptance link
- ✅ Professional footer

```
┌─────────────────────────────────────┐
│   ✨ TaskFlow Invitation            │
│   (Gradient Background)             │
├─────────────────────────────────────┤
│                                     │
│   Hello!                            │
│                                     │
│   John Doe has invited you to      │
│   collaborate on a task.            │
│                                     │
│   📋 Build Authentication System    │
│   Join the team and start           │
│   collaborating in real-time!       │
│                                     │
│   [Accept Invitation Button]        │
│                                     │
│   If you don't have an account      │
│   yet, you'll be able to create     │
│   one when you click the link.      │
│                                     │
└─────────────────────────────────────┘
```

---

## 🔌 Updated API Endpoints

### **POST /api/invitations**
**Can now accept:**

**Option 1: Invite existing user (by ID)**
```json
{
  "taskId": "task-uuid",
  "receiverId": "user-uuid"
}
```

**Option 2: Invite unknown user (by email)** ⭐ NEW!
```json
{
  "taskId": "task-uuid",
  "email": "newuser@example.com"
}
```

### **GET /api/invitations/accept/:token**
**New endpoint for email-based acceptance**
- Used when user clicks link in email
- Automatically adds them to task after signup/login

---

## 🎨 Frontend UI Update Needed

### **Invite Modal Enhancement:**

Add email input field:

```jsx
<InviteModal>
  <Select label="Select Task" />
  
  {/* Choice 1: Search existing users */}
  <SearchInput placeholder="Search users..." />
  <UserResults />
  
  {/* OR */}
  
  {/* Choice 2: Invite by email */}
  <Input 
    type="email" 
    placeholder="Enter email address..." 
    label="Or invite by email"
  />
  
  <Button>Send Invitation</Button>
</InviteModal>
```

---

## ⚙️ Configuration

### **Gmail SMTP Settings:**
```env
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=ghaziah053@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=ghaziah053@gmail.com
```

### **Other Email Providers:**

**If not using Gmail, you can use:**

- **SendGrid**: Professional email service
- **Mailgun**: Transactional emails
- **AWS SES**: Amazon email service
- **Mailtrap**: Testing environment

---

## 🧪 Testing Email Invitations

### **Quick Test:**

1. **Setup Gmail app password** (see Step 1 above)
2. **Update `.env`** with your credentials
3. **Restart backend**
4. **In your app**:
   - Create a task
   - Click "Invite User"
   - Enter email: `yourpersonal@email.com`
   - Send invitation
5. **Check your email**:
   - You should receive invitation email
   - Click "Accept Invitation"
   - Create account or login
   - Automatically added to task!

---

## 🔍 Troubleshooting

### **Emails not sending?**

**Check:**
1. Gmail app password is correct (16 characters)
2. 2-Step Verification is enabled on Gmail
3. Backend .env has MAIL_* variables
4. Backend logs for email errors: `tail -f /tmp/backend.log`

### **Gmail App Password Not Working?**

**Common issues:**
- Need 2-Step Verification enabled first
- Use the app password, not your regular Gmail password
- Remove spaces from the 16-char password
- Make sure it's for the correct Google account

---

## 🎯 Use Cases

### **Scenario 1: Team Member Without Account**
```
You: Invite "colleague@company.com"
System: Sends email
Colleague: Gets email, clicks link, signs up
Result: Automatically added to your task!
```

### **Scenario 2: External Collaborator**
```
You: Invite "freelancer@example.com"
System: Sends email
Freelancer: Creates account via link
Result: Joins your task immediately!
```

### **Scenario 3: Bulk Invitations**
```
You: Invite multiple emails
System: Sends emails to all
Recipients: Sign up when ready
Result: All added to task automatically!
```

---

## 📝 Quick Setup Checklist

- [ ] Install packages (`@nestjs-modules/mailer`, `nodemailer`)
- [ ] Create Gmail app password
- [ ] Update `.env` with MAIL_* variables
- [ ] Run database migration
- [ ] Restart backend
- [ ] Test with your own email
- [ ] Update frontend UI to support email input

---

## ✅ Current Status

**Backend:**
- ✅ Email service module created
- ✅ Mail service with templates
- ✅ Invitation service updated
- ✅ Database schema updated
- ⏳ Migration ready to apply
- ⏳ Need to configure Gmail credentials

**What You Need:**
1. Gmail app password (see guide above)
2. Run the migration
3. Restart backend

**Then you can invite anyone, anywhere! 📧🎉**

---

## 🚀 Next Steps

1. **Get Gmail App Password**: https://myaccount.google.com/apppasswords
2. **Update `.env`** with your password
3. **Run migration**: `npx prisma migrate dev`
4. **Restart backend**: `npm run start:dev`
5. **Test** with your own email!

**Full guide created:** `EMAIL_INVITATIONS_SETUP.md` 📚

