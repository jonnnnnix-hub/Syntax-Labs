import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  Max,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdatePreferencesDto {
  @ApiPropertyOptional({ example: "Robinhood" })
  @IsString()
  @IsOptional()
  defaultBroker?: string;

  @ApiPropertyOptional({ example: 70, minimum: 50, maximum: 90 })
  @IsInt()
  @Min(50)
  @Max(90)
  @IsOptional()
  successRateThreshold?: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  pushEnabled?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  newPicksNotify?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  portfolioAlertsNotify?: boolean;
}
