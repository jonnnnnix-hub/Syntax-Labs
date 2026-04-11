export declare class CreatePositionDto {
    ticker: string;
    strategy: string;
    strikePrice: number;
    expiry: string;
    entryPrice: number;
    quantity: number;
    stopLoss?: number;
    targetPrice?: number;
    notes?: string;
    pickId?: string;
}
