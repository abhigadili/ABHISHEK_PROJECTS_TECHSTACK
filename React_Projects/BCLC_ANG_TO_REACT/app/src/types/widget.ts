import { Member } from './member';

export interface Widget {
  data: {
    member?: Member;
    bestOffers?: any[];
    repricedTicket?: any;
    streakProgress?: any;
    rdBalances?: Record<string, number>;
  };
  error?: string;
}