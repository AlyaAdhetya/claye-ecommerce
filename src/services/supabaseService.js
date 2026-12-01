import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

/**
 * Helper untuk encode/decode galeri multi-foto & metadata produk ke kolom image_url (TEXT)
 * agar 100% kompatibel dengan skema PostgreSQL Supabase tanpa perlu migrasi kolom manual.
 */
function encodeProductMedia(product) {
  const safeImage = product.image || '/assets/images/katalog_bowl.jpg';
  const rawThumbs = Array.isArray(product.thumbnails) && product.thumbnails.length > 0
    ? product.thumbnails
    : [safeImage];
  // Pastikan foto utama selalu ada di galeri thumbnails dan tidak duplikat
  const uniqueThumbs = [safeImage, ...rawThumbs.filter(t => t && t !== safeImage)];

  return JSON.stringify({
    __claye_v2: true,
    image: safeImage,
    thumbnails: uniqueThumbs,
    productCodes: Array.isArray(product.productCodes) ? product.productCodes : [],
    category: product.category || 'Mangkuk',
    imageFit: product.imageFit || 'contain',
    imageScale: Number(product.imageScale) || 100,
    batchInfo: product.batchInfo || '',
    editionInfo: product.editionInfo || '',
    oldPrice: product.oldPrice ?? null
  });
}

function decodeProductRow(row) {
  if (!row) return null;
  let media = null;
  if (typeof row.image_url === 'string' && row.image_url.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(row.image_url);
      if (parsed && parsed.__claye_v2) {
        media = parsed;
      }
    } catch {
      media = null;
    }
  }

  // Abaikan row lama dari seed.sql dummy jika belum pernah disinkronkan oleh Admin CLAYÉ v2
  if (!media) return null;

  const primaryImage = media.image || '/assets/images/katalog_bowl.jpg';
  const thumbnails = Array.isArray(media.thumbnails) && media.thumbnails.length > 0
    ? media.thumbnails
    : [primaryImage];

  return {
    id: Number(row.id),
    name: row.name || 'Produk Keramik',
    subtitle: row.subtitle || '',
    category: media.category || 'Mangkuk',
    price: Number(row.price) || 0,
    oldPrice: media.oldPrice ?? null,
    stock: row.stock !== undefined && row.stock !== null ? Number(row.stock) : 10,
    badge: row.badge || 'kurasi',
    description: row.description || '',
    image: primaryImage,
    thumbnails,
    productCodes: Array.isArray(media.productCodes) ? media.productCodes : [],
    imageFit: media.imageFit || 'contain',
    imageScale: media.imageScale || 100,
    batchInfo: media.batchInfo || undefined,
    editionInfo: media.editionInfo || undefined,
    __fromCloud: true
  };
}

/**
 * Service Layer untuk interaksi React dengan PostgreSQL / Supabase
 */
export const supabaseService = {
  // 0. Tes Koneksi Supabase
  async testConnection() {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: false, message: 'Supabase belum dikonfigurasi (URL / Anon Key kosong).' };
    }
    try {
      const { data, error } = await supabase.from('products').select('id').limit(1);
      if (error) throw error;
      return { success: true, message: 'Koneksi ke Supabase berhasil!', data };
    } catch (err) {
      return { success: false, message: err.message || 'Gagal terhubung ke Supabase.' };
    }
  },

  // 1. Ambil Semua Produk Kurasi yang sudah dipublikasikan Admin
  async getProducts() {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      if (!Array.isArray(data)) return null;

      const decoded = data.map(decodeProductRow).filter(Boolean);
      return decoded;
    } catch (err) {
      console.warn('Supabase getProducts warning:', err.message);
      return null;
    }
  },

  // 2. Simpan / Update Satu Produk beserta Galeri Multi-Foto ke Supabase
  async upsertProduct(productData) {
    if (!isSupabaseConfigured() || !supabase || !productData) return null;
    try {
      const payload = {
        id: Number(productData.id),
        name: String(productData.name || 'Karya Keramik').slice(0, 120),
        subtitle: String(productData.subtitle || '').slice(0, 150),
        price: Math.max(0, Number(productData.price) || 0),
        stock: Math.max(0, Number(productData.stock ?? 10)),
        badge: String(productData.badge || 'kurasi').slice(0, 30),
        description: String(productData.description || productData.subtitle || 'Produk keramik kurasi CLAYÉ'),
        image_url: encodeProductMedia(productData),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('products')
        .upsert([payload], { onConflict: 'id' })
        .select()
        .single();

      if (error) throw error;
      return decodeProductRow(data) || productData;
    } catch (err) {
      console.warn('Supabase upsertProduct warning:', err.message);
      return null;
    }
  },

  // 2b. Alias addProduct untuk kompatibilitas
  async addProduct(productData) {
    return this.upsertProduct(productData);
  },

  // 2c. Sinkronkan Seluruh Katalog Produk & Foto dari Admin ke Supabase (Single Source of Truth)
  async syncAllProducts(productsList) {
    if (!isSupabaseConfigured() || !supabase || !Array.isArray(productsList)) {
      return { success: false, message: 'Supabase belum terhubung.' };
    }
    try {
      const validIds = productsList.map(p => Number(p.id)).filter(id => !isNaN(id));

      // Upsert satu per satu agar payload foto tidak melebihi batas request tunggal
      let syncedCount = 0;
      for (const prod of productsList) {
        const res = await this.upsertProduct(prod);
        if (res) syncedCount++;
      }

      // Bersihkan produk lama di DB yang sudah tidak ada di daftar katalog Admin (misal sisa seed dummy)
      const { data: existingRows } = await supabase.from('products').select('id');
      if (Array.isArray(existingRows)) {
        const staleIds = existingRows
          .map(r => Number(r.id))
          .filter(id => !validIds.includes(id));
        if (staleIds.length > 0) {
          await supabase.from('products').delete().in('id', staleIds);
        }
      }

      if (syncedCount === 0 && productsList.length > 0) {
        return { success: false, message: 'Gagal mengunggah produk ke Supabase. Periksa RLS policy tabel products.' };
      }

      return { success: true, count: syncedCount };
    } catch (err) {
      console.warn('Supabase syncAllProducts warning:', err.message);
      return { success: false, message: err.message || 'Gagal sinkronisasi katalog ke Supabase.' };
    }
  },

  // 2d. Hapus Produk dari Supabase
  async deleteProduct(productId) {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', Number(productId));
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteProduct warning:', err.message);
      return null;
    }
  },

  // 3. Update Stok Produk
  async updateStock(productId, newStock) {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('products')
        .update({ stock: Math.max(0, newStock), updated_at: new Date().toISOString() })
        .eq('id', Number(productId))
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateStock warning:', err.message);
      return null;
    }
  },

  // 4. Simpan Transaksi Pesanan Baru dari Pelanggan
  async createOrder(orderData, items) {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      let dbPaymentStatus = 'MENUNGGU_PEMBAYARAN';
      const pLower = (orderData.paymentStatus || '').toLowerCase();
      if (pLower.includes('lunas')) {
        dbPaymentStatus = 'LUNAS';
      } else if (pLower.includes('batal')) {
        dbPaymentStatus = 'DIBATALKAN';
      }

      let dbFulfillmentStatus = 'DIPROSES_KURASI';
      const fLower = (orderData.fulfillment || '').toLowerCase();
      if (fLower.includes('selesai')) {
        dbFulfillmentStatus = 'SELESAI';
      } else if (fLower.includes('antar') || fLower.includes('kirim')) {
        dbFulfillmentStatus = 'DIKIRIM';
      } else if (fLower.includes('batal')) {
        dbFulfillmentStatus = 'DIBATALKAN';
      } else if (fLower.includes('menunggu')) {
        dbFulfillmentStatus = 'MENUNGGU_KONFIRMASI';
      }

      const recipientName = orderData.patron || orderData.customerName || 'Pelanggan CLAYÉ';
      const recipientPhone = orderData.phone || orderData.customerPhone || '-';
      const shippingAddress = orderData.address || orderData.shippingAddress || 'Kota Palembang';
      const city = orderData.city || 'Palembang';

      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert([{
          order_number: orderData.id || `CLY-COD-${Math.floor(10000 + Math.random() * 90000)}-PLM`,
          user_id: orderData.userId || 1,
          total_items_amount: orderData.total,
          shipping_fee: orderData.shippingFee || 8000,
          grand_total: orderData.grandTotal || (orderData.total + (orderData.shippingFee || 8000)),
          payment_status: dbPaymentStatus,
          payment_method: orderData.paymentMethod || 'COD (Bayar Tunai di Tempat)',
          fulfillment_status: dbFulfillmentStatus,
          courier_name: orderData.courier || 'Antar Mandiri Tim CLAYÉ',
          tracking_number: orderData.trackingNumber || orderData.id,
          recipient_name: recipientName,
          recipient_phone: recipientPhone,
          shipping_address: shippingAddress,
          shipping_city: city,
          shipping_postal_code: orderData.postalCode || '30138'
        }])
        .select()
        .single();

      if (orderErr) {
        console.warn('Supabase insert orders gagal:', orderErr.message);
        throw orderErr;
      }

      if (items && items.length > 0 && order) {
        const orderItemsPayload = items.map(item => ({
          order_id: order.id,
          product_id: typeof item.id === 'number' ? item.id : null,
          product_name_snapshot: item.name,
          glaze_name_snapshot: item.selectedCode || item.selectedGlaze || 'Standar',
          custom_stamp_snapshot: item.stamp || null,
          quantity: item.quantity,
          unit_price_snapshot: item.price,
          subtotal: item.price * item.quantity
        }));

        await supabase.from('order_items').insert(orderItemsPayload);
      }

      return order;
    } catch (err) {
      console.warn('Supabase createOrder warning:', err.message);
      return null;
    }
  },

  // 4b. Update Status Pesanan di Supabase
  async updateOrderStatus(orderNumber, fulfillmentLabel, paymentLabel) {
    if (!isSupabaseConfigured() || !supabase || !orderNumber) return null;
    try {
      const fLower = (fulfillmentLabel || '').toLowerCase();
      let dbFulfillment = 'DIPROSES_KURASI';
      if (fLower.includes('selesai')) dbFulfillment = 'SELESAI';
      else if (fLower.includes('antar') || fLower.includes('kirim')) dbFulfillment = 'DIKIRIM';
      else if (fLower.includes('batal')) dbFulfillment = 'DIBATALKAN';

      const pLower = (paymentLabel || '').toLowerCase();
      let dbPayment = 'MENUNGGU_PEMBAYARAN';
      if (pLower.includes('lunas')) dbPayment = 'LUNAS';
      else if (pLower.includes('batal')) dbPayment = 'DIBATALKAN';

      const { error } = await supabase
        .from('orders')
        .update({
          fulfillment_status: dbFulfillment,
          payment_status: dbPayment,
          updated_at: new Date().toISOString()
        })
        .eq('order_number', orderNumber);

      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase updateOrderStatus warning:', err.message);
      return null;
    }
  },

  // 5. Ambil Semua Pesanan (Terintegrasi Admin & Pelanggan)
  async getOrders() {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*)
        `)
        .order('id', { ascending: false });

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase getOrders warning:', err.message);
      return null;
    }
  },

  // 6. Ambil Pengaturan Toko (CLAYÉ Palembang)
  async getStoreSettings() {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 1)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase getStoreSettings warning:', err.message);
      return null;
    }
  },

  // 7. Perbarui Pengaturan Toko
  async updateStoreSettings(settings) {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .update(settings)
        .eq('id', 1)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateStoreSettings warning:', err.message);
      return null;
    }
  }
};
