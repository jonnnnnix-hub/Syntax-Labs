import { PushNotificationsService } from './push-notifications.service';
import { RegisterTokenDto } from './dto/register-token.dto';
import { UnregisterTokenDto } from './dto/unregister-token.dto';
export declare class PushNotificationsController {
    private pushNotificationsService;
    constructor(pushNotificationsService: PushNotificationsService);
    registerToken(user: any, dto: RegisterTokenDto): Promise<{
        success: boolean;
    }>;
    unregisterToken(user: any, dto: UnregisterTokenDto): Promise<{
        success: boolean;
    }>;
}
