export interface Tier {
  level: {
    name: string;
    benefits?: Array<{
      title: string;
      desc: string[];
      thumbnail: string;
    }>;
  };
  primary: boolean;
  policyId?: string;
}