import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';

export default function DetailPage() {
  const { products, selectedProductId, addToCart, wishlist, toggleWishlist, navigate, viewProduct, openConcierge, user } = useShop();

  const product = products.find(p => p.id === selectedProductId) || products[0];

  const hasCodes = product.productCodes && product.productCodes.length > 0;
  const [selectedCode, setSelectedCode] = useState(
    hasCodes ? product.productCodes[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const galleryImages = React.useMemo(() => {
    const list = Array.isArray(product.thumbnails) && product.thumbnails.length > 0
      ? product.thumbnails
      : [product.image];
    const unique = [];
    list.forEach(img => {
      if (img && !unique.includes(img)) unique.push(img);
    });
    if (product.image && !unique.includes(product.image)) {
      unique.unshift(product.image);
    }
    return unique;
  }, [product]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const activeImage = galleryImages[activeIndex] || product.image;
  const [activeAccordion, setActiveAccordion] = useState('dimensions');

  // Sinkronkan slide & selectedCode saat produk berganti
  React.useEffect(() => {
    setActiveIndex(0);
    setIsLightboxOpen(false);
    setSelectedCode(product.productCodes && product.productCodes.length > 0 ? product.productCodes[0] : null);
  }, [product]);

  // Tutup / navigasi lightbox dengan keyboard (ESC, Panah Kiri/Kanan)
  React.useEffect(() => {
    if (!isLightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      else if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setActiveIndex(prev => (prev - 1 + galleryImages.length) % galleryImages.length);
      } else if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setActiveIndex(prev => (prev + 1) % galleryImages.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLightboxOpen, galleryImages.length]);

  const handlePrevSlide = () => {
    setActiveIndex(prev => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextSlide = () => {
    setActiveIndex(prev => (prev + 1) % galleryImages.length);
  };

  const unitPrice = product.price;
  const totalPrice = unitPrice * quantity;

  const isSaved = wishlist.includes(product.id);

  const handleAddToCart = () => {
    addToCart(product.id, quantity, {
      productCode: selectedCode
    });
  };

  const pairings = [
    products.find(p => p.id === 5) || products[4],
    products.find(p => p.id === 6) || products[5],
    products.find(p => p.id === 7) || products[6]
  ].filter(Boolean);

  return (
    <div className="claye-detail-page">
      <div className="container">
        {/* BANNER KHUSUS PEMILIK TOKO DI DETAIL PRODUK */}
        {user && user.role === 'admin' && (
          <div className="detail-owner-admin-banner">
            <div className="owner-banner-left">
              <span className="owner-crown-tag">👑 PRODUK KATALOG TOKO</span>
              <strong>{product.name}</strong>
              <span className="stock-info-pill">Stok di Gudang: {product.stock !== undefined ? product.stock : 10} unit</span>
            </div>
            <div className="owner-banner-right">
              <button onClick={() => navigate('/katalog')} className="btn-return-store">
                ← Kembali ke Katalog
              </button>
              <button onClick={() => navigate('/admin')} className="btn-manage-admin">
                Kelola di Panel Admin
              </button>
            </div>
          </div>
        )}

        {/* NAVIGASI ATAS & BATCH */}
        <div className="detail-top-nav-bar">
          <div className="detail-breadcrumb">
            <button onClick={() => navigate('/')}>BERANDA</button>
            <span className="bc-sep">/</span>
            <button onClick={() => navigate('/katalog')}>KATALOG</button>
            <span className="bc-sep">/</span>
            <button onClick={() => navigate('/katalog')}>{product.category.toUpperCase()}</button>
            <span className="bc-sep bc-product-name">/</span>
            <span className="bc-current bc-product-name">{product.name.toUpperCase()}</span>
          </div>

          <div className="studio-batch-header-badge">
            <span className="batch-dot">•</span> {product.batchInfo || 'BATCH KURASI PILIHAN'}
          </div>
        </div>

        {/* TATA LETAK PRODUK UTAMA */}
        <div className="detail-main-layout">
          {/* KOLOM KIRI: GALERI FOTO */}
          <div className="detail-visual-column">
            <div
              className="main-image-display"
              onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchStartX === null || galleryImages.length <= 1) return;
                const diff = touchStartX - e.changedTouches[0].clientX;
                if (Math.abs(diff) > 40) {
                  if (diff > 0) handleNextSlide();
                  else handlePrevSlide();
                }
                setTouchStartX(null);
              }}
            >
              <img
                src={activeImage}
                alt={product.name}
                onClick={() => setIsLightboxOpen(true)}
                title="Klik untuk melihat foto penuh beserta kode motif"
                style={{
                  objectFit: 'cover',
                  width: '100%',
                  height: '100%',
                  cursor: 'zoom-in'
                }}
              />
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-slide-arrow prev"
                    onClick={handlePrevSlide}
                    aria-label="Foto sebelumnya"
                    title="Geser foto sebelumnya"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="gallery-slide-arrow next"
                    onClick={handleNextSlide}
                    aria-label="Foto berikutnya"
                    title="Geser foto berikutnya"
                  >
                    ›
                  </button>
                  <span className="gallery-slide-counter">
                    {activeIndex + 1} / {galleryImages.length}
                  </span>
                </>
              )}
              <button
                type="button"
                className="image-inspect-zoom-btn"
                title="Lihat Foto Penuh (Full Screen)"
                aria-label="Perbesar Foto Penuh"
                onClick={() => setIsLightboxOpen(true)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  <line x1="11" y1="8" x2="11" y2="14"></line>
                  <line x1="8" y1="11" x2="14" y2="11"></line>
                </svg>
              </button>
            </div>

            {/* BARIS THUMBNAIL */}
            <div className="thumbnail-gallery-row">
              {galleryImages.map((thumb, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`thumb-btn ${activeIndex === idx ? 'active-thumb' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <img
                    src={thumb}
                    alt={`${product.name} sudut ${idx + 1}`}
                    style={{
                      objectFit: product.imageFit || 'contain'
                    }}
                  />
                </button>
              ))}
            </div>

            {/* CALLOUT KEASLIAN PRODUK KURASI */}
            <div className="hand-formed-callout">
              <span className="craft-indicator-bullet">•</span>
              <div className="craft-text">
                <strong>Karakter Karya Pengrajin Asli</strong>
                <p>Setiap {product.name} dikurasi langsung dari mitra pengrajin tembikar. Variasi alami pada lengkungan dan bintik mineral adalah bukti otentik karya tembikar buatan tangan.</p>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: PANEL PEMBELIAN */}
          <div className="detail-info-column">
            <div className="origin-edition-pill">
              {product.editionInfo || 'KURASI ARTISAN TERPILIH'}
            </div>

            <h1 className="product-editorial-title">{product.name}</h1>

            <div className="product-price-tax-row">
              <span className="product-main-price">
                Rp {unitPrice.toLocaleString('id-ID')}
              </span>
              <span className="tax-included-tag">(Sudah Termasuk Pajak)</span>
            </div>

            <p className="product-lead-description">
              {product.description}
            </p>

            {/* PILIHAN KODE PRODUK (JIKA PRODUK MEMILIKI LEBIH DARI 1 VARIAN) */}
            {hasCodes && (
              <div className="glaze-finish-section" style={{ marginBottom: '1.5rem' }}>
                <div className="glaze-section-header" style={{ marginBottom: '0.65rem' }}>
                  <span className="glaze-label" style={{ fontWeight: 700, color: 'var(--color-charcoal)' }}>
                    PILIH KODE MOTIF / PRODUK:
                  </span>
                  <span className="glaze-selected-name" style={{ color: 'var(--color-terracotta)', fontWeight: 800 }}>
                    {selectedCode} (DIPILIH)
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {product.productCodes.map((code) => {
                    const isSelected = selectedCode === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedCode(code)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '6px',
                          border: isSelected ? '2px solid var(--color-terracotta)' : '1px solid #D8D2C7',
                          backgroundColor: isSelected ? '#FAF2EC' : '#FFFFFF',
                          color: isSelected ? 'var(--color-terracotta)' : '#262422',
                          fontWeight: isSelected ? 800 : 600,
                          fontSize: '0.86rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span>{isSelected ? '✓' : '•'}</span>
                        <span>{code}</span>
                      </button>
                    );
                  })}
                </div>
                <p style={{ fontSize: '0.78rem', color: '#8A857F', marginTop: '0.5rem', marginBottom: 0 }}>
                  *Lihat kode yang tertera pada foto di samping untuk memilih varian motif yang Anda inginkan.
                </p>
              </div>
            )}

            {/* KUANTITAS & TOMBOL BELI */}
            <div className="detail-cta-row">
              <div className="stepper-quantity-control">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="stepper-btn"
                  aria-label="Kurangi jumlah"
                >
                  -
                </button>
                <span className="stepper-value">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="stepper-btn"
                  aria-label="Tambah jumlah"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="detail-add-cart-btn"
              >
                MASUKKAN KERANJANG • Rp {totalPrice.toLocaleString('id-ID')}
              </button>
            </div>

            {/* AKSI PENDUKUNG */}
            <div className="detail-sub-actions">
              <button
                onClick={() => navigate('/katalog')}
                className="sub-action-link"
              >
                ← KEMBALI BELANJA
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`sub-action-link wishlist-btn ${isSaved ? 'saved' : ''}`}
              >
                {isSaved ? 'TERSIMPAN DI FAVORIT' : 'SIMPAN KE DAFTAR FAVORIT'}
              </button>
            </div>

            {/* 3 FITUR PRODUK */}
            <div className="detail-features-badges-row">
              <div className="feat-badge-item">
                <div className="feat-texts">
                  <strong>KURASI ARTISAN TERPILIH</strong>
                  <span>Stoneware padat tahan panas</span>
                </div>
              </div>
              <div className="feat-badge-item">
                <div className="feat-texts">
                  <strong>AMAN MESIN CUCI PIRING</strong>
                  <span>Standar food-grade & microwave</span>
                </div>
              </div>
              <div className="feat-badge-item">
                <div className="feat-texts">
                  <strong>KEMASAN BEBAS PLASTIK</strong>
                  <span>Pelindung honeycomb ramah lingkungan</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AKORDION: SPESIFIKASI & PROVENANSI */}
        <section className="provenance-section">
          <div className="provenance-header">
            <span className="prov-small-tag">SPESIFIKASI PRODUK</span>
            <h2 className="prov-serif-title">Detail & Panduan Perawatan</h2>
          </div>

          <div className="provenance-accordions">
            {/* AKORDION 1: DIMENSI */}
            <div className={`accordion-panel ${activeAccordion === 'dimensions' ? 'open' : ''}`}>
              <button
                className="accordion-trigger"
                onClick={() => setActiveAccordion(activeAccordion === 'dimensions' ? '' : 'dimensions')}
              >
                <span className="acc-title">Detail & Dimensi Produk</span>
                <span className="acc-arrow">{activeAccordion === 'dimensions' ? '▲' : '▼'}</span>
              </button>

              {activeAccordion === 'dimensions' && (
                <div className="accordion-content">
                  <div className="dimensions-spec-grid">
                    <div className="spec-row">
                      <span className="spec-label">Tinggi</span>
                      <span className="spec-val">{product.specs?.height || '8.5 cm'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Berat Kering</span>
                      <span className="spec-val">{product.specs?.dryWeight || 'Sekitar 340 gram'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Diameter Bibir</span>
                      <span className="spec-val">{product.specs?.rimDiameter || '9.0 cm'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Teknik</span>
                      <span className="spec-val">{product.specs?.technique || 'Roda Putar Tradisional Mitra'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Kapasitas Cairan</span>
                      <span className="spec-val">{product.specs?.liquidCapacity || '320 ml'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Asal Pengrajin</span>
                      <span className="spec-val">{product.specs?.origin || 'Mitra Pengrajin Bali, Indonesia'}</span>
                    </div>
                  </div>
                  <p className="spec-footer-note">
                    {product.materialsCare}
                  </p>
                </div>
              )}
            </div>

            {/* AKORDION 2: MATERIAL & PERAWATAN */}
            <div className={`accordion-panel ${activeAccordion === 'materials' ? 'open' : ''}`}>
              <button
                className="accordion-trigger"
                onClick={() => setActiveAccordion(activeAccordion === 'materials' ? '' : 'materials')}
              >
                <span className="acc-title">Material & Panduan Perawatan</span>
                <span className="acc-arrow">{activeAccordion === 'materials' ? '▲' : '▼'}</span>
              </button>

              {activeAccordion === 'materials' && (
                <div className="accordion-content">
                  <p>{product.materialsCare}</p>
                  <ul className="care-bullet-points">
                    <li>• Aman digunakan untuk microwave harian dan siklus dishwasher rumah tangga.</li>
                    <li>• Untuk dasar keramik yang unglazed, cuci dengan spons lembut dan keringkan secara merata.</li>
                    <li>• Dibakar pada suhu tinggi 1240°C menghasilkan ketahanan jangka panjang yang kokoh.</li>
                  </ul>
                </div>
              )}
            </div>

            {/* AKORDION 3: PENGIRIMAN & KEMASAN */}
            <div className={`accordion-panel ${activeAccordion === 'shipping' ? 'open' : ''}`}>
              <button
                className="accordion-trigger"
                onClick={() => setActiveAccordion(activeAccordion === 'shipping' ? '' : 'shipping')}
              >
                <span className="acc-title">Informasi Pengiriman & Kemasan Aman</span>
                <span className="acc-arrow">{activeAccordion === 'shipping' ? '▲' : '▼'}</span>
              </button>

              {activeAccordion === 'shipping' && (
                <div className="accordion-content">
                  <p>{product.shippingInfo}</p>
                  <p>Semua pesanan dikemas dengan proteksi ekstra dari gudang pusat CLAYÉ dalam waktu 24 jam kerja dengan garansi 100% ganti baru jika mengalami kerusakan selama pengiriman.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PRODUK PELENGKAP */}
        <section className="pairings-section">
          <div className="pairings-section-header">
            <div>
              <span className="pairings-small-tag">REKOMENDASI KOMBINASI</span>
              <h2 className="pairings-title">Lengkapi Ritual Harian Anda</h2>
            </div>
            <button onClick={() => navigate('/katalog')} className="view-all-objects-link">
              LIHAT SEMUA PRODUK →
            </button>
          </div>

          <div className="pairings-grid">
            {pairings.map((pair) => (
              <div key={pair.id} className="pairing-card" onClick={() => viewProduct(pair.id)}>
                <div className="pairing-img-wrap">
                  <img src={pair.image} alt={pair.name} />
                  {pair.badge === 'ritual' && <span className="pair-match-badge">KOMBINASI PAS</span>}
                </div>
                <div className="pairing-info">
                  <h3 className="pairing-name">{pair.name}</h3>
                  <p className="pairing-sub">{pair.subtitle}</p>
                  <div className="pairing-price-row">
                    <span className="pairing-price">Rp {pair.price.toLocaleString('id-ID')}</span>
                    <button
                      className="pairing-quick-add"
                      title="Tambah ke Keranjang"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(pair.id, 1);
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BANNER KOMITMEN KURASI */}
        <div className="detail-bottom-promise">
          <span className="detail-promise-label">KOMITMEN KURASI CLAYÉ</span>
          <h2 className="detail-promise-title">Dikurasi Teliti dari Studio Pengrajin Berbakat</h2>
          <p className="detail-promise-body">
            Kami memilih untuk tidak memproduksi sendiri secara massal. Sebaliknya, kami mencari, menyeleksi, dan bermitra langsung dengan pengrajin serta studio tembikar independen terbaik untuk menghadirkan karya keramik berkarakter otentik dan bermutu tinggi ke rumah Anda.
          </p>
        </div>
      </div>

      {/* LIGHTBOX FULLSCREEN UNTUK MELIHAT FOTO PENUH BESERTA KODE PRODUK */}
      {isLightboxOpen && (
        <div
          className="claye-lightbox-overlay"
          onClick={() => setIsLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Tampilan penuh ${product.name}`}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null || galleryImages.length <= 1) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 40) {
              if (diff > 0) handleNextSlide();
              else handlePrevSlide();
            }
            setTouchStartX(null);
          }}
        >
          <button
            type="button"
            className="claye-lightbox-close"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Tutup tampilan penuh"
            title="Tutup (ESC)"
          >
            ✕
          </button>

          {galleryImages.length > 1 && (
            <button
              type="button"
              className="claye-lightbox-nav prev"
              onClick={(e) => { e.stopPropagation(); handlePrevSlide(); }}
              aria-label="Foto sebelumnya"
            >
              ‹
            </button>
          )}

          <div className="claye-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImage}
              alt={`${product.name} tampilan penuh`}
              className="claye-lightbox-img"
            />
            <div className="claye-lightbox-caption">
              <span>{product.name}</span>
              {galleryImages.length > 1 && (
                <span className="claye-lightbox-counter">
                  Foto {activeIndex + 1} dari {galleryImages.length}
                </span>
              )}
            </div>
          </div>

          {galleryImages.length > 1 && (
            <button
              type="button"
              className="claye-lightbox-nav next"
              onClick={(e) => { e.stopPropagation(); handleNextSlide(); }}
              aria-label="Foto berikutnya"
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}
