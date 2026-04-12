import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { PositionsService } from "./positions.service";
import { CreatePositionDto } from "./dto/create-position.dto";
import { UpdatePositionDto } from "./dto/update-position.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GetUser } from "../auth/get-user.decorator";

@ApiTags("Positions")
@Controller("api/positions")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PositionsController {
  constructor(private positionsService: PositionsService) {}

  @Get()
  @ApiOperation({ summary: "Get user positions" })
  @ApiQuery({
    name: "status",
    required: false,
    enum: ["active", "closed"],
    description: "Filter by position status",
  })
  @ApiResponse({ status: 200, description: "List of positions" })
  async getPositions(
    @GetUser() user: any,
    @Query("status") status?: "active" | "closed",
  ) {
    return this.positionsService.getPositions(user.id, status);
  }

  @Post()
  @ApiOperation({ summary: "Create new position" })
  @ApiResponse({ status: 201, description: "Position created" })
  async createPosition(@GetUser() user: any, @Body() dto: CreatePositionDto) {
    return this.positionsService.createPosition(user.id, dto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get single position" })
  @ApiResponse({ status: 200, description: "Position details" })
  @ApiResponse({ status: 404, description: "Position not found" })
  async getPosition(
    @GetUser() user: any,
    @Param("id", ParseUUIDPipe) positionId: string,
  ) {
    return this.positionsService.getPosition(user.id, positionId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update position" })
  @ApiResponse({ status: 200, description: "Position updated" })
  @ApiResponse({ status: 404, description: "Position not found" })
  async updatePosition(
    @GetUser() user: any,
    @Param("id", ParseUUIDPipe) positionId: string,
    @Body() dto: UpdatePositionDto,
  ) {
    return this.positionsService.updatePosition(user.id, positionId, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete position" })
  @ApiResponse({ status: 200, description: "Position deleted" })
  @ApiResponse({ status: 404, description: "Position not found" })
  async deletePosition(
    @GetUser() user: any,
    @Param("id", ParseUUIDPipe) positionId: string,
  ) {
    return this.positionsService.deletePosition(user.id, positionId);
  }
}
