import { Controller, Post, Delete, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PushNotificationsService } from './push-notifications.service';
import { RegisterTokenDto } from './dto/register-token.dto';
import { UnregisterTokenDto } from './dto/unregister-token.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@ApiTags('Push Notifications')
@Controller('api/push-token')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PushNotificationsController {
  constructor(private pushNotificationsService: PushNotificationsService) {}

  @Post()
  @ApiOperation({ summary: 'Register push notification token' })
  @ApiResponse({ status: 200, description: 'Token registered successfully' })
  async registerToken(
    @GetUser() user: any,
    @Body() dto: RegisterTokenDto,
  ) {
    return this.pushNotificationsService.registerToken(user.id, dto);
  }

  @Delete()
  @ApiOperation({ summary: 'Unregister push notification token' })
  @ApiResponse({ status: 200, description: 'Token unregistered successfully' })
  async unregisterToken(
    @GetUser() user: any,
    @Body() dto: UnregisterTokenDto,
  ) {
    return this.pushNotificationsService.unregisterToken(user.id, dto.token);
  }
}
