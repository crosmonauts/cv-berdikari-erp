import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async create(createClientDto: CreateClientDto) {
    return this.prisma.client.create({
      data: {
        name: createClientDto.name,
        address: createClientDto.address ?? null,
        npwp: createClientDto.npwp ?? null,
      },
    });
  }

  async findAll(query: PaginationQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.client.findMany({
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { branches: true } },
        },
      }),
      this.prisma.client.count(),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        _count: { select: { branches: true } },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client dengan ID ${id} tidak ditemukan`);
    }

    return client;
  }

  async update(id: string, updateClientDto: UpdateClientDto) {
    await this.findOne(id);

    return this.prisma.client.update({
      where: { id },
      data: {
        name: updateClientDto.name,
        address:
          updateClientDto.address === undefined
            ? undefined
            : updateClientDto.address || null,
        npwp:
          updateClientDto.npwp === undefined
            ? undefined
            : updateClientDto.npwp || null,
      },
    });
  }

  async remove(id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        _count: { select: { branches: true, orders: true } },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client dengan ID ${id} tidak ditemukan`);
    }

    if (client._count.branches > 0 || client._count.orders > 0) {
      throw new BadRequestException(
        'Client tidak bisa dihapus karena masih memiliki cabang atau riwayat PO.',
      );
    }

    return this.prisma.client.delete({
      where: { id },
    });
  }
}
