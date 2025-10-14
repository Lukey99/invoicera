import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mock = searchParams.get('mock') === '1' || searchParams.get('mock') === 'true';

    if (mock) {
      const now = Date.now();
      const count = 200;
      const mockDeliveries = Array.from({ length: count }).map((_, i) => {
        const created = new Date(now - i * 7200_000); // toutes les 2h
        const statuses = ['pending', 'in_transit', 'delivered'] as const;
        const priorities = ['low', 'normal', 'high'] as const;
        return {
          id: `del_${(i + 1).toString().padStart(3, '0')}`,
          reference: `LIV-2025-${(1000 + i).toString().padStart(4, '0')}`,
          status: statuses[i % statuses.length],
          priority: priorities[i % priorities.length],
          clientName: `Client ${(i % 80) + 1}`,
          createdAt: created.toISOString(),
          updatedAt: new Date(created.getTime() + 3_600_000).toISOString(),
          invoiceId: `in_${(i % 120) + 1}`,
          invoiceNumber: `INV-2025-${(i % 120 + 1).toString().padStart(4, '0')}`,
        };
      });
      return NextResponse.json({ success: true, deliveries: mockDeliveries });
    }

    const { data, error } = await supabase
      .from('deliveries')
      .select('id, reference, status, priority, client_name, created_at, updated_at, invoice_id, invoice_number')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;

    const deliveries = (data ?? []).map(d => ({
      id: d.id,
      reference: d.reference,
      status: d.status,
      priority: d.priority,
      clientName: d.client_name,
      createdAt: d.created_at,
      updatedAt: d.updated_at,
      invoiceId: d.invoice_id,
      invoiceNumber: d.invoice_number,
    }));

    return NextResponse.json({ success: true, deliveries });
  } catch (error) {
    return NextResponse.json({ success: false, deliveries: [], error: (error as Error).message }, { status: 500 });
  }
}


