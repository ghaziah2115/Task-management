import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clear existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.taskInvitation.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.subTask.deleteMany();
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();
  console.log('✅ Database cleaned\n');

  // Create Users
  console.log('👥 Creating users...');
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  const users = await Promise.all([
    // Admin user
    prisma.user.create({
      data: {
        email: 'admin@taskflow.com',
        password: hashedPassword,
        name: 'Sarah Johnson',
        role: 'ADMIN',
      },
    }),
    // Regular users
    prisma.user.create({
      data: {
        email: 'john.doe@company.com',
        password: hashedPassword,
        name: 'John Doe',
        role: 'USER',
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane.smith@company.com',
        password: hashedPassword,
        name: 'Jane Smith',
        role: 'USER',
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike.wilson@company.com',
        password: hashedPassword,
        name: 'Mike Wilson',
        role: 'USER',
      },
    }),
    prisma.user.create({
      data: {
        email: 'emily.brown@company.com',
        password: hashedPassword,
        name: 'Emily Brown',
        role: 'USER',
      },
    }),
    prisma.user.create({
      data: {
        email: 'david.lee@company.com',
        password: hashedPassword,
        name: 'David Lee',
        role: 'USER',
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users\n`);

  // Create Tasks
  console.log('📋 Creating tasks...');
  const tasks = await Promise.all([
    // Task 1: Pending - Created by Sarah, assigned to John and Jane
    prisma.task.create({
      data: {
        title: 'Implement User Authentication System',
        description: 'Build a secure JWT-based authentication system with refresh tokens and role-based access control',
        status: 'PENDING',
        creatorId: users[0].id,
        assignedUsers: {
          connect: [{ id: users[1].id }, { id: users[2].id }],
        },
      },
    }),

    // Task 2: In Progress - Created by John
    prisma.task.create({
      data: {
        title: 'Design Dashboard UI/UX',
        description: 'Create modern, responsive dashboard with Kanban board, stats widgets, and smooth animations',
        status: 'IN_PROGRESS',
        creatorId: users[1].id,
        assignedUsers: {
          connect: [{ id: users[1].id }, { id: users[3].id }],
        },
      },
    }),

    // Task 3: Completed - Created by Jane
    prisma.task.create({
      data: {
        title: 'Setup Development Environment',
        description: 'Configure development tools, install dependencies, and setup local database',
        status: 'COMPLETED',
        creatorId: users[2].id,
        assignedUsers: {
          connect: [{ id: users[2].id }],
        },
      },
    }),

    // Task 4: In Progress - Created by Mike
    prisma.task.create({
      data: {
        title: 'Build Real-time Notification System',
        description: 'Implement WebSocket-based real-time notifications with toast popups and notification panel',
        status: 'IN_PROGRESS',
        creatorId: users[3].id,
        assignedUsers: {
          connect: [{ id: users[3].id }, { id: users[4].id }],
        },
      },
    }),

    // Task 5: Pending - Created by Emily
    prisma.task.create({
      data: {
        title: 'Write API Documentation',
        description: 'Create comprehensive API documentation using Swagger/OpenAPI specification',
        status: 'PENDING',
        creatorId: users[4].id,
        assignedUsers: {
          connect: [{ id: users[4].id }],
        },
      },
    }),

    // Task 6: In Progress - Created by David
    prisma.task.create({
      data: {
        title: 'Implement Task Invitation Feature',
        description: 'Allow users to invite team members to collaborate on tasks with accept/reject functionality',
        status: 'IN_PROGRESS',
        creatorId: users[5].id,
        assignedUsers: {
          connect: [{ id: users[5].id }, { id: users[0].id }],
        },
      },
    }),

    // Task 7: Pending - Created by Sarah
    prisma.task.create({
      data: {
        title: 'Database Optimization',
        description: 'Optimize database queries, add indexes, and improve performance',
        status: 'PENDING',
        creatorId: users[0].id,
        assignedUsers: {
          connect: [{ id: users[0].id }, { id: users[5].id }],
        },
      },
    }),

    // Task 8: Completed - Created by John
    prisma.task.create({
      data: {
        title: 'Setup CI/CD Pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment',
        status: 'COMPLETED',
        creatorId: users[1].id,
        assignedUsers: {
          connect: [{ id: users[1].id }],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${tasks.length} tasks\n`);

  // Create SubTasks
  console.log('📝 Creating subtasks...');
  const subTasks = await Promise.all([
    // Subtasks for Task 1 (Authentication)
    prisma.subTask.create({
      data: {
        title: 'Implement JWT Strategy',
        description: 'Create Passport JWT strategy for token validation',
        status: 'PENDING',
        dueDate: new Date('2025-11-15'),
        taskId: tasks[0].id,
        assignedUserId: users[1].id,
      },
    }),
    prisma.subTask.create({
      data: {
        title: 'Add Refresh Token Logic',
        description: 'Implement refresh token rotation and validation',
        status: 'PENDING',
        dueDate: new Date('2025-11-20'),
        taskId: tasks[0].id,
        assignedUserId: users[2].id,
      },
    }),

    // Subtasks for Task 2 (Dashboard)
    prisma.subTask.create({
      data: {
        title: 'Create Sidebar Component',
        description: 'Build animated collapsible sidebar with navigation',
        status: 'COMPLETED',
        dueDate: new Date('2025-11-10'),
        taskId: tasks[1].id,
        assignedUserId: users[1].id,
      },
    }),
    prisma.subTask.create({
      data: {
        title: 'Design Stats Widgets',
        description: 'Create gradient stat cards with animations',
        status: 'IN_PROGRESS',
        dueDate: new Date('2025-11-18'),
        taskId: tasks[1].id,
        assignedUserId: users[3].id,
      },
    }),

    // Subtasks for Task 4 (Notifications)
    prisma.subTask.create({
      data: {
        title: 'Setup WebSocket Gateway',
        description: 'Configure Socket.IO server for real-time communication',
        status: 'COMPLETED',
        dueDate: new Date('2025-11-12'),
        taskId: tasks[3].id,
        assignedUserId: users[3].id,
      },
    }),
    prisma.subTask.create({
      data: {
        title: 'Create Notification UI',
        description: 'Build notification bell, dropdown, and toast components',
        status: 'IN_PROGRESS',
        dueDate: new Date('2025-11-25'),
        taskId: tasks[3].id,
        assignedUserId: users[4].id,
      },
    }),
  ]);

  console.log(`✅ Created ${subTasks.length} subtasks\n`);

  // Create Invitations
  console.log('📨 Creating task invitations...');
  const invitations = await Promise.all([
    // Pending invitation from Sarah to Mike for Task 7
    prisma.taskInvitation.create({
      data: {
        senderId: users[0].id,
        receiverId: users[3].id,
        taskId: tasks[6].id,
        status: 'PENDING',
      },
    }),

    // Pending invitation from John to Emily for Task 2
    prisma.taskInvitation.create({
      data: {
        senderId: users[1].id,
        receiverId: users[4].id,
        taskId: tasks[1].id,
        status: 'PENDING',
      },
    }),

    // Accepted invitation
    prisma.taskInvitation.create({
      data: {
        senderId: users[2].id,
        receiverId: users[5].id,
        taskId: tasks[2].id,
        status: 'ACCEPTED',
      },
    }),
  ]);

  console.log(`✅ Created ${invitations.length} invitations\n`);

  // Create Notifications
  console.log('🔔 Creating notifications...');
  const notifications = await Promise.all([
    // Notifications for John
    prisma.notification.create({
      data: {
        userId: users[1].id,
        message: 'You have been assigned to task: Implement User Authentication System',
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: users[1].id,
        message: 'Your task "Design Dashboard UI/UX" has been updated',
        isRead: true,
      },
    }),

    // Notifications for Jane
    prisma.notification.create({
      data: {
        userId: users[2].id,
        message: 'You have been assigned a subtask: Add Refresh Token Logic',
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: users[2].id,
        message: 'Sarah Johnson invited you to join task: Implement User Authentication System',
        isRead: false,
      },
    }),

    // Notifications for Mike
    prisma.notification.create({
      data: {
        userId: users[3].id,
        message: 'Sarah Johnson invited you to join task: Database Optimization',
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: users[3].id,
        message: 'You have been assigned a subtask: Design Stats Widgets',
        isRead: false,
      },
    }),

    // Notifications for Emily
    prisma.notification.create({
      data: {
        userId: users[4].id,
        message: 'John Doe invited you to join task: Design Dashboard UI/UX',
        isRead: false,
      },
    }),
    prisma.notification.create({
      data: {
        userId: users[4].id,
        message: 'You have been assigned a subtask: Create Notification UI',
        isRead: false,
      },
    }),

    // Notifications for David
    prisma.notification.create({
      data: {
        userId: users[5].id,
        message: 'Emily Brown accepted your invitation to join task: Setup Development Environment',
        isRead: true,
      },
    }),
  ]);

  console.log(`✅ Created ${notifications.length} notifications\n`);

  // Summary
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ Database seeded successfully!\n');
  console.log('📊 Summary:');
  console.log(`   • ${users.length} users created`);
  console.log(`   • ${tasks.length} tasks created`);
  console.log(`   • ${subTasks.length} subtasks created`);
  console.log(`   • ${invitations.length} invitations created`);
  console.log(`   • ${notifications.length} notifications created`);
  console.log('\n👤 Test Users (all use password: Password123!):');
  console.log('   1. admin@taskflow.com (ADMIN) - Sarah Johnson');
  console.log('   2. john.doe@company.com (USER) - John Doe');
  console.log('   3. jane.smith@company.com (USER) - Jane Smith');
  console.log('   4. mike.wilson@company.com (USER) - Mike Wilson');
  console.log('   5. emily.brown@company.com (USER) - Emily Brown');
  console.log('   6. david.lee@company.com (USER) - David Lee');
  console.log('\n🎯 Try logging in with any of these emails!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

