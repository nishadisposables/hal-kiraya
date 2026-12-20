/**
 * Canvas-based WebP compressor.
 * Two presets:
 *   COMPULSORY (machine & produce): maxSize 800px, quality 0.7
 *   OPTIONAL  (receipts):           maxSize 600px, quality 0.6
 */

export async function compressImage(
  file: File,
  maxSize: number,
  quality: number
): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        // Downscale if larger than maxSize
        if (width > height && width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        } else if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);

        // Encode as WebP
        const dataUrl = canvas.toDataURL('image/webp', quality);
        const base64 = dataUrl.split(',')[1];
        const binary = atob(base64);
        const mime = 'image/webp';
        const array = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          array[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([array], { type: mime });
        resolve(new File([blob], file.name, { type: mime }));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
