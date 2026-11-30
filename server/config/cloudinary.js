const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

/**
 * Check if Cloudinary credentials are fully configured in the environment
 */
const isCloudinaryConfigured = () => {
  return Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET) ||
      process.env.CLOUDINARY_URL
  );
};

// Initialize Cloudinary
if (isCloudinaryConfigured()) {
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config();
  } else {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });
  }
  console.log('Cloudinary permanent cloud image storage is configured and active.');
} else {
  console.warn(
    '[CityFix Storage Warning] Cloudinary credentials not detected in environment. Using local disk fallback. For permanent production storage on Render, configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
  );
}

/**
 * Upload a memory buffer stream directly to Cloudinary
 * @param {Buffer} buffer - File buffer from multer memoryStorage
 * @param {Object} options - Cloudinary upload options
 * @returns {Promise<{ url: string, publicId: string }>}
 */
const uploadToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'cityfix/complaints',
        resource_type: 'image',
        transformation: [
          { quality: 'auto', fetch_format: 'auto' }
        ],
        ...options
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary stream upload error:', error);
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
};

/**
 * Delete an image from Cloudinary by its public ID
 * @param {string} publicId - Cloudinary public_id
 */
const deleteFromCloudinary = async (publicId) => {
  if (!isCloudinaryConfigured() || !publicId) return;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (err) {
    console.error('Cloudinary deletion error for public ID', publicId, ':', err.message);
  }
};

/**
 * Extract public_id from a Cloudinary secure URL
 * e.g. https://res.cloudinary.com/demo/image/upload/v1234567/cityfix/complaints/img-123.jpg -> cityfix/complaints/img-123
 * @param {string} url - Full Cloudinary URL
 * @returns {string|null}
 */
const extractPublicIdFromUrl = (url) => {
  if (!url || typeof url !== 'string' || !url.includes('cloudinary.com')) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return match ? match[1] : null;
};

/**
 * Unified file upload handler:
 * Uploads to Cloudinary if configured; otherwise saves to local uploads directory as a fallback.
 * @param {Object} file - Multer file object (with buffer)
 * @param {string} folder - Target folder/category name
 * @returns {Promise<{ url: string, publicId: string }>}
 */
const processUploadedFile = async (file, folder = 'cityfix/complaints') => {
  if (!file || !file.buffer) {
    return { url: '', publicId: '' };
  }

  // Primary: Upload to Cloudinary for permanent storage
  if (isCloudinaryConfigured()) {
    return await uploadToCloudinary(file.buffer, { folder });
  }

  // Fallback: Local disk storage (for offline local development)
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const ext = path.extname(file.originalname) || '.jpg';
  const filename = 'img-' + uniqueSuffix + ext;
  const filePath = path.join(uploadsDir, filename);

  fs.writeFileSync(filePath, file.buffer);
  return {
    url: `/uploads/${filename}`,
    publicId: ''
  };
};

/**
 * Unified file deletion handler:
 * Deletes from Cloudinary if Cloudinary URL or publicId provided;
 * Deletes from local disk if local /uploads/ path.
 * @param {string} imageUrl - Stored image URL
 * @param {string} publicId - Stored public ID (optional)
 */
const deleteUploadedImage = async (imageUrl, publicId = '') => {
  if (!imageUrl || typeof imageUrl !== 'string') return;

  try {
    const targetPublicId = publicId || extractPublicIdFromUrl(imageUrl);
    if (targetPublicId && isCloudinaryConfigured()) {
      await deleteFromCloudinary(targetPublicId);
      return;
    }

    if (imageUrl.startsWith('/uploads/')) {
      const localPath = path.join(__dirname, '..', imageUrl);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    }
  } catch (err) {
    console.error('Error during image cleanup:', err.message);
  }
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicIdFromUrl,
  processUploadedFile,
  deleteUploadedImage
};
