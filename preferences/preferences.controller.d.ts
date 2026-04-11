import { PreferencesService } from './preferences.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
export declare class PreferencesController {
    private preferencesService;
    constructor(preferencesService: PreferencesService);
    getPreferences(user: any): Promise<{
        id: string;
        userId: string;
        defaultBroker: string | null;
        successRateThreshold: number;
        pushEnabled: boolean;
        newPicksNotify: boolean;
        portfolioAlertsNotify: boolean;
    }>;
    updatePreferences(user: any, dto: UpdatePreferencesDto): Promise<{
        id: string;
        userId: string;
        defaultBroker: string | null;
        successRateThreshold: number;
        pushEnabled: boolean;
        newPicksNotify: boolean;
        portfolioAlertsNotify: boolean;
    }>;
}
