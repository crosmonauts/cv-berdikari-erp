import { BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  const tx = {
    branch: {
      findUnique: jest.fn(),
    },
    purchaseOrder: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  const prismaMock = {
    $transaction: jest.fn((callback: any) => callback(tx)),
    purchaseOrder: {
      findUnique: jest.fn(),
    },
  };

  let service: OrdersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new OrdersService(prismaMock as any);
  });

  it('stores the client from the selected branch on the PO', async () => {
    tx.branch.findUnique.mockResolvedValue({
      regionId: 'region-1',
      clientId: 'client-1',
    });
    tx.purchaseOrder.create.mockResolvedValue({ id: 'order-1' });

    await service.create({
      poNumber: 'PO-001',
      branchId: 'branch-1',
      items: [],
    });

    expect(tx.purchaseOrder.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        branchId: 'branch-1',
        clientId: 'client-1',
      }),
    });
  });

  it('rejects a PO when the branch does not exist', async () => {
    tx.branch.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        poNumber: 'PO-002',
        branchId: 'branch-x',
        items: [],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('includes the client when loading a PO', async () => {
    prismaMock.purchaseOrder.findUnique.mockResolvedValue({
      id: 'order-1',
    });

    await service.findOne('order-1');

    expect(prismaMock.purchaseOrder.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.objectContaining({
          client: true,
        }),
      }),
    );
  });
});
