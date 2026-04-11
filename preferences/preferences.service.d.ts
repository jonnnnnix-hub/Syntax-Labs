import { PrismaService } from '../prisma/prisma.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
export declare class PreferencesService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getPreferences(userId: string): Promise<{
        id: string;
        userId: string;
        defaultBroker: string | null;
        successRateThreshold: number;
        pushEnabled: boolean;
        newPicksNotify: boolean;
        portfolioAlertsNotify: boolean;
    }>;
    updatePreferences(userId: string, dto: UpdatePreferencesDto): Promise<{
        id: string;
        userId: string;
        defaultBroker: string | null;
        successRateThreshold: number;
        pushEnabled: boolean;
        newPicksNotify: boolean;
        portfolioAlertsNotify: boolean;
    }>;
}
