/**
 * Mengompresi File gambar atau Data URL base64 menjadi JPEG ringkas via Canvas
 * agar muat di localStorage dan cepat disinkronkan ke Supabase antar perangkat.
 */
export function compressImageFile(file, maxWidth = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = async (event) => {
      try {
        const compressed = await compressDataUrl(event.target.result, maxWidth, quality);
        resolve(compressed);
      } catch {
        resolve(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  });
}

export function compressDataUrl(dataUrl, maxWidth = 960, quality = 0.82) {
  return new Promise((resolve) => {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      resolve(dataUrl);
      return;
    }
    // Jika sudah cukup kecil (< 140 KB karakter base64), tidak perlu kompres ulang
    if (dataUrl.length < 140000) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      try {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const result = canvas.toDataURL('image/jpeg', quality);
        resolve(result && result.length < dataUrl.length ? result : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function compressProductImages(product) {
  if (!product) return product;
  const image = await compressDataUrl(product.image);
  const rawThumbs = Array.isArray(product.thumbnails) && product.thumbnails.length > 0
    ? product.thumbnails
    : [image];
  const thumbnails = await Promise.all(rawThumbs.map(t => compressDataUrl(t)));
  return {
    ...product,
    image,
    thumbnails
  };
}
