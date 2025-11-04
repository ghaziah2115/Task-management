import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InvitationsService } from './invitations.service';
import { InviteUserToTaskDto } from './dto/invite-user-to-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('invitations')
@Controller('invitations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post()
  @ApiOperation({ summary: 'Send task invitation to a user (by ID or email)' })
  inviteUser(@Body() inviteDto: InviteUserToTaskDto, @CurrentUser() user: any) {
    return this.invitationsService.inviteUser(
      inviteDto.taskId,
      inviteDto.receiverId,
      inviteDto.email,
      user.userId,
      user.role,
    );
  }

  @Get('accept/:token')
  @ApiOperation({ summary: 'Accept invitation via email token (for new users)' })
  acceptByToken(@Param('token') token: string, @CurrentUser() user: any) {
    return this.invitationsService.acceptInvitationByToken(token, user.userId);
  }

  @Get('my-invitations')
  @ApiOperation({ summary: 'Get my pending invitations' })
  getMyInvitations(@CurrentUser() user: any) {
    return this.invitationsService.getMyInvitations(user.userId);
  }

  @Get('sent')
  @ApiOperation({ summary: 'Get invitations I sent' })
  getSentInvitations(@CurrentUser() user: any) {
    return this.invitationsService.getSentInvitations(user.userId);
  }

  @Get('task/:taskId')
  @ApiOperation({ summary: 'Get all invitations for a task' })
  getTaskInvitations(@Param('taskId') taskId: string, @CurrentUser() user: any) {
    return this.invitationsService.getTaskInvitations(
      taskId,
      user.userId,
      user.role,
    );
  }

  @Patch(':id/accept')
  @ApiOperation({ summary: 'Accept task invitation' })
  acceptInvitation(@Param('id') id: string, @CurrentUser() user: any) {
    return this.invitationsService.acceptInvitation(id, user.userId);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject task invitation' })
  rejectInvitation(@Param('id') id: string, @CurrentUser() user: any) {
    return this.invitationsService.rejectInvitation(id, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel invitation (sender/creator only)' })
  cancelInvitation(@Param('id') id: string, @CurrentUser() user: any) {
    return this.invitationsService.cancelInvitation(id, user.userId, user.role);
  }
}

