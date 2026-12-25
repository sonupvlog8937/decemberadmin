/**
 * Client-side image compression targeting 100 KB - 200 KB.
 * - Skips SVG / non-raster files.
 * - Does not re-encode or inflate files already <= maxKB.
 * - Uses binary search over JPEG quality, with progressive downscaling if needed.
 */
export const compressImageFile = (
  file,
  { minKB = 100, maxKB = 200, maxWidth = 1400, maxHeight = 1400 } = {},
) => {
  return new Promise((resolve, reject) => {
    if (!file || file.type === 'image/svg+xml' || !file.type?.startsWith('image/')) {
      resolve(file);
      return;
    }

    const originalKB = file.size / 1024;
    if (originalKB <= maxKB) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;

      img.onload = async () => {
        try {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;

          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }

          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable'));
            return;
          }

          const renderAtSize = (w, h) => {
            canvas.width = w;
            canvas.height = h;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
          };

          const toBlobAtQuality = (q) =>
            new Promise((res, rej) => {
              canvas.toBlob(
                (blob) => (blob ? res(blob) : rej(new Error('Image compression failed'))),
                'image/jpeg',
                q,
              );
            });

          const findBestBlob = async () => {
            let low = 0.35;
            let high = 0.94;
            let bestUnderMax = null;
            let smallest = null;

            for (let i = 0; i < 7; i++) {
              const mid = Number(((low + high) / 2).toFixed(3));
              const blob = await toBlobAtQuality(mid);
              const sizeKB = blob.size / 1024;

              if (!smallest || blob.size < smallest.size) {
                smallest = blob;
              }

              if (sizeKB >= minKB && sizeKB <= maxKB) {
                return blob;
              }

              if (sizeKB > maxKB) {
                high = mid - 0.01;
              } else {
                bestUnderMax = blob;
                low = mid + 0.01;
              }

              if (low > high) break;
            }

            return bestUnderMax || smallest;
          };

          let finalBlob = null;
          let curW = width;
          let curH = height;

          for (let pass = 0; pass < 4; pass++) {
            renderAtSize(curW, curH);
            const candidate = await findBestBlob();
            finalBlob = candidate;
            if (candidate && candidate.size / 1024 <= maxKB) {
              break;
            }
            curW = Math.max(320, Math.round(curW * 0.8));
            curH = Math.max(320, Math.round(curH * 0.8));
          }

          if (!finalBlob) {
            resolve(file);
            return;
          }

          const baseName = (file.name || 'image').replace(/\.[^/.]+$/, '');
          const compressedFile = new File([finalBlob], `${baseName}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });

          console.log(
            `🖼️ Image compressed: ${originalKB.toFixed(1)}KB -> ${(compressedFile.size / 1024).toFixed(1)}KB`,
          );

          resolve(compressedFile);
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = () => reject(new Error('Failed to load image'));
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
  });
};
