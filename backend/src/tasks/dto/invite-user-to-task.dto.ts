import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteUserToTaskDto {
  @ApiProperty({ example: 'task-id-uuid' })
  @IsString()
  taskId: string;

  @ApiProperty({ example: 'user-id-uuid' })
  @IsString()
  receiverId: string;
}

