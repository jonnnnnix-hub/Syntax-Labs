import {
  Controller,
  Get,
  Delete,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { WatchlistService } from "./watchlist.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { GetUser } from "../auth/get-user.decorator";

@ApiTags("Watchlist")
@Controller("api/watchlist")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WatchlistController {
  constructor(private watchlistService: WatchlistService) {}

  @Get()
  @ApiOperation({ summary: "Get user watchlist" })
  @ApiResponse({ status: 200, description: "List of saved picks" })
  async getWatchlist(@GetUser() user: any) {
    return this.watchlistService.getWatchlist(user.id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Remove pick from watchlist" })
  @ApiResponse({ status: 200, description: "Pick removed from watchlist" })
  @ApiResponse({ status: 404, description: "Watchlist item not found" })
  async removeFromWatchlist(
    @GetUser() user: any,
    @Param("id", ParseUUIDPipe) watchlistItemId: string,
  ) {
    return this.watchlistService.removeFromWatchlist(user.id, watchlistItemId);
  }
}
