import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { ClientsModule } from './clients/clients.module';
import { BranchesModule } from './branches/branches.module';
import { OrderItemsModule } from './order-items/order-items.module';
import { InvoicesModule } from './invoices/invoices.module';
import { TaxReportsModule } from './tax-reports/tax-reports.module';
import { ProductCategoriesModule } from './product-categories/product-categories.module';
import { OrdersModule } from './orders/orders.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuthModule } from './auth/auth.module';
import { RegionsModule } from './regions/regions.module';
import { UsersModule } from './users/users.module';
import { ReceiptsModule } from './receipts/receipts.module';
import { SystemConfigModule } from './system-config/system-config.module';
import { NsfpPoolModule } from './nsfp-pool/nsfp-pool.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 30,
      },
    ]),
    PrismaModule,
    ProductsModule,
    ClientsModule,
    BranchesModule,
    OrderItemsModule,
    InvoicesModule,
    TaxReportsModule,
    ProductCategoriesModule,
    OrdersModule,
    ShipmentsModule,
    DashboardModule,
    AuthModule,
    RegionsModule,
    UsersModule,
    ReceiptsModule,
    SystemConfigModule,
    NsfpPoolModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
