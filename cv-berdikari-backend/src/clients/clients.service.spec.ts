import { BadRequestException } from '@nestjs/common';
import { ClientsService } from './clients.service';

describe('ClientsService', () => {
  const prismaMock = {
    client: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  let service: ClientsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ClientsService(prismaMock as any);
  });

  it('creates a client with the provided data', async () => {
    prismaMock.client.create.mockResolvedValue({ id: 'client-1' });

    await service.create({
      name: 'PT ABC',
      address: 'Semarang',
      npwp: '01.234.567.8-091.000',
    });

    expect(prismaMock.client.create).toHaveBeenCalledWith({
      data: {
        name: 'PT ABC',
        address: 'Semarang',
        npwp: '01.234.567.8-091.000',
      },
    });
  });

  it('returns paginated clients with branch counts', async () => {
    prismaMock.client.findMany.mockResolvedValue([{ id: 'client-1' }]);
    prismaMock.client.count.mockResolvedValue(1);

    const result = await service.findAll({ page: 1, limit: 10 });

    expect(result.total).toBe(1);
    expect(prismaMock.client.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 0,
        take: 10,
        include: { _count: { select: { branches: true } } },
      }),
    );
  });

  it('refuses to delete a client that still has branches', async () => {
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'client-1',
      _count: { branches: 2 },
    });

    await expect(service.remove('client-1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prismaMock.client.delete).not.toHaveBeenCalled();
  });

  it('deletes a client without branches', async () => {
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'client-1',
      _count: { branches: 0 },
    });
    prismaMock.client.delete.mockResolvedValue({ id: 'client-1' });

    await service.remove('client-1');

    expect(prismaMock.client.delete).toHaveBeenCalledWith({
      where: { id: 'client-1' },
    });
  });
});
