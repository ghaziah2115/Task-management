import { IsString, IsEnum, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSubTaskDto {
  @ApiProperty({ example: 'Implement JWT Strategy' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Create and configure passport JWT strategy' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'task-id-uuid' })
  @IsString()
  taskId: string;

  @ApiProperty({ example: 'user-id-uuid' })
  @IsString()
  assignedUserId: string;

  @ApiProperty({
    example: 'PENDING',
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

  @ApiProperty({ example: '2025-12-31T23:59:59.000Z' })
  @IsDateString()
  dueDate: string;
}

