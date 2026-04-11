import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PickActionDto {
  @ApiProperty({ example: 'save', enum: ['save', 'skip'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['save', 'skip'])
  action: 'save' | 'skip';
}
