// Photos are made smaller in the browser before they're kept: a phone photo is 3–5 MB, the
// same photo with its long side at 2000px is a few hundred KB and still sharp enough to read,
// and every file is stored in the database. PDFs, small files (a screenshot stays a crisp
// PNG) and anything the browser can't decode are sent as they are.

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
/** At or below this size a file is kept as it is. */
const SMALL_BYTES = 300 * 1024;

/**
 * The image as a JPEG whose long side is at most `max` px, turned upright from the camera's
 * orientation, with transparent parts on white. Null when it can't be decoded here.
 */
export async function shrinkImage(file: Blob, max: number, quality = 0.82): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      return null;
    }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  } catch {
    return null;
  }
}

/**
 * A photo about to be kept (a receipt, a transfer proof, an attachment, a document): a
 * smaller JPEG copy when that saves space, otherwise the file itself.
 */
export async function compactPhoto(file: File): Promise<File> {
  if (!PHOTO_TYPES.includes(file.type) || file.size <= SMALL_BYTES) return file;
  const smaller = await shrinkImage(file, 2000);
  if (!smaller || smaller.size >= file.size) return file;
  const name = `${file.name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`;
  return new File([smaller], name, { type: 'image/jpeg', lastModified: file.lastModified });
}
