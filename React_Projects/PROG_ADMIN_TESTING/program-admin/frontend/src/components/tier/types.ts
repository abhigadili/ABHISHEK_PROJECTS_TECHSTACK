
export interface TierLevel {
  id: string;
  name: string;
  level: number;
  threshold: number;
  benefits: string[];
  color: string;
  expiryWarningDays: number;
  expiryUnit: string;
  expiryValue: number;
  expirySnapTo: string;
  isDefault: boolean;
  levelNumber?: number;
}