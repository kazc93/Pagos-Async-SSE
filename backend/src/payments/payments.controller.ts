import {
  Body,
  Controller,
 //importo el servicio Sse y message event
  Sse,
  MessageEvent, 
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
 
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
// importamos observable y map
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
 
@Controller('payments')
export class PaymentsController {
  
  //escuchamos el canal de comunicacion
  @Sse('status-updates')
  sendRealTimeUpdates(): Observable<MessageEvent> {
    return this.paymentsService.paymentStatus$.pipe(
      map((paymentData) => ({
        data: paymentData,
      }) as MessageEvent),
    );
  }
  constructor(private readonly paymentsService: PaymentsService) {}
 
  @Post()
  create(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.create(createPaymentDto);
  }
 
  @Get()
  findAll() {
    return this.paymentsService.findAll();
  }
 
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.findOne(id);
  }
 
  @Get(':id/events')
  findEvents(@Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.findEventsByPaymentId(id);
  }
}