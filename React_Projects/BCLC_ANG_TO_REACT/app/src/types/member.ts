export interface Member {
  _id: string;
  loyaltyId: string;
  firstName: string;
  lastName: string;
  email: string;
  enrollDate: string;
  tiers: Array<{
    level: {
      name: string;
    };
    primary: boolean;
  }>;
  purses: Array<{
    name: string;
    availBalance: number;
  }>;
}