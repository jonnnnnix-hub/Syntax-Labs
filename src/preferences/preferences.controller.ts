import { Controller, Get, Patch, Body, UseGuards } from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { PreferencesService } from "./preferences.service";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GetUser } from "../auth/get-user.decorator";

@ApiTags("User Preferences")
@Controller("api/preferences")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PreferencesController {
  constructor(private preferencesService: PreferencesService) {}

  @Get()
  @ApiOperation({ summary: "Get user preferences" })
  @ApiResponse({ status: 200, description: "User preferences retrieved" })
  async getPreferences(@GetUser() user: any) {
    return this.preferencesService.getPreferences(user.id);
  }

  @Patch()
  @ApiOperation({ summary: "Update user preferences" })
  @ApiResponse({ status: 200, description: "Preferences updated" })
  async updatePreferences(
    @GetUser() user: any,
    @Body() dto: UpdatePreferencesDto,
  ) {
    return this.preferencesService.updatePreferences(user.id, dto);
  }
}
