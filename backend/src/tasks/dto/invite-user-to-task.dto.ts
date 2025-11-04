import { IsString, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteUserToTaskDto {
  @ApiProperty({ example: 'task-id-uuid' })
  @IsString()
  taskId: string;

  @ApiProperty({ example: 'user-id-uuid', required: false })
  @IsOptional()
  @IsString()
  receiverId?: string;

  @ApiProperty({ example: 'user@example.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;
}
