export const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'Artisan Ceramic Bowls Collection',
    subtitle: 'Mangkuk keramik stoneware bermotif etnik & bohemian dengan berbagai pilihan kode',
    category: 'Mangkuk',
    price: 45000,
    usdPrice: 15,
    oldPrice: 55000,
    image: '/assets/images/katalog_bowl.jpg',
    thumbnails: [
      '/assets/images/katalog_bowl.jpg',
      '/assets/images/product_bowl.jpg',
      '/assets/images/product_neko_bowl.jpg',
      '/assets/images/product_neko_bowl_studio.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'terlaris',
    batchInfo: 'BATCH KURASI NO. 01 • EDISI SPESIAL MANGKUK ETNIK',
    editionInfo: 'KURASI ARTISAN NUSANTARA • 7 PILIHAN MOTIF',
    rating: 5.0,
    reviews: 142,
    stock: 35,
    description: 'Koleksi mangkuk keramik berkualitas tinggi dengan motif artistik bergaya etnik dan geometris nusantara. Tahan panas, aman untuk makanan (food-grade), dan cocok untuk mangkuk saji, sup, sereal, maupun hidangan penutup harian Anda. Tersedia dalam 7 pilihan varian kode produk.',
    productCodes: [
      'CER-BWL-001',
      'CER-BWL-002',
      'CER-BWL-003',
      'CER-BWL-004',
      'CER-BWL-005',
      'CER-BWL-006',
      'CER-BWL-007'
    ],
    specs: {
      height: '7.0 cm',
      dryWeight: 'Sekitar 320 gram',
      rimDiameter: '15.0 cm',
      technique: 'Cetakan Presisi & Hand-Glazed Motif',
      liquidCapacity: '550 ml',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1240°C',
      clay: 'Keramik Stoneware Berkualitas'
    },
    materialsCare: '100% Food-Safe bebas timbal dan kadmium. Aman untuk microwave dan mesin pencuci piring (dishwasher).',
    shippingInfo: 'Dikemas dari studio CLAYÉ Palembang menggunakan proteksi bubble wrap tebal dan kardus ganda bergaransi aman sampai di tempat.'
  },
  {
    id: 2,
    name: 'Cat Paw Graphic Mugs',
    subtitle: 'Cangkir keramik motif tapak kucing menggemaskan hitam-putih',
    category: 'Cangkir & Mug',
    price: 38000,
    usdPrice: 12,
    oldPrice: 45000,
    image: '/assets/images/katalog_cup.jpg',
    thumbnails: [
      '/assets/images/katalog_cup.jpg',
      '/assets/images/product_mug.jpg',
      '/assets/images/product_neko_mug.jpg',
      '/assets/images/product_dusk_mug.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'pilihan',
    batchInfo: 'BATCH KURASI NO. 02 • KOLEKSI KUCING LUCU',
    editionInfo: 'KURASI ARTISAN MUG • 2 PILIHAN MOTIF',
    rating: 4.9,
    reviews: 98,
    stock: 24,
    description: 'Cangkir keramik motif tapak kucing (cat paws) dengan gaya monokrom minimalis. Gagang kokoh dan nyaman digenggam, ideal untuk kopi, teh, susu, atau minuman favorit lainnya setiap hari.',
    productCodes: [
      'CER-CUP-001',
      'CER-CUP-002'
    ],
    specs: {
      height: '9.5 cm',
      dryWeight: 'Sekitar 310 gram',
      rimDiameter: '8.2 cm',
      technique: 'High-fire Stoneware Sublimasi Berkualitas',
      liquidCapacity: '350 ml',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1200°C',
      clay: 'Porcelain Stoneware Halus'
    },
    materialsCare: 'Aman untuk microwave dan mesin cuci piring. Mudah dibersihkan dan tidak meninggalkan noda teh/kopi.',
    shippingInfo: 'Dikemas menggunakan box tebal dan pelindung anti-benturan dengan garansi retur jika pecah saat pengantaran COD.'
  },
  {
    id: 3,
    name: 'Blue Plaid Ceramic Mug',
    subtitle: 'Cangkir keramik bermotif kotak-kotak biru klasik elegan',
    category: 'Cangkir & Mug',
    price: 35000,
    usdPrice: 11,
    oldPrice: null,
    image: '/assets/images/katalog_mug.jpg',
    thumbnails: [
      '/assets/images/katalog_mug.jpg',
      '/assets/images/product_dusk_mug.jpg',
      '/assets/images/product_mug.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'esensial',
    batchInfo: 'BATCH KURASI NO. 03 • EDISI KLASIK TARTAN',
    editionInfo: 'KOLEKSI ESENSIAL HARIAN • 1 MODEL',
    rating: 4.8,
    reviews: 64,
    stock: 15,
    description: 'Mug keramik bergaya klasik modern dengan pola garis kotak-kotak biru tua di atas permukaan putih gading yang bersih. Gagang ergonomis dengan kapasitas pas untuk menemani aktivitas bekerja atau bersantai Anda.',
    productCodes: [], // Tanpa pilihan kode produk karena produk tunggal
    specs: {
      height: '10.0 cm',
      dryWeight: 'Sekitar 330 gram',
      rimDiameter: '8.5 cm',
      technique: 'Glazed Stoneware Motif Tartan',
      liquidCapacity: '360 ml',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1240°C',
      clay: 'Stoneware Putih Halus'
    },
    materialsCare: 'Aman untuk minuman panas mendidih maupun dingin, food-grade 100%, microwave & dishwasher safe.',
    shippingInfo: 'Diantar langsung oleh kurir tim CLAYÉ di Kota Palembang dengan jaminan keamanan produk.'
  },
  {
    id: 4,
    name: 'Artisan Floral Ceramic Plates',
    subtitle: 'Piring keramik saji motif batik floral dengan border anyaman terakota (4 varian motif)',
    category: 'Peralatan Makan',
    price: 48000,
    usdPrice: 16,
    oldPrice: 58000,
    image: '/assets/images/katalog_plate_1.jpg',
    thumbnails: [
      '/assets/images/katalog_plate_1.jpg',
      '/assets/images/katalog_plate_2.jpg',
      '/assets/images/katalog_plate_3.jpg',
      '/assets/images/product_plate.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'baru',
    batchInfo: 'BATCH KURASI NO. 04 • KOLEKSI PIRING FLORAL',
    editionInfo: 'KURASI ARTISAN NUSANTARA • 4 PILIHAN MOTIF',
    rating: 5.0,
    reviews: 48,
    stock: 30,
    description: 'Piring keramik saji stoneware bermotif batik floral dan geometris yang dipadukan dengan aksen border terakota klasik. Dibuat presisi dengan tepian cekung ergonomis, sangat cocok untuk hidangan utama, pasta, salad, maupun sajian istimewa keluarga. Tersedia dalam 4 varian kode motif unik (CER-PLT-001 s/d CER-PLT-004).',
    productCodes: [
      'CER-PLT-001',
      'CER-PLT-002',
      'CER-PLT-003',
      'CER-PLT-004'
    ],
    specs: {
      height: '4.5 cm',
      dryWeight: 'Sekitar 420 gram',
      rimDiameter: '20.5 cm',
      technique: 'Underglaze Ceramic Printing & Hand-finish Rim',
      liquidCapacity: 'Sajian Porsi Utama (8.5 inch)',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1250°C',
      clay: 'Keramik Stoneware Berkualitas'
    },
    materialsCare: '100% Food-Grade bebas timbal. Aman digunakan di microwave, oven ringan, dan mesin pencuci piring.',
    shippingInfo: 'Dikemas dari studio CLAYÉ Palembang dengan bubble wrap tebal berlapis serta kardus proteksi bergaransi pengiriman COD.'
  },
  {
    id: 5,
    name: 'Modern Indigo Ceramic Plates',
    subtitle: 'Piring saji keramik modern motif indigo kontemporer dengan list emas elegan (4 varian motif)',
    category: 'Peralatan Makan',
    price: 52000,
    usdPrice: 17,
    oldPrice: 62000,
    image: '/assets/images/katalog_plate_3.jpg',
    thumbnails: [
      '/assets/images/katalog_plate_3.jpg',
      '/assets/images/katalog_plate_1.jpg',
      '/assets/images/product_plate.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'pilihan',
    batchInfo: 'BATCH KURASI NO. 05 • EDISI INDIGO KONTEMPORER',
    editionInfo: 'KURASI ARTISAN NUSANTARA • 4 PILIHAN MOTIF',
    rating: 4.9,
    reviews: 36,
    stock: 25,
    description: 'Piring keramik bertema Modern Indigo dengan sentuhan gaya kontemporer dan rim beraksen emas halus. Pilihan sempurna untuk sajian estetis modern, cafe-style plating, maupun jamuan makan malam elegan. Tersedia dalam 4 varian kode motif memikat (CER-PLT-005 s/d CER-PLT-008).',
    productCodes: [
      'CER-PLT-005',
      'CER-PLT-006',
      'CER-PLT-007',
      'CER-PLT-008'
    ],
    specs: {
      height: '3.8 cm',
      dryWeight: 'Sekitar 400 gram',
      rimDiameter: '20.0 cm',
      technique: 'Glaze Indigo & Rim Aksen Gold Trim',
      liquidCapacity: 'Sajian Piring Datar / Semi-Cekung (8 inch)',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1240°C',
      clay: 'Porcelain Stoneware Halus'
    },
    materialsCare: 'Food-safe 100%. Untuk mempertahankan keindahan aksen rim emas, disarankan mencuci manual dengan spons lembut.',
    shippingInfo: 'Dikemas ekstra aman dengan segel pelindung anti-benturan dan proteksi kardus ganda kurir COD Palembang.'
  },
  {
    id: 6,
    name: 'Royal Heritage Ceramic Tableware Set',
    subtitle: 'Satu set lengkap peralatan makan keramik vintage premium dengan box eksklusif',
    category: 'Peralatan Makan',
    price: 275000,
    usdPrice: 85,
    oldPrice: 320000,
    image: '/assets/images/katalog_tableware_set.jpg',
    thumbnails: [
      '/assets/images/katalog_tableware_set.jpg',
      '/assets/images/product_silver_teaset.jpg',
      '/assets/images/product_teapot.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'eksklusif',
    batchInfo: 'BATCH KURASI NO. 06 • FULL DINNERWARE SET',
    editionInfo: 'SATU SET LENGKAP • PIRING, MANGKUK, MUG & BOX',
    rating: 5.0,
    reviews: 22,
    stock: 10,
    description: 'Satu set lengkap peralatan makan keramik bermotif ornamen floral vintage nusantara dengan kombinasi warna toska, kuning kunyit, dan hijau klasik. Terdiri dari piring saji, mangkuk sup, cangkir mug, mangkuk saus/tatakan, lengkap dengan kotak kemasan koleksi (gift box) eksklusif. Sangat cocok sebagai kado pernikahan, bingkisan istimewa, maupun koleksi jamuan makan keluarga mewah.',
    productCodes: [], // Produk satu set lengkap utuh tanpa kode varian
    specs: {
      height: 'Set Lengkap (Multi-item)',
      dryWeight: 'Sekitar 2.800 gram (Termasuk Gift Box)',
      rimDiameter: 'Piring 21 cm, Mangkuk 14 cm, Mug 8 cm',
      technique: 'Underglaze Fine Ceramic Porcelain with Gift Box',
      liquidCapacity: 'Set Multi-Piece Tableware',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1280°C',
      clay: 'Fine Bone Porcelain Stoneware'
    },
    materialsCare: 'Food-grade 100%, microwave & dishwasher safe. Kemasan gift box tebal cocok untuk hadiah langsung.',
    shippingInfo: 'Dikemas berlapis-lapis dengan foam proteksi khusus, bubble wrap tebal, dan kardus pelindung khusus pengiriman aman COD di Kota Palembang.'
  },
  {
    id: 7,
    name: 'Moroccan Mandala Ceramic Bowls',
    subtitle: 'Mangkuk keramik bermotif mandala mediterania biru toska bertekstur halus',
    category: 'Mangkuk',
    price: 48000,
    usdPrice: 16,
    oldPrice: 58000,
    image: '/assets/images/katalog_moroccan_bowl.jpg',
    thumbnails: [
      '/assets/images/katalog_moroccan_bowl.jpg',
      '/assets/images/katalog_bowl.jpg',
      '/assets/images/product_bowl.jpg',
      '/assets/images/product_neko_bowl_studio.jpg'
    ],
    imageFit: 'contain',
    imageScale: 100,
    badge: 'pilihan',
    batchInfo: 'BATCH KURASI NO. 07 • EDISI MANDALA ETNIK',
    editionInfo: 'KURASI ARTISAN NUSANTARA • MOTIF MAROKO VINTAGE',
    rating: 5.0,
    reviews: 18,
    stock: 24,
    description: 'Mangkuk keramik artisan dengan sentuhan pola ornamen mandala maroko bernuansa biru kobalt dan toska elegan pada permukaan putih bersih. Desain melingkar yang simetris dan detail yang presisi memberikan tampilan mewah saat menyajikan sup hangat, ramen, salad segar, atau hidangan pencuci mulut. Sangat kokoh, tebal, dan tahan suhu tinggi.',
    productCodes: [
      'CER-BWL-008'
    ],
    specs: {
      height: '7.5 cm',
      dryWeight: 'Sekitar 340 gram',
      rimDiameter: '15.5 cm',
      technique: 'Fine Underglaze Ceramic Transfer & Glossy Finish',
      liquidCapacity: '600 ml',
      origin: 'Studio Keramik Mitra CLAYÉ',
      firing: 'Pembakaran Suhu Tinggi 1260°C',
      clay: 'Porcelain Stoneware Food-Grade'
    },
    materialsCare: '100% Food-Safe, bebas timbal dan kadmium. Aman digunakan di dalam microwave, oven, maupun mesin pencuci piring (dishwasher).',
    shippingInfo: 'Dikemas khusus dengan pelindung bubble wrap ekstra tebal dan lapisan karton ganda untuk pengiriman COD aman langsung di wilayah Kota Palembang.'
  }
];

export const CATEGORIES = [
  'Semua',
  'Cangkir & Mug',
  'Mangkuk',
  'Peralatan Makan',
  'Vas',
  'Kopi & Teh',
  'Edisi Terbatas'
];

export const products = INITIAL_PRODUCTS;
export default INITIAL_PRODUCTS;
