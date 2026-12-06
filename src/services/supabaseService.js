import { supabase, getClient, isSupabaseConfigured } from '../lib/supabaseClient';

/**
 * Helper untuk encode/decode galeri multi-foto & metadata produk ke kolom image_url (TEXT)
 * agar 100% kompatibel dengan skema PostgreSQL Supabase tanpa perlu migrasi kolom manual.
 */
function encodeProductMedia(product) {
  const safeImage = product.image || '/assets/images/katalog_bowl.jpg';
  const rawThumbs = Array.isArray(product.thumbnails) && product.thumbnails.length > 0
    ? product.thumbnails
    : [safeImage];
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
    oldPrice: product.oldPrice ?? null,
    updatedAt: product.updatedAt || Date.now()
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

  // Abaikan row lama dummy dari seed awal yang belum ditandai __claye_v2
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
    updatedAt: media.updatedAt || Date.now(),
    isAdminEdited: true,
    __fromCloud: true
  };
}

function decodeDbUser(row) {
  if (!row) return null;
  const fullName = row.full_name || 'Pelanggan';
  const rawCity = row.city || 'Kota Palembang';
  let city = rawCity;
  let kecamatan = 'Ilir Barat I';
  if (rawCity.includes(' • ')) {
    const parts = rawCity.split(' • ');
    city = parts[0] || 'Kota Palembang';
    kecamatan = parts[1] || 'Ilir Barat I';
  }
  return {
    dbId: Number(row.id),
    role: row.role || 'customer',
    roleName: row.role === 'admin' ? 'Admin' : 'Pelanggan',
    name: fullName.split(' ')[0] || 'Pelanggan',
    fullName,
    email: (row.email || '').toLowerCase(),
    password: row.password_hash || 'claye123',
    phone: row.phone || '-',
    address: row.address || '',
    kecamatan,
    city,
    province: row.province || 'Sumatera Selatan',
    postalCode: row.postal_code || '30138',
    country: row.country || 'Indonesia',
    patronSince: String(row.patron_since || '2026'),
    cohort: row.patron_tier || 'Pelanggan Baru'
  };
}

/**
 * Service Layer lengkap untuk sinkronisasi otomatis seluruh modul website ke Supabase
 */
export const supabaseService = {
  // 0. Tes Koneksi Supabase
  async testConnection() {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: false, message: 'Supabase belum dikonfigurasi.' };
    }
    try {
      const { data, error } = await supabase.from('products').select('id').limit(1);
      if (error) throw error;
      return { success: true, message: 'Koneksi ke Supabase berhasil!', data };
    } catch (err) {
      return { success: false, message: err.message || 'Gagal terhubung ke Supabase.' };
    }
  },

  // ── 1. PRODUK & GALERI MULTI-FOTO ──
  async getProducts() {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      if (!Array.isArray(data)) return null;

      return data.map(decodeProductRow).filter(Boolean);
    } catch (err) {
      console.warn('Supabase getProducts warning:', err.message);
      return null;
    }
  },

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

  async addProduct(productData) {
    return this.upsertProduct(productData);
  },

  async syncAllProducts(productsList) {
    if (!isSupabaseConfigured() || !supabase || !Array.isArray(productsList)) {
      return { success: false, message: 'Supabase belum terhubung.' };
    }
    try {
      const validIds = productsList.map(p => Number(p.id)).filter(id => !isNaN(id));

      let syncedCount = 0;
      for (const prod of productsList) {
        const res = await this.upsertProduct(prod);
        if (res) syncedCount++;
      }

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
        return { success: false, message: 'Gagal mengunggah produk ke Supabase.' };
      }

      return { success: true, count: syncedCount };
    } catch (err) {
      console.warn('Supabase syncAllProducts warning:', err.message);
      return { success: false, message: err.message || 'Gagal sinkronisasi katalog ke Supabase.' };
    }
  },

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

  // ── 2. PENGGUNA / AKUN PELANGGAN & PROFIL ──
  async getUsers() {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;
      return (data || []).map(decodeDbUser).filter(Boolean);
    } catch (err) {
      console.warn('Supabase getUsers warning:', err.message);
      return null;
    }
  },

  async getUserByEmail(email) {
    if (!isSupabaseConfigured() || !supabase || !email) return null;
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .maybeSingle();
      if (error) throw error;
      return data ? decodeDbUser(data) : null;
    } catch (err) {
      console.warn('Supabase getUserByEmail warning:', err.message);
      return null;
    }
  },

  async upsertUser(userObj) {
    if (!isSupabaseConfigured() || !supabase || !userObj?.email) return null;
    try {
      const cleanEmail = userObj.email.trim().toLowerCase();
      const cityVal = userObj.kecamatan
        ? `Kota Palembang • ${userObj.kecamatan}`
        : (userObj.city || 'Kota Palembang');

      const payload = {
        email: cleanEmail,
        password_hash: userObj.password || 'claye123',
        full_name: String(userObj.fullName || userObj.name || 'Pelanggan CLAYÉ').slice(0, 100),
        phone: String(userObj.phone || '-').slice(0, 25),
        address: userObj.address || 'Jl. Sejuta Kenangan, Palembang',
        city: cityVal.slice(0, 60),
        province: String(userObj.province || 'Sumatera Selatan').slice(0, 60),
        postal_code: String(userObj.postalCode || '30138').slice(0, 10),
        country: 'Indonesia',
        role: userObj.role === 'admin' ? 'admin' : 'customer',
        patron_tier: String(userObj.cohort || 'Pelanggan Baru').slice(0, 40),
        patron_since: parseInt(userObj.patronSince) || 2026,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('users')
        .upsert([payload], { onConflict: 'email' })
        .select()
        .single();

      if (error) throw error;
      return decodeDbUser(data);
    } catch (err) {
      console.warn('Supabase upsertUser warning:', err.message);
      return null;
    }
  },

  // ── 3. PESANAN & TRANSAKSI (2-ARAH PELANGGAN <-> ADMIN) ──
  async createOrder(orderData, items) {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      // Cari user_id nyata di Supabase agar relasi akun tetap terhubung lintas perangkat
      let resolvedUserId = orderData.userId || 1;
      if (orderData.email) {
        const dbUser = await this.getUserByEmail(orderData.email);
        if (dbUser?.dbId) {
          resolvedUserId = dbUser.dbId;
        }
      }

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

      const metaNotes = JSON.stringify({
        email: orderData.email || null,
        discount: orderData.discount || 0,
        couponCode: orderData.couponCode || null,
        cancelReason: orderData.cancelReason || null,
        fullCourier: orderData.courier || null
      });

      const orderNumber = String(orderData.id || `CLY-COD-${Math.floor(10000 + Math.random() * 90000)}-PLM`).slice(0, 40);
      const totalItemsAmt = Math.max(0, Number(orderData.total ?? orderData.grandTotal ?? 0));
      const shipFee = Math.max(0, Number(orderData.shippingFee ?? 8000));
      const grandTotalAmt = Math.max(0, Number(orderData.grandTotal ?? (totalItemsAmt + shipFee)));

      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert([{
          order_number: orderNumber,
          user_id: resolvedUserId,
          total_items_amount: totalItemsAmt,
          shipping_fee: shipFee,
          grand_total: grandTotalAmt,
          payment_status: dbPaymentStatus,
          payment_method: String(orderData.paymentMethod || 'COD (Bayar di Tempat)').slice(0, 60),
          fulfillment_status: dbFulfillmentStatus,
          courier_name: String(orderData.courier || 'Antar Mandiri Tim CLAYÉ').slice(0, 60),
          tracking_number: String(orderData.trackingNumber || orderNumber).slice(0, 60),
          recipient_name: String(recipientName).slice(0, 100),
          recipient_phone: String(recipientPhone).slice(0, 25),
          shipping_address: String(shippingAddress || 'Kota Palembang'),
          shipping_city: String(city).slice(0, 60),
          shipping_postal_code: String(orderData.postalCode || '30138').slice(0, 10),
          customer_notes: metaNotes
        }])
        .select()
        .single();

      if (orderErr) throw orderErr;

      if (items && items.length > 0 && order) {
        const orderItemsPayload = items.map(item => ({
          order_id: order.id,
          product_id: typeof item.id === 'number' ? item.id : null,
          product_name_snapshot: String(item.name || 'Produk Keramik').slice(0, 120),
          glaze_name_snapshot: String(item.selectedCode || item.code || item.selectedGlaze || 'Standar').slice(0, 60),
          custom_stamp_snapshot: item.stamp ? String(item.stamp).slice(0, 60) : null,
          quantity: Math.max(1, Number(item.quantity) || 1),
          unit_price_snapshot: Math.max(0, Number(item.price) || 0),
          subtotal: Math.max(0, (Number(item.price) || 0) * (Number(item.quantity) || 1))
        }));

        const { error: itemsErr } = await supabase.from('order_items').insert(orderItemsPayload);
        if (itemsErr) {
          // Fallback jika product_id belum ada di tabel products Supabase
          const fallbackPayload = orderItemsPayload.map(it => ({ ...it, product_id: null }));
          await supabase.from('order_items').insert(fallbackPayload);
        }
      }

      return order;
    } catch (err) {
      console.warn('Supabase createOrder warning:', err.message);
      return null;
    }
  },

  async updateOrderStatus(orderNumber, fulfillmentLabel, paymentLabel, cancelReason = null, stockDeducted = null) {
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

      const updateFields = {
        fulfillment_status: dbFulfillment,
        payment_status: dbPayment,
        updated_at: new Date().toISOString()
      };

      if (cancelReason || stockDeducted !== null) {
        const { data: existing } = await supabase
          .from('orders')
          .select('customer_notes')
          .eq('order_number', orderNumber)
          .maybeSingle();
        let notesObj = {};
        try {
          if (existing?.customer_notes?.startsWith('{')) {
            notesObj = JSON.parse(existing.customer_notes);
          }
        } catch {
          notesObj = {};
        }
        if (cancelReason) notesObj.cancelReason = cancelReason;
        if (stockDeducted !== null) notesObj.stockDeducted = Boolean(stockDeducted);
        updateFields.customer_notes = JSON.stringify(notesObj);
      }

      const { error } = await supabase
        .from('orders')
        .update(updateFields)
        .eq('order_number', orderNumber);

      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase updateOrderStatus warning:', err.message);
      return null;
    }
  },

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

  // ── 4. KERANJANG BELANJA PER USER (CARTS & CART_ITEMS) ──
  async getCartByUserId(userId) {
    if (!isSupabaseConfigured() || !supabase || !userId) return null;
    try {
      const { data: cartRow, error } = await supabase
        .from('carts')
        .select(`
          id,
          cart_items (*)
        `)
        .eq('user_id', Number(userId))
        .maybeSingle();
      if (error) throw error;
      return cartRow?.cart_items || [];
    } catch (err) {
      console.warn('Supabase getCartByUserId warning:', err.message);
      return null;
    }
  },

  async saveCartForUserId(userId, cartItems) {
    if (!isSupabaseConfigured() || !supabase || !userId) return null;
    try {
      const { data: cartRow, error: cartErr } = await supabase
        .from('carts')
        .upsert([{ user_id: Number(userId), updated_at: new Date().toISOString() }], { onConflict: 'user_id' })
        .select('id')
        .single();
      if (cartErr || !cartRow) throw cartErr;

      await supabase.from('cart_items').delete().eq('cart_id', cartRow.id);

      if (Array.isArray(cartItems) && cartItems.length > 0) {
        const rows = cartItems.map(item => ({
          cart_id: cartRow.id,
          product_id: Number(item.id),
          glaze_name: item.selectedCode || null,
          custom_stamp: item.selected === false ? 'UNSELECTED' : null,
          quantity: Math.max(1, Number(item.quantity) || 1),
          unit_price: Number(item.price) || 0
        }));
        await supabase.from('cart_items').insert(rows);
      }
      return true;
    } catch (err) {
      console.warn('Supabase saveCartForUserId warning:', err.message);
      return null;
    }
  },

  // ── 5. WISHLIST PER USER ──
  async getWishlistByUserId(userId) {
    if (!isSupabaseConfigured() || !supabase || !userId) return null;
    try {
      const { data, error } = await supabase
        .from('wishlists')
        .select('product_id')
        .eq('user_id', Number(userId));
      if (error) throw error;
      return (data || []).map(r => Number(r.product_id));
    } catch (err) {
      console.warn('Supabase getWishlistByUserId warning:', err.message);
      return null;
    }
  },

  async saveWishlistForUserId(userId, productIds) {
    if (!isSupabaseConfigured() || !supabase || !userId) return null;
    try {
      await supabase.from('wishlists').delete().eq('user_id', Number(userId));
      if (Array.isArray(productIds) && productIds.length > 0) {
        const uniqueIds = [...new Set(productIds.map(id => Number(id)).filter(n => !isNaN(n)))];
        if (uniqueIds.length > 0) {
          await supabase.from('wishlists').insert(
            uniqueIds.map(pid => ({ user_id: Number(userId), product_id: pid }))
          );
        }
      }
      return true;
    } catch (err) {
      console.warn('Supabase saveWishlistForUserId warning:', err.message);
      return null;
    }
  },

  // ── 6. PENGATURAN TOKO (STORE_SETTINGS) ──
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

  async updateStoreSettings(settings) {
    if (!isSupabaseConfigured() || !supabase) return null;
    try {
      const payload = {
        store_name: settings.storeName || settings.store_name || 'CLAYÉ',
        address: settings.address || 'Jl. Sejuta Kenangan',
        city: settings.city || 'Palembang',
        province: settings.province || 'Sumatera Selatan',
        postal_code: settings.postalCode || settings.postal_code || '30138',
        phone: settings.phone || '+62 811-2233-4455',
        email: settings.email || 'admin@claye.id',
        opening_hours: settings.openingHours || settings.opening_hours || 'Senin – Sabtu: 08:00 – 19:00 WIB',
        qris_active: settings.qrisActive ?? settings.qris_active ?? true,
        bca_va_active: settings.bcaActive ?? settings.bca_va_active ?? true,
        shipping_protection: settings.shippingProtection ?? settings.shipping_protection ?? true,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('store_settings')
        .update(payload)
        .eq('id', 1)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateStoreSettings warning:', err.message);
      return null;
    }
  },

  // ── 7. REALTIME SUBSCRIPTION LINTAS PERANGKAT ──
  subscribeToStoreChanges({ onProductsChange, onOrdersChange, onUsersChange, onSettingsChange }) {
    const client = getClient();
    if (!client) return null;

    const channel = client
      .channel('claye-realtime-global')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        if (onProductsChange) onProductsChange();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        if (onOrdersChange) onOrdersChange();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        if (onUsersChange) onUsersChange();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, () => {
        if (onSettingsChange) onSettingsChange();
      })
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }
};
