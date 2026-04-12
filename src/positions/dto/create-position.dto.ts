import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsInt,
  IsISO8601,
  IsUUID,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreatePositionDto {
  @ApiProperty({ example: "AAPL" })
  @IsString()
  @IsNotEmpty()
  ticker: string;

  @ApiProperty({ example: "Call" })
  @IsString()
  @IsNotEmpty()
  strategy: string;

  @ApiProperty({ example: 185 })
  @IsNumber()
  @IsNotEmpty()
  strikePrice: number;

  @ApiProperty({ example: "2026-05-15T00:00:00.000Z" })
  @IsISO8601()
  @IsNotEmpty()
  expiry: string;

  @ApiProperty({ example: 5.5 })
  @IsNumber()
  @IsNotEmpty()
  entryPrice: number;

  @ApiProperty({ example: 10 })
  @IsInt()
  @IsNotEmpty()
  quantity: number;

  @ApiPropertyOptional({ example: 4.0 })
  @IsNumber()
  @IsOptional()
  stopLoss?: number;

  @ApiPropertyOptional({ example: 8.0 })
  @IsNumber()
  @IsOptional()
  targetPrice?: number;

  @ApiPropertyOptional({ example: "Long call on earnings play" })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: "550e8400-e29b-41d4-a716-446655440000" })
  @IsUUID()
  @IsOptional()
  pickId?: string;
}
