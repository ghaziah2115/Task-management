import { IsString, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteUserDto {
  @ApiProperty({ 
    example: ['user-id-1', 'user-id-2'], 
    type: [String],
    description: 'Array of user IDs to invite to the task'
  })
  @IsArray()
  @IsString({ each: true })
  userIds: string[];
}

