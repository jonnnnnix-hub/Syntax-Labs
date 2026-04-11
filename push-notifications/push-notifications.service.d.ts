import { PrismaService } from '../prisma/prisma.service';
import { RegisterTokenDto } from './dto/register-token.dto';
export declare class PushNotificationsService {
    private prisma;
    private readonly logger;
    private expo;
    constructor(prisma: PrismaService);
    private initExpo;
    registerToken(userId: string, dto: RegisterTokenDto): Promise<{
        success: boolean;
    }>;
    unregisterToken(userId: string, token: string): Promise<{
        success: boolean;
    }>;
    sendHighConfidencePickNotifications(pickId: string): Promise<{
        success: boolean;
        notificationsSent: number;
    } | undefined>;
}
