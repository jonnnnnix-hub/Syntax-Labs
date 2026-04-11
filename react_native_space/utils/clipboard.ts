import * as Clipboard from 'expo-clipboard';
import { Pick } from '../types';

export const copyTradeDetails = async (pick: Pick): Promise<void> => {
  const details = `Syntax AI Trade Alert\n\nTicker: ${pick.ticker}\nStrategy: ${pick.strategy}\nStrike: $${pick.strikePrice}\nExpiry: ${new Date(pick.expiry).toLocaleDateString()}\nEntry: $${pick.entryPrice}\nTarget: $${pick.targetPrice}\nStop Loss: $${pick.stopLoss}\nAI Score: ${pick.aiScore}/100\nSuccess Rate: ${pick.successRate}%`;
  
  await Clipboard.setStringAsync(details);
};

export const copyPositionDetails = async (position: any): Promise<void> => {
  const details = `Position: ${position.ticker}\nStrategy: ${position.strategy}\nEntry: $${position.entryPrice}\nQuantity: ${position.quantity}\nP&L: $${position.pnl ?? 0}`;
  
  await Clipboard.setStringAsync(details);
};
