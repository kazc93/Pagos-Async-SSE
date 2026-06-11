import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
 
import { PaymentProcessor } from './payment.processor';
import { Payment } from '../payments/entities/payment.entity';
import { PaymentEvent } from '../payments/entities/payment-event.entity';
import {PaymentsModule } from '../payments/payments.module';
 
@Module({
  imports: [TypeOrmModule.forFeature([Payment, PaymentEvent]),
  PaymentsModule
],
  providers: [PaymentProcessor],
})
export class WorkerModule {}
 