import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  ParseUUIDPipe,
  DefaultValuePipe,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { PicksService } from "./picks.service";
import { PickActionDto } from "./dto/pick-action.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GetUser } from "../auth/get-user.decorator";

@ApiTags("AI Picks")
@Controller("api/picks")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PicksController {
  constructor(private picksService: PicksService) {}

  @Get()
  @ApiOperation({ summary: "Get AI picks filtered by success rate" })
  @ApiQuery({
    name: "minSuccessRate",
    required: false,
    type: Number,
    description: "Minimum success rate (default 65)",
  })
  @ApiResponse({ status: 200, description: "List of AI picks" })
  async getPicks(
    @GetUser() user: any,
    @Query("minSuccessRate", new DefaultValuePipe(65), ParseIntPipe)
    minSuccessRate: number,
  ) {
    return this.picksService.getPicks(user.id, minSuccessRate);
  }

  @Post(":id/action")
  @ApiOperation({ summary: "Save or skip a pick" })
  @ApiResponse({ status: 200, description: "Pick action recorded" })
  @ApiResponse({ status: 404, description: "Pick not found" })
  @ApiResponse({ status: 409, description: "Already acted on this pick" })
  async handlePickAction(
    @GetUser() user: any,
    @Param("id", ParseUUIDPipe) pickId: string,
    @Body() dto: PickActionDto,
  ) {
    return this.picksService.handlePickAction(user.id, pickId, dto.action);
  }
}
