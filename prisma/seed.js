"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Starting seed...');
    const hashedPassword = await bcrypt.hash('johndoe123', 10);
    const testUser = await prisma.user.upsert({
        where: { email: 'john@doe.com' },
        update: {},
        create: {
            email: 'john@doe.com',
            password: hashedPassword,
            name: 'John Doe',
            preferences: {
                create: {
                    successRateThreshold: 65,
                    pushEnabled: true,
                    newPicksNotify: true,
                    portfolioAlertsNotify: true,
                },
            },
        },
    });
    console.log('Test user created:', testUser.email);
    const samplePicks = [
        { ticker: 'AAPL', strategy: 'Call', strikePrice: 185, expiry: new Date('2026-05-15'), entryPrice: 5.50, targetPrice: 8.00, stopLoss: 4.00, aiScore: 85, successRate: 78 },
        { ticker: 'TSLA', strategy: 'Put', strikePrice: 240, expiry: new Date('2026-05-20'), entryPrice: 7.20, targetPrice: 11.00, stopLoss: 5.50, aiScore: 82, successRate: 72 },
        { ticker: 'NVDA', strategy: 'Call Spread', strikePrice: 450, expiry: new Date('2026-06-10'), entryPrice: 6.80, targetPrice: 10.50, stopLoss: 4.80, aiScore: 90, successRate: 85 },
        { ticker: 'SPY', strategy: 'Iron Condor', strikePrice: 520, expiry: new Date('2026-05-22'), entryPrice: 4.30, targetPrice: 6.50, stopLoss: 3.20, aiScore: 75, successRate: 68 },
        { ticker: 'QQQ', strategy: 'Call', strikePrice: 380, expiry: new Date('2026-06-05'), entryPrice: 8.90, targetPrice: 13.00, stopLoss: 6.50, aiScore: 88, successRate: 80 },
        { ticker: 'AMZN', strategy: 'Put', strikePrice: 175, expiry: new Date('2026-05-18'), entryPrice: 4.80, targetPrice: 7.20, stopLoss: 3.50, aiScore: 70, successRate: 65 },
        { ticker: 'META', strategy: 'Call', strikePrice: 495, expiry: new Date('2026-06-12'), entryPrice: 9.20, targetPrice: 14.00, stopLoss: 7.00, aiScore: 92, successRate: 87 },
        { ticker: 'MSFT', strategy: 'Call Spread', strikePrice: 420, expiry: new Date('2026-05-25'), entryPrice: 5.60, targetPrice: 8.80, stopLoss: 4.20, aiScore: 84, successRate: 76 },
        { ticker: 'GOOGL', strategy: 'Put', strikePrice: 145, expiry: new Date('2026-06-08'), entryPrice: 6.40, targetPrice: 9.50, stopLoss: 4.80, aiScore: 79, successRate: 71 },
        { ticker: 'AMD', strategy: 'Call', strikePrice: 165, expiry: new Date('2026-05-28'), entryPrice: 7.80, targetPrice: 11.50, stopLoss: 5.80, aiScore: 86, successRate: 79 },
        { ticker: 'AAPL', strategy: 'Put Spread', strikePrice: 180, expiry: new Date('2026-06-15'), entryPrice: 3.90, targetPrice: 6.20, stopLoss: 2.80, aiScore: 73, successRate: 67 },
        { ticker: 'TSLA', strategy: 'Call', strikePrice: 260, expiry: new Date('2026-05-30'), entryPrice: 11.20, targetPrice: 17.00, stopLoss: 8.50, aiScore: 81, successRate: 74 },
        { ticker: 'NVDA', strategy: 'Put', strikePrice: 440, expiry: new Date('2026-06-20'), entryPrice: 8.50, targetPrice: 12.80, stopLoss: 6.30, aiScore: 89, successRate: 83 },
        { ticker: 'SPY', strategy: 'Call', strikePrice: 530, expiry: new Date('2026-06-02'), entryPrice: 5.20, targetPrice: 7.90, stopLoss: 3.90, aiScore: 76, successRate: 69 },
        { ticker: 'QQQ', strategy: 'Iron Condor', strikePrice: 390, expiry: new Date('2026-06-18'), entryPrice: 3.80, targetPrice: 5.70, stopLoss: 2.80, aiScore: 71, successRate: 64 },
        { ticker: 'AMZN', strategy: 'Call', strikePrice: 182, expiry: new Date('2026-05-27'), entryPrice: 6.90, targetPrice: 10.20, stopLoss: 5.20, aiScore: 85, successRate: 77 },
        { ticker: 'META', strategy: 'Put Spread', strikePrice: 485, expiry: new Date('2026-06-25'), entryPrice: 4.50, targetPrice: 6.90, stopLoss: 3.30, aiScore: 78, successRate: 70 },
        { ticker: 'MSFT', strategy: 'Call', strikePrice: 430, expiry: new Date('2026-06-07'), entryPrice: 7.40, targetPrice: 11.00, stopLoss: 5.50, aiScore: 87, successRate: 81 },
        { ticker: 'GOOGL', strategy: 'Call Spread', strikePrice: 150, expiry: new Date('2026-06-14'), entryPrice: 5.90, targetPrice: 9.00, stopLoss: 4.40, aiScore: 83, successRate: 75 },
        { ticker: 'AMD', strategy: 'Put', strikePrice: 160, expiry: new Date('2026-06-22'), entryPrice: 6.60, targetPrice: 9.80, stopLoss: 4.90, aiScore: 80, successRate: 73 },
        { ticker: 'AAPL', strategy: 'Iron Condor', strikePrice: 190, expiry: new Date('2026-05-21'), entryPrice: 2.90, targetPrice: 4.50, stopLoss: 2.10, aiScore: 68, successRate: 61 },
        { ticker: 'TSLA', strategy: 'Call Spread', strikePrice: 250, expiry: new Date('2026-06-11'), entryPrice: 8.30, targetPrice: 12.50, stopLoss: 6.20, aiScore: 84, successRate: 76 },
        { ticker: 'NVDA', strategy: 'Call', strikePrice: 460, expiry: new Date('2026-05-24'), entryPrice: 10.80, targetPrice: 16.20, stopLoss: 8.10, aiScore: 93, successRate: 88 },
        { ticker: 'SPY', strategy: 'Put Spread', strikePrice: 515, expiry: new Date('2026-06-16'), entryPrice: 3.40, targetPrice: 5.30, stopLoss: 2.50, aiScore: 72, successRate: 66 },
        { ticker: 'QQQ', strategy: 'Call Spread', strikePrice: 385, expiry: new Date('2026-05-29'), entryPrice: 6.20, targetPrice: 9.40, stopLoss: 4.60, aiScore: 86, successRate: 78 },
        { ticker: 'AMZN', strategy: 'Iron Condor', strikePrice: 180, expiry: new Date('2026-06-19'), entryPrice: 3.50, targetPrice: 5.40, stopLoss: 2.60, aiScore: 74, successRate: 67 },
        { ticker: 'META', strategy: 'Call', strikePrice: 505, expiry: new Date('2026-06-03'), entryPrice: 11.50, targetPrice: 17.30, stopLoss: 8.70, aiScore: 91, successRate: 86 },
        { ticker: 'MSFT', strategy: 'Put', strikePrice: 415, expiry: new Date('2026-06-21'), entryPrice: 5.80, targetPrice: 8.70, stopLoss: 4.30, aiScore: 77, successRate: 70 },
        { ticker: 'GOOGL', strategy: 'Call', strikePrice: 152, expiry: new Date('2026-05-26'), entryPrice: 8.60, targetPrice: 12.90, stopLoss: 6.40, aiScore: 88, successRate: 82 },
        { ticker: 'AMD', strategy: 'Call Spread', strikePrice: 170, expiry: new Date('2026-06-13'), entryPrice: 7.10, targetPrice: 10.70, stopLoss: 5.30, aiScore: 82, successRate: 75 },
    ];
    const existingPicksCount = await prisma.pick.count();
    if (existingPicksCount === 0) {
        for (const pickData of samplePicks) {
            await prisma.pick.create({
                data: pickData,
            });
        }
        console.log(`Seeded ${samplePicks.length} AI picks`);
    }
    else {
        console.log(`Picks already exist (${existingPicksCount} picks), skipping pick seeding`);
    }
    console.log('Seed completed successfully!');
}
main()
    .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map