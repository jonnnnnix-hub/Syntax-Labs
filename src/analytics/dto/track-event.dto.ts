import { IsString, IsOptional, IsObject, MaxLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class TrackEventDto {
  @ApiProperty()
  @IsString()
  @MaxLength(100)
  eventType: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  properties?: Record<string, any>;
}
