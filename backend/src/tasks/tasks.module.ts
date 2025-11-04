import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { SubTasksService } from './subtasks.service';
import { SubTasksController } from './subtasks.controller';
import { InvitationsService } from './invitations.service';
import { InvitationsController } from './invitations.controller';
import { NotificationsModule } from '../notifications/notifications.module';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [NotificationsModule, MailModule],
  controllers: [TasksController, SubTasksController, InvitationsController],
  providers: [TasksService, SubTasksService, InvitationsService],
  exports: [TasksService, SubTasksService, InvitationsService],
})
export class TasksModule {}

