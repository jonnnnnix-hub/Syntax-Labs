import { ScannerService } from './scanner.service';
import { PushNotificationsService } from '../push-notifications/push-notifications.service';
export declare class ScannerController {
    private scannerService;
    private pushNotificationsService;
    private readonly logger;
    constructor(scannerService: ScannerService, pushNotificationsService: PushNotificationsService);
    runScan(): Promise<{
        success: boolean;
        totalScanned: number;
        setupsFound: number;
        highConfidence: number;
        picks: import("./scanner.service").ScannerResult[];
    }>;
    getStatus(): Promise<{
        status: string;
        scanUniverse: number;
        dataSources: {
            taapi: string;
            fmp: string;
            orats: string;
            unusualWhales: string;
            polygon: string;
            finnhub: string;
            stocktwits: string;
            fred: string;
            alphaVantage: string;
        };
        aiModel: string;
        minSuccessRate: number;
        pushNotificationThreshold: number;
    }>;
}
