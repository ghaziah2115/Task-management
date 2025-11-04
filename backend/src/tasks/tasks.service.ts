import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
    @Inject(forwardRef(() => NotificationsGateway))
    private notificationsGateway: NotificationsGateway,
  ) {}

  async create(createTaskDto: CreateTaskDto, creatorId: string) {
    const { assignedUserIds, ...taskData } = createTaskDto;

    const task = await this.prisma.task.create({
      data: {
        ...taskData,
        creatorId,
        ...(assignedUserIds && {
          assignedUsers: {
            connect: assignedUserIds.map((id) => ({ id })),
          },
        }),
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true, role: true },
        },
        assignedUsers: {
          select: { id: true, name: true, email: true },
        },
        subTasks: true,
      },
    });

    // Send notifications to assigned users
    if (assignedUserIds && assignedUserIds.length > 0) {
      for (const userId of assignedUserIds) {
        const notification = await this.notificationsService.create({
          userId,
          message: `You have been assigned to task: ${task.title}`,
        });
        // Send real-time notification via WebSocket
        this.notificationsGateway.sendNotificationToUser(userId, notification);
      }
    }

    return task;
  }

  async findAll(userId: string, userRole: string) {
    // Admin can see all tasks, users can see their created or assigned tasks
    if (userRole === 'ADMIN') {
      return this.prisma.task.findMany({
        include: {
          creator: {
            select: { id: true, name: true, email: true },
          },
          assignedUsers: {
            select: { id: true, name: true, email: true },
          },
          subTasks: {
            include: {
              assignedUser: {
                select: { id: true, name: true, email: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.task.findMany({
      where: {
        OR: [
          { creatorId: userId },
          { assignedUsers: { some: { id: userId } } },
        ],
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        assignedUsers: {
          select: { id: true, name: true, email: true },
        },
        subTasks: {
          include: {
            assignedUser: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string, userRole: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        assignedUsers: {
          select: { id: true, name: true, email: true },
        },
        subTasks: {
          include: {
            assignedUser: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check permissions
    const isCreator = task.creatorId === userId;
    const isAssigned = task.assignedUsers.some((user) => user.id === userId);
    const isAdmin = userRole === 'ADMIN';

    if (!isCreator && !isAssigned && !isAdmin) {
      throw new ForbiddenException('You do not have access to this task');
    }

    return task;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    userId: string,
    userRole: string,
  ) {
    const task = await this.findOne(id, userId, userRole);

    // Only creator or admin can update
    if (task.creatorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('Only the task creator or admin can update this task');
    }

    const { assignedUserIds, ...taskData } = updateTaskDto;

    return this.prisma.task.update({
      where: { id },
      data: {
        ...taskData,
        ...(assignedUserIds && {
          assignedUsers: {
            set: assignedUserIds.map((id) => ({ id })),
          },
        }),
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        assignedUsers: {
          select: { id: true, name: true, email: true },
        },
        subTasks: {
          include: {
            assignedUser: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const task = await this.findOne(id, userId, userRole);

    // Only creator or admin can delete
    if (task.creatorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('Only the task creator or admin can delete this task');
    }

    await this.prisma.task.delete({
      where: { id },
    });

    return { message: 'Task deleted successfully' };
  }

  async inviteUsers(
    taskId: string,
    userIds: string[],
    requestUserId: string,
    userRole: string,
  ) {
    const task = await this.findOne(taskId, requestUserId, userRole);

    // Only creator or admin can invite users
    if (task.creatorId !== requestUserId && userRole !== 'ADMIN') {
      throw new ForbiddenException('Only the task creator or admin can invite users');
    }

    // Verify all users exist
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
    });

    if (users.length !== userIds.length) {
      throw new NotFoundException('One or more users not found');
    }

    // Add users to the task
    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        assignedUsers: {
          connect: userIds.map((id) => ({ id })),
        },
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        assignedUsers: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Send notifications to invited users
    for (const userId of userIds) {
      const notification = await this.notificationsService.create({
        userId,
        message: `You have been invited to task: ${task.title}`,
      });
      // Send real-time notification via WebSocket
      this.notificationsGateway.sendNotificationToUser(userId, notification);
    }

    return updatedTask;
  }

  async getMyTasks(userId: string) {
    return this.prisma.task.findMany({
      where: {
        OR: [
          { creatorId: userId },
          { assignedUsers: { some: { id: userId } } },
        ],
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        assignedUsers: {
          select: { id: true, name: true, email: true },
        },
        subTasks: {
          include: {
            assignedUser: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

