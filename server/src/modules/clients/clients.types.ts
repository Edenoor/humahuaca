export type Client = {
  id: number;
  name: string;
  cuit: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

export type ClientCreate = {
  name: string;
  cuit?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
};

export type ClientUpdate = Partial<ClientCreate>;
