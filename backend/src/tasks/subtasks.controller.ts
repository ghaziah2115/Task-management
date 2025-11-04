import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SubTasksService } from './subtasks.service';
import { CreateSubTaskDto } from './dto/create-subtask.dto';
import { UpdateSubTaskDto } from './dto/update-subtask.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('subtasks')
@Controller('subtasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SubTasksController {
  constructor(private readonly subTasksService: SubTasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new subtask' })
  create(@Body() createSubTaskDto: CreateSubTaskDto, @CurrentUser() user: any) {
    return this.subTasksService.create(createSubTaskDto, user.userId, user.role);
  }

  @Get()
  @ApiOperation({ summary: 'Get subtasks by task ID' })
  findAll(@Query('taskId') taskId: string, @CurrentUser() user: any) {
    return this.subTasksService.findAll(taskId, user.userId, user.role);
  }

  @Get('my-subtasks')
  @ApiOperation({ summary: 'Get my assigned subtasks' })
  getMySubTasks(@CurrentUser() user: any) {
    return this.subTasksService.getMySubTasks(user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get subtask by id' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.subTasksService.findOne(id, user.userId, user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update subtask' })
  update(
    @Param('id') id: string,
    @Body() updateSubTaskDto: UpdateSubTaskDto,
    @CurrentUser() user: any,
  ) {
    return this.subTasksService.update(
      id,
      updateSubTaskDto,
      user.userId,
      user.role,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete subtask' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.subTasksService.remove(id, user.userId, user.role);
  }
}

