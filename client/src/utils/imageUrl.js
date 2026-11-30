/**
 * Utility to resolve image URLs properly in both development and production.
 * Handles permanent full URLs (Cloudinary CDN, Unsplash, external) and legacy relative (/uploads/...) paths.
 */
export function getImageUrl(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return '';

  // If already an absolute URL (Cloudinary CDN, external image, or preview blob/data URL)
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:') ||
    imagePath.startsWith('blob:')
  ) {
    return imagePath;
  }

  // Handle legacy relative /uploads/... path if backend is deployed on a decoupled origin
  const apiUrl = import.meta.env.VITE_API_URL || '';
  if (apiUrl.startsWith('http://') || apiUrl.startsWith('https://')) {
    const origin = apiUrl.replace(/\/api\/?$/, '');
    return `${origin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  }

  return imagePath;
}
