// Export des services Supabase
export { InvoiceService } from './invoices';
export { DeliveryService } from './deliveries';
export { ClientService } from './clients';
export { TableViewService } from './tableViews';
export { supabase, testConnection } from './client';

// Export des types
export type { Invoice, CreateInvoiceData, UpdateInvoiceData } from './invoices';
export type { Delivery, CreateDeliveryData, UpdateDeliveryData } from './deliveries';
export type { Client, CreateClientData, UpdateClientData } from './clients';
export type { CreateTableViewData, UpdateTableViewData } from './tableViews';
