export interface CartItem {
  sku: string;
  name: string;
  desc: string;
  cost: number;
  quantity: number;
  category: string;
  url: string;
  ext?: {
    nonReturnable?: boolean;
    hideInMSSP?: boolean;
  };
}