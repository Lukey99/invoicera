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
      const count = 500;
      const categories = ['Robes', 'Blazers', 'Pantalons', 'Chemises', 'Accessoires'];
      const colors = ['Noir', 'Bleu', 'Beige', 'Rouge', 'Vert'];
      const sizes = ['XS', 'S', 'M', 'L', 'XL'];
      const mockProducts = Array.from({ length: count }).map((_, i) => ({
        id: `${i + 1}`,
        name: `Produit ${i + 1}`,
        category: categories[i % categories.length],
        price: Math.round(50 + (i % 50) * 12.5),
        stock: (i * 7) % 100,
        status: (i % 9 === 0) ? 'inactive' : 'active',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
        sku: `SKU-${(i + 1).toString().padStart(4, '0')}`,
        brand: 'Mode Paris',
        season: 'Printemps',
        color: colors[i % colors.length],
        size: sizes[i % sizes.length],
        description: `Description produit ${i + 1}`,
      }));
      return NextResponse.json({ success: true, products: mockProducts });
    }

    const { data, error } = await supabase
      .from('products')
      .select('id, name, category, price, stock, status, created_at, updated_at, sku, brand, season, color, size, description')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;

    const products = (data ?? []).map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      stock: p.stock,
      status: p.status,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
      sku: p.sku,
      brand: p.brand,
      season: p.season,
      color: p.color,
      size: p.size,
      description: p.description,
    }));

    return NextResponse.json({ success: true, products });
  } catch (error) {
    return NextResponse.json({ success: false, products: [], error: (error as Error).message }, { status: 500 });
  }
}


