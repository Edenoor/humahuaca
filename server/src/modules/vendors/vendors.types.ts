export type Vendor = {
  id: number;
  first_name: string;
  last_name: string;
  commission_pct: string; // NUMERIC -> string
  active: boolean;
  created_at: string;
};

export type VendorCreate = {
  first_name: string;
  last_name: string;
  commission_pct?: number;
  active?: boolean;
};

export type VendorUpdate = Partial<VendorCreate>;
