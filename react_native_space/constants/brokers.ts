export interface Broker {
  id: string;
  name: string;
  deepLink: (ticker: string) => string;
  webUrl: (ticker: string) => string;
}

export const BROKERS: Broker[] = [
  {
    id: 'robinhood',
    name: 'Robinhood',
    deepLink: (ticker) => `robinhood://stocks/${ticker}`,
    webUrl: (ticker) => `https://robinhood.com/stocks/${ticker}`,
  },
  {
    id: 'tdameritrade',
    name: 'TD Ameritrade',
    deepLink: (ticker) => `tdameritrade://trade/${ticker}`,
    webUrl: (ticker) => `https://invest.tdameritrade.com/trade/${ticker}`,
  },
  {
    id: 'webull',
    name: 'Webull',
    deepLink: (ticker) => `webull://stock/${ticker}`,
    webUrl: (ticker) => `https://www.webull.com/quote/us/${ticker}`,
  },
  {
    id: 'etrade',
    name: 'E*TRADE',
    deepLink: (ticker) => `etrade://trade/${ticker}`,
    webUrl: (ticker) => `https://us.etrade.com/trade/${ticker}`,
  },
  {
    id: 'ibkr',
    name: 'Interactive Brokers',
    deepLink: (ticker) => `ibkr://trade/${ticker}`,
    webUrl: (ticker) => `https://www.interactivebrokers.com/trade/${ticker}`,
  },
  {
    id: 'fidelity',
    name: 'Fidelity',
    deepLink: (ticker) => `fidelity://trade/${ticker}`,
    webUrl: (ticker) => `https://digital.fidelity.com/prgw/digital/trade-stocks/${ticker}`,
  },
  {
    id: 'schwab',
    name: 'Charles Schwab',
    deepLink: (ticker) => `schwab://trade/${ticker}`,
    webUrl: (ticker) => `https://client.schwab.com/Trade/Equity/Summary.aspx?symbol=${ticker}`,
  },
  {
    id: 'tastytrade',
    name: 'Tastytrade',
    deepLink: (ticker) => `tastytrade://trade/${ticker}`,
    webUrl: (ticker) => `https://trade.tastyworks.com/#/trade/${ticker}`,
  },
  {
    id: 'tradestation',
    name: 'TradeStation',
    deepLink: (ticker) => `tradestation://trade/${ticker}`,
    webUrl: (ticker) => `https://www.tradestation.com/trading/trade/${ticker}`,
  },
];
