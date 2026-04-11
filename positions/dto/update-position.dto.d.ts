export declare class UpdatePositionDto {
    exitPrice?: number;
    status?: 'active' | 'closed';
    stopLoss?: number;
    targetPrice?: number;
    notes?: string;
    checkEntry?: boolean;
    checkStopLoss?: boolean;
    checkTarget?: boolean;
}
