import { IsString, IsEnum, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ example: 'Build Authentication System' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Implement JWT-based authentication with refresh tokens' })
  @IsString()
  description: string;

  @ApiProperty({ 
    example: 'PENDING', 
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED'],
    required: false 
  })
  @IsOptional()
  @IsEnum(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

  @ApiProperty({ 
    example: ['user-id-1', 'user-id-2'], 
    type: [String],
    required: false 
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  assignedUserIds?: string[];
}

