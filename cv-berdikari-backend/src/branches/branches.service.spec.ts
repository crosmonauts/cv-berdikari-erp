import { BranchesService } from './branches.service';

describe('BranchesService', () => {
  const prismaMock = {
    branch: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  let service: BranchesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BranchesService(prismaMock as any);
  });

  it('creates a branch under a client', async () => {
    prismaMock.branch.create.mockResolvedValue({ id: 'branch-1' });

    await service.create({
      branchCode: 'ABC-01',
      name: 'Toko ABC',
      address: 'Semarang',
      clientId: 'client-1',
    });

    expect(prismaMock.branch.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        clientId: 'client-1',
      }),
    });
  });

  it('includes the client when listing branches', async () => {
    prismaMock.branch.findMany.mockResolvedValue([]);
    prismaMock.branch.count.mockResolvedValue(0);

    await service.findAll({ page: 1, limit: 10 });

    expect(prismaMock.branch.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: { region: true, client: true },
      }),
    );
  });
});
