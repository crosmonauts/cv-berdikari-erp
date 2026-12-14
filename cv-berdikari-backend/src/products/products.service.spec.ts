import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  const batch = {
    id: 'batch-1',
    productId: 'product-1',
    purchasePrice: 1000,
    initialQuantity: 10,
    currentQuantity: 7,
  };

  const tx = {
    stockBatch: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  };

  const prismaMock = {
    $transaction: jest.fn((callback: any) => callback(tx)),
  };

  let service: ProductsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ProductsService(prismaMock as any);
  });

  it('adjusts initial quantity by the current quantity delta', async () => {
    tx.stockBatch.findFirst.mockResolvedValue(batch);
    tx.stockBatch.update.mockResolvedValue({
      ...batch,
      currentQuantity: 5,
      initialQuantity: 8,
    });

    await service.updateStockBatch('product-1', 'batch-1', {
      currentQuantity: 5,
    });

    expect(tx.stockBatch.update).toHaveBeenCalledWith({
      where: { id: 'batch-1' },
      data: { currentQuantity: 5, initialQuantity: 8 },
    });
  });

  it('updates only the purchase price when quantity is omitted', async () => {
    tx.stockBatch.findFirst.mockResolvedValue(batch);
    tx.stockBatch.update.mockResolvedValue({ ...batch, purchasePrice: 1500 });

    await service.updateStockBatch('product-1', 'batch-1', {
      purchasePrice: 1500,
    });

    expect(tx.stockBatch.update).toHaveBeenCalledWith({
      where: { id: 'batch-1' },
      data: { purchasePrice: 1500 },
    });
  });

  it('rejects a batch that is not part of the product', async () => {
    tx.stockBatch.findFirst.mockResolvedValue(null);

    await expect(
      service.updateStockBatch('product-1', 'batch-x', {
        currentQuantity: 5,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects a negative current quantity', async () => {
    tx.stockBatch.findFirst.mockResolvedValue(batch);

    await expect(
      service.updateStockBatch('product-1', 'batch-1', {
        currentQuantity: -1,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
