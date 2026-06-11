//agregue ondestroy
import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
//importe subscription
import { Subscription } from 'rxjs';

import { PaymentsService } from '../../../../core/services/payments.service';
import { Payment } from '../../../../models/payment.model';
import { PaymentEvent } from '../../../../models/payment-event.model';
// importe sseservice
import { SseService } from '../../../../core/services/sse.service';

@Component({
  selector: 'app-payment-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './payment-detail.html',
  styleUrl: './payment-detail.scss',
})
export class PaymentDetailComponent implements OnInit, OnDestroy {
  paymentId!: number;
  payment?: Payment;
  events: PaymentEvent[] = [];
  loading = false;
  error = '';

  //cree variable para la suscripcion
  private sseSubscription!: Subscription; 

  constructor(
    private readonly route: ActivatedRoute,
    private readonly paymentsService: PaymentsService,
    //private readonly pollingService: PollingService,
    private readonly cdr: ChangeDetectorRef,
    //agrego al constuctor
    private readonly sseService: SseService
  ) {}

  ngOnInit(): void {
    this.paymentId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadInitialData();
    //this.startPolling();
    
    //conexion a sse en lugar de polling
    this.startSseConnection();
  }
  
  ngOnDestroy(): void {
    if(this.sseSubscription){
      this.sseSubscription.unsubscribe();
    }
  }

  loadInitialData(): void {
    this.loading = true;
    this.error = '';

    this.paymentsService.getPaymentById(this.paymentId).subscribe({
      next: (data) => {
        this.payment = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al obtener pago', err);
        this.error = 'No se pudo cargar el pago.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });

    this.loadEvents();
  }

  loadEvents(): void {
    this.paymentsService.getPaymentEvents(this.paymentId).subscribe({
      next: (data) => {
        this.events = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al obtener eventos', err);
      },
    });
  }

  //startPolling(): void {
    //this.pollingService.watchPayment(this.paymentId).subscribe({
      //next: (payment) => {
        //this.payment = payment;
        //this.loadEvents();
        //this.cdr.detectChanges();
      //},
      //error: (err) => {
        //console.error('Error en polling', err);
      //},
    //});
  //}

 startSseConnection(): void {
    const url = `http://localhost:3000/payments/status-updates`;
    
    // Usamos 'as any' para forzar a TypeScript a aceptar la suscripción sin pelear por los tipos
    this.sseSubscription = this.sseService.getServerSentEvents(url).subscribe({
      next: (updatedPayment: any) => {
        if(this.payment && this.paymentId === updatedPayment.id){
          this.payment.status = updatedPayment.status;
          this.loadEvents();
          this.cdr.detectChanges();
        }
      },
      error: (err: any) => {
        console.error('Error en SSE: ', err);
      }
    } as any); 
  }

getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    PENDING: 'Pendiente',
    PROCESSING: 'Procesando',
    APPROVED: 'Aprobado',
    REJECTED: 'Rechazado',
    FAILED: 'Fallido',
    CANCELLED: 'Cancelado',
  };
  return statusMap[status] || status;
  }
}
