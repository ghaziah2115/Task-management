import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNotificationDto {
  @ApiProperty({ example: 'user-id-uuid' })
  @IsString()
  userId: string;

  @ApiProperty({ example: 'You have been assigned to a new task' })
  @IsString()
  message: string;
}

