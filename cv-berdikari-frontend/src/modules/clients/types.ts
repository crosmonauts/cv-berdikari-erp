export interface Client {
  id: string;
  name: string;
  address?: string | null;
  npwp?: string | null;
  createdAt?: string;
  _count?: {
    branches: number;
    orders?: number;
  };
}
