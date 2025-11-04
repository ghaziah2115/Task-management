import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubTaskDto } from './dto/create-subtask.dto';
import { UpdateSubTaskDto } from './dto/update-subtask.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

@Injectable()
export class SubTasksService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
    @Inject(forwardRef(() => NotificationsGateway))
    private notificationsGateway: NotificationsGateway,
  ) {}

  async create(createSubTaskDto: CreateSubTaskDto, userId: string, userRole: string) {
    // Verify task exists and user has access
    const task = await this.prisma.task.findUnique({
      where: { id: createSubTaskDto.taskId },
      include: {
        assignedUsers: true,
        creator: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const isCreator = task.creatorId === userId;
    const isAssigned = task.assignedUsers.some((user) => user.id === userId);
    const isAdmin = userRole === 'ADMIN';

    if (!isCreator && !isAssigned && !isAdmin) {
      throw new ForbiddenException('You do not have access to this task');
    }

    // Verify assigned user exists
    const assignedUser = await this.prisma.user.findUnique({
      where: { id: createSubTaskDto.assignedUserId },
    });

    if (!assignedUser) {
      throw new NotFoundException('Assigned user not found');
    }

    const subTask = await this.prisma.subTask.create({
      data: createSubTaskDto,
      include: {
        task: {
          select: { id: true, title: true },
        },
        assignedUser: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Send notification to assigned user
    const notification = await this.notificationsService.create({
      userId: createSubTaskDto.assignedUserId,
      message: `You have been assigned a subtask: ${subTask.title} in task "${task.title}"`,
    });
    
    // Send real-time notification via WebSocket
    this.notificationsGateway.sendNotificationToUser(
      createSubTaskDto.assignedUserId,
      notification,
    );

    return subTask;
  }

  async findAll(taskId: string, userId: string, userRole: string) {
    // Verify user has access to the task
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignedUsers: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const isCreator = task.creatorId === userId;
    const isAssigned = task.assignedUsers.some((user) => user.id === userId);
    const isAdmin = userRole === 'ADMIN';

    if (!isCreator && !isAssigned && !isAdmin) {
      throw new ForbiddenException('You do not have access to this task');
    }

    return this.prisma.subTask.findMany({
      where: { taskId },
      include: {
        assignedUser: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string, userRole: string) {
    const subTask = await this.prisma.subTask.findUnique({
      where: { id },
      include: {
        task: {
          include: {
            creator: true,
            assignedUsers: true,
          },
        },
        assignedUser: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!subTask) {
      throw new NotFoundException('SubTask not found');
    }

    // Check permissions
    const isTaskCreator = subTask.task.creatorId === userId;
    const isTaskAssigned = subTask.task.assignedUsers.some(
      (user) => user.id === userId,
    );
    const isSubTaskAssigned = subTask.assignedUserId === userId;
    const isAdmin = userRole === 'ADMIN';

    if (!isTaskCreator && !isTaskAssigned && !isSubTaskAssigned && !isAdmin) {
      throw new ForbiddenException('You do not have access to this subtask');
    }

    return subTask;
  }

  async update(
    id: string,
    updateSubTaskDto: UpdateSubTaskDto,
    userId: string,
    userRole: string,
  ) {
    const subTask = await this.findOne(id, userId, userRole);

    // Only task creator, admin, or assigned user can update
    const isTaskCreator = subTask.task.creatorId === userId;
    const isAssigned = subTask.assignedUserId === userId;
    const isAdmin = userRole === 'ADMIN';

    if (!isTaskCreator && !isAssigned && !isAdmin) {
      throw new ForbiddenException(
        'You do not have permission to update this subtask',
      );
    }

    return this.prisma.subTask.update({
      where: { id },
      data: updateSubTaskDto,
      include: {
        task: {
          select: { id: true, title: true },
        },
        assignedUser: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const subTask = await this.findOne(id, userId, userRole);

    // Only task creator or admin can delete
    const isTaskCreator = subTask.task.creatorId === userId;
    const isAdmin = userRole === 'ADMIN';

    if (!isTaskCreator && !isAdmin) {
      throw new ForbiddenException(
        'Only the task creator or admin can delete this subtask',
      );
    }

    await this.prisma.subTask.delete({
      where: { id },
    });

    return { message: 'SubTask deleted successfully' };
  }

  async getMySubTasks(userId: string) {
    return this.prisma.subTask.findMany({
      where: { assignedUserId: userId },
      include: {
        task: {
          select: { id: true, title: true },
        },
        assignedUser: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  }
}

