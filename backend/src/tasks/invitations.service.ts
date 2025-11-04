import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  Inject,
  forwardRef,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { MailService } from '../mail/mail.service';
import { randomBytes } from 'crypto';

@Injectable()
export class InvitationsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
    @Inject(forwardRef(() => NotificationsGateway))
    private notificationsGateway: NotificationsGateway,
    private mailService: MailService,
  ) {}

  async inviteUser(
    taskId: string,
    receiverId: string | undefined,
    email: string | undefined,
    senderId: string,
    senderRole: string,
  ) {
    // Must provide either receiverId or email
    if (!receiverId && !email) {
      throw new BadRequestException('Either receiverId or email must be provided');
    }

    // Verify task exists and sender has permission
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: {
        creator: {
          select: { id: true, name: true },
        },
        assignedUsers: {
          select: { id: true },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Only task creator or admin can send invitations
    if (task.creatorId !== senderId && senderRole !== 'ADMIN') {
      throw new ForbiddenException(
        'Only the task creator or admin can send invitations',
      );
    }

    // Get sender info
    const sender = await this.prisma.user.findUnique({
      where: { id: senderId },
      select: { name: true, email: true },
    });

    // Case 1: Invite existing user by ID
    if (receiverId) {
      const receiver = await this.prisma.user.findUnique({
        where: { id: receiverId },
      });

      if (!receiver) {
        throw new NotFoundException('User not found');
      }

      // Check if user is already assigned
      const isAlreadyAssigned = task.assignedUsers.some(
        (user) => user.id === receiverId,
      );

      if (isAlreadyAssigned) {
        throw new ConflictException('User is already assigned to this task');
      }

      // Check if invitation already exists
      const existingInvitation = await this.prisma.taskInvitation.findUnique({
        where: {
          receiverId_taskId: {
            receiverId,
            taskId,
          },
        },
      });

      if (existingInvitation && existingInvitation.status === 'PENDING') {
        throw new ConflictException('Invitation already sent to this user');
      }

      // Create invitation
      const invitation = await this.prisma.taskInvitation.create({
        data: {
          senderId,
          receiverId,
          taskId,
        },
        include: {
          sender: {
            select: { id: true, name: true, email: true },
          },
          receiver: {
            select: { id: true, name: true, email: true },
          },
          task: {
            select: { id: true, title: true, description: true },
          },
        },
      });

      // Send notification to receiver
      const notification = await this.notificationsService.create({
        userId: receiverId,
        message: `${task.creator.name} invited you to join task: ${task.title}`,
      });

      // Send real-time notification
      this.notificationsGateway.sendNotificationToUser(receiverId, notification);

      return invitation;
    }

    // Case 2: Invite unknown user by email
    if (email) {
      // Check if user already exists with this email
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        // User exists, create normal invitation
        return this.inviteUser(taskId, existingUser.id, undefined, senderId, senderRole);
      }

      // Generate unique invitation token
      const invitationToken = randomBytes(32).toString('hex');

      // Create email invitation
      const invitation = await this.prisma.taskInvitation.create({
        data: {
          senderId,
          taskId,
          email,
          invitationToken,
          receiverId: null, // No receiver yet
        },
        include: {
          sender: {
            select: { id: true, name: true, email: true },
          },
          task: {
            select: { id: true, title: true, description: true },
          },
        },
      });

      // Send email invitation
      await this.mailService.sendTaskInvitation(
        email,
        '', // Unknown name
        sender.name,
        task.title,
        invitationToken,
      );

      return {
        ...invitation,
        message: 'Invitation email sent to ' + email,
      };
    }
  }

  async acceptInvitationByToken(token: string, userId: string) {
    const invitation = await this.prisma.taskInvitation.findUnique({
      where: { invitationToken: token },
      include: {
        task: {
          select: { id: true, title: true, creatorId: true },
        },
        sender: {
          select: { name: true },
        },
      },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found or expired');
    }

    if (invitation.status !== 'PENDING') {
      throw new ConflictException('Invitation already processed');
    }

    // Update invitation with user ID
    const updatedInvitation = await this.prisma.taskInvitation.update({
      where: { id: invitation.id },
      data: {
        status: 'ACCEPTED',
        receiverId: userId,
      },
      include: {
        task: true,
        receiver: {
          select: { name: true },
        },
      },
    });

    // Add user to task
    await this.prisma.task.update({
      where: { id: invitation.taskId },
      data: {
        assignedUsers: {
          connect: { id: userId },
        },
      },
    });

    // Notify task creator
    const notification = await this.notificationsService.create({
      userId: invitation.task.creatorId,
      message: `${updatedInvitation.receiver.name} accepted your invitation to join task: ${invitation.task.title}`,
    });

    this.notificationsGateway.sendNotificationToUser(
      invitation.task.creatorId,
      notification,
    );

    return updatedInvitation;
  }

  async acceptInvitation(invitationId: string, userId: string) {
    const invitation = await this.prisma.taskInvitation.findUnique({
      where: { id: invitationId },
      include: {
        task: {
          select: { id: true, title: true, creatorId: true },
        },
        receiver: {
          select: { id: true, name: true },
        },
      },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    // Only the receiver can accept the invitation
    if (invitation.receiverId !== userId) {
      throw new ForbiddenException('You can only accept your own invitations');
    }

    // Check if already accepted or rejected
    if (invitation.status !== 'PENDING') {
      throw new ConflictException(
        `Invitation already ${invitation.status.toLowerCase()}`,
      );
    }

    // Update invitation status
    const updatedInvitation = await this.prisma.taskInvitation.update({
      where: { id: invitationId },
      data: { status: 'ACCEPTED' },
      include: {
        sender: {
          select: { id: true, name: true, email: true },
        },
        receiver: {
          select: { id: true, name: true, email: true },
        },
        task: {
          select: { id: true, title: true, description: true },
        },
      },
    });

    // Add user to task's assigned users
    await this.prisma.task.update({
      where: { id: invitation.taskId },
      data: {
        assignedUsers: {
          connect: { id: userId },
        },
      },
    });

    // Send notification to task creator
    const notification = await this.notificationsService.create({
      userId: invitation.task.creatorId,
      message: `${invitation.receiver.name} accepted your invitation to join task: ${invitation.task.title}`,
    });

    // Send real-time notification
    this.notificationsGateway.sendNotificationToUser(
      invitation.task.creatorId,
      notification,
    );

    return updatedInvitation;
  }

  async rejectInvitation(invitationId: string, userId: string) {
    const invitation = await this.prisma.taskInvitation.findUnique({
      where: { id: invitationId },
      include: {
        task: {
          select: { id: true, title: true, creatorId: true },
        },
        receiver: {
          select: { id: true, name: true },
        },
      },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    // Only the receiver can reject the invitation
    if (invitation.receiverId !== userId) {
      throw new ForbiddenException('You can only reject your own invitations');
    }

    // Check if already accepted or rejected
    if (invitation.status !== 'PENDING') {
      throw new ConflictException(
        `Invitation already ${invitation.status.toLowerCase()}`,
      );
    }

    // Update invitation status
    const updatedInvitation = await this.prisma.taskInvitation.update({
      where: { id: invitationId },
      data: { status: 'REJECTED' },
      include: {
        sender: {
          select: { id: true, name: true, email: true },
        },
        receiver: {
          select: { id: true, name: true, email: true },
        },
        task: {
          select: { id: true, title: true, description: true },
        },
      },
    });

    // Send notification to task creator
    const notification = await this.notificationsService.create({
      userId: invitation.task.creatorId,
      message: `${invitation.receiver.name} declined your invitation to join task: ${invitation.task.title}`,
    });

    // Send real-time notification
    this.notificationsGateway.sendNotificationToUser(
      invitation.task.creatorId,
      notification,
    );

    return updatedInvitation;
  }

  async getMyInvitations(userId: string) {
    return this.prisma.taskInvitation.findMany({
      where: {
        receiverId: userId,
        status: 'PENDING',
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true },
        },
        task: {
          select: { id: true, title: true, description: true, status: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentInvitations(userId: string) {
    return this.prisma.taskInvitation.findMany({
      where: { senderId: userId },
      include: {
        receiver: {
          select: { id: true, name: true, email: true },
        },
        task: {
          select: { id: true, title: true, description: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTaskInvitations(taskId: string, userId: string, userRole: string) {
    // Verify user has access to the task
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.creatorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('Only task creator or admin can view invitations');
    }

    return this.prisma.taskInvitation.findMany({
      where: { taskId },
      include: {
        sender: {
          select: { id: true, name: true, email: true },
        },
        receiver: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancelInvitation(invitationId: string, userId: string, userRole: string) {
    const invitation = await this.prisma.taskInvitation.findUnique({
      where: { id: invitationId },
      include: {
        task: {
          select: { creatorId: true },
        },
      },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    // Only sender, task creator, or admin can cancel
    const canCancel =
      invitation.senderId === userId ||
      invitation.task.creatorId === userId ||
      userRole === 'ADMIN';

    if (!canCancel) {
      throw new ForbiddenException('You cannot cancel this invitation');
    }

    if (invitation.status !== 'PENDING') {
      throw new ConflictException('Can only cancel pending invitations');
    }

    await this.prisma.taskInvitation.delete({
      where: { id: invitationId },
    });

    return { message: 'Invitation cancelled successfully' };
  }
}
