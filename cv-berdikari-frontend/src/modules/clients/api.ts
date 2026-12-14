import api from '@/lib/api';
import type { Client } from './types';

export const getClients = async (): Promise<Client[]> => {
  const response = await api.get('/clients?limit=1000');
  return response.data.data;
};

export const getClient = async (id: string): Promise<Client> => {
  const response = await api.get(`/clients/${id}`);
  return response.data;
};

export const createClient = async (
  clientData: Partial<Client>,
): Promise<Client> => {
  const response = await api.post('/clients', clientData);
  return response.data;
};

export const updateClient = async (
  id: string,
  clientData: Partial<Client>,
): Promise<Client> => {
  const response = await api.patch(`/clients/${id}`, clientData);
  return response.data;
};

export const deleteClient = async (id: string): Promise<void> => {
  await api.delete(`/clients/${id}`);
};
