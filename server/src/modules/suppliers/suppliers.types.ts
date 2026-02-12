export type Supplier = {
  id: number;
  name: string;
  cuit: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

export type SupplierCreate = {
  name: string;
  cuit?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
};

export type SupplierUpdate = {
  name?: string;
  cuit?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
};
