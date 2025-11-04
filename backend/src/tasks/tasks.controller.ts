import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { InviteUserDto } from './dto/invite-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('tasks')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  create(@Body() createTaskDto: CreateTaskDto, @CurrentUser() user: any) {
    return this.tasksService.create(createTaskDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all accessible tasks' })
  findAll(@CurrentUser() user: any) {
    return this.tasksService.findAll(user.userId, user.role);
  }

  @Get('my-tasks')
  @ApiOperation({ summary: 'Get my tasks (created or assigned)' })
  getMyTasks(@CurrentUser() user: any) {
    return this.tasksService.getMyTasks(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by id' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.tasksService.findOne(id, user.userId, user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task' })
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.update(id, updateTaskDto, user.userId, user.role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete task' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.tasksService.remove(id, user.userId, user.role);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Directly assign users to task (no invitation)' })
  assignUsers(
    @Param('id') id: string,
    @Body() inviteUserDto: InviteUserDto,
    @CurrentUser() user: any,
  ) {
    return this.tasksService.inviteUsers(
      id,
      inviteUserDto.userIds,
      user.userId,
      user.role,
    );
  }
}

