import { PrismaService } from '../prisma/prisma.service';
export interface TrackEventDto {
    eventType: string;
    userId?: string;
    properties?: Record<string, any>;
    metadata?: {
        platform?: 'ios' | 'android' | 'web';
        appVersion?: string;
        deviceId?: string;
        sessionId?: string;
    };
}
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    trackEvent(dto: TrackEventDto): Promise<void>;
    getEventStats(days?: number): Promise<{
        eventType: string;
        count: number;
    }[]>;
    getUserEngagement(days?: number): Promise<{
        dailyActiveUsers: number;
        monthlyActiveUsers: number;
        eventsOverTime: {
            date: Date;
            count: number;
        }[];
    }>;
    getPlatformBreakdown(days?: number): Promise<{
        platform: string;
        count: number;
    }[]>;
}
