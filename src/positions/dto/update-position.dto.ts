import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  IsBoolean,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdatePositionDto {
  @ApiPropertyOptional({ example: 7.5 })
  @IsNumber()
  @IsOptional()
  exitPrice?: number;

  @ApiPropertyOptional({ example: "active", enum: ["active", "closed"] })
  @IsString()
  @IsOptional()
  @IsIn(["active", "closed"])
  status?: "active" | "closed";

  @ApiPropertyOptional({ example: 4.5 })
  @IsNumber()
  @IsOptional()
  stopLoss?: number;

  @ApiPropertyOptional({ example: 9.0 })
  @IsNumber()
  @IsOptional()
  targetPrice?: number;

  @ApiPropertyOptional({ example: "Updated trade notes" })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  checkEntry?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  checkStopLoss?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  checkTarget?: boolean;
}
