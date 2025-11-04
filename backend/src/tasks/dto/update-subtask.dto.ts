import { IsString, IsEnum, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSubTaskDto {
  @ApiProperty({ example: 'Implement JWT Strategy', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ example: 'Create and configure passport JWT strategy', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'user-id-uuid', required: false })
  @IsOptional()
  @IsString()
  assignedUserId?: string;

  @ApiProperty({
    example: 'IN_PROGRESS',
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

  @ApiProperty({ example: '2025-12-31T23:59:59.000Z', required: false })
  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

