import { http, HttpResponse } from 'msw';
import { invoices, invoiceById } from './fixtures/stripe';
import { deliveries, mutateDeliveryItem, mutateDeliveryStatus } from './fixtures/deliveries';
import { clients } from './fixtures/clients';
import { items } from './fixtures/items';

export const handlers = [
  // Auth mock
  http.post('/api/auth/login-demo', async () => {
    return HttpResponse.json({
      user: { id: 'demo', email: 'demo@invoicera.dev' },
      token: 'demo-token',
    });
  }),

  // Stripe invoices
  http.get('/api/stripe/invoices', async ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.toLowerCase() ?? '';
    const status = url.searchParams.get('status') ?? '';
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10);

    const filtered = invoices.filter(inv => {
      const okQ =
        !q || inv.number?.toLowerCase().includes(q) || inv.customer?.toLowerCase().includes(q);
      const okStatus = !status || inv.status === status;
      return okQ && okStatus;
    });
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);
    return HttpResponse.json({ data, total: filtered.length, page, pageSize });
  }),
  http.get('/api/stripe/invoices/:id', async ({ params }) => {
    const data = invoiceById(String(params.id));
    if (!data) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(data);
  }),

  // Deliveries
  http.get('/api/deliveries', async () => {
    return HttpResponse.json({ data: deliveries });
  }),
  http.patch('/api/deliveries/:id', async ({ params, request }) => {
    const body = (await request.json()) as { status: string };
    const updated = mutateDeliveryStatus(String(params.id), body.status as any);
    if (!updated) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(updated);
  }),
  http.patch('/api/deliveries/:id/items/:itemId', async ({ params, request }) => {
    const body = (await request.json()) as { stockStatus: string };
    const updated = mutateDeliveryItem(
      String(params.id),
      String(params.itemId),
      body.stockStatus as any
    );
    if (!updated) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(updated);
  }),

  // Clients & Items
  http.get('/api/clients', async () => HttpResponse.json({ data: clients })),
  http.get('/api/items', async () => HttpResponse.json({ data: items })),
];
