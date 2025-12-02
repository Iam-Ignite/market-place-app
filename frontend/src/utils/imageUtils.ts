/**
 * Image Utility Functions
 * Handles image compression and base64 conversion for MongoDB storage
 */

import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';

export interface CompressedImageResult {
  base64: string;
  mimeType: string;
  width: number;
  height: number;
  fileSize: number;
}

/**
 * Compress and convert image to base64
 * @param uri - Local file URI from ImagePicker
 * @param maxWidth - Maximum width (default: 800)
 * @param maxHeight - Maximum height (default: 600)
 * @param quality - Compression quality 0-1 (default: 0.7)
 * @returns Base64 data URI string
 */
export async function compressAndConvertToBase64(
  uri: string,
  maxWidth: number = 800,
  maxHeight: number = 600,
  quality: number = 0.7
): Promise<string> {
  try {
    // Get original image info
    const imageInfo = await FileSystem.getInfoAsync(uri);
    console.log('Original image size:', imageInfo.size, 'bytes');

    // Compress and resize image
    const manipResult = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: maxWidth,
            height: maxHeight,
          },
        },
      ],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

    if (!manipResult.base64) {
      throw new Error('Failed to generate base64 from image');
    }

    // Create data URI
    const dataUri = `data:image/jpeg;base64,${manipResult.base64}`;

    // Calculate approximate size in bytes (base64 is ~33% larger than binary)
    const estimatedSize = (manipResult.base64.length * 3) / 4;
    console.log('Compressed image size:', Math.round(estimatedSize / 1024), 'KB');
    console.log('Image dimensions:', manipResult.width, 'x', manipResult.height);

    return dataUri;
  } catch (error) {
    console.error('Error compressing image:', error);
    throw new Error('Failed to compress image');
  }
}

/**
 * Compress multiple images to base64
 * @param uris - Array of local file URIs
 * @param onProgress - Progress callback (current, total)
 * @returns Array of base64 data URI strings
 */
export async function compressMultipleImages(
  uris: string[],
  onProgress?: (current: number, total: number) => void
): Promise<string[]> {
  const results: string[] = [];

  for (let i = 0; i < uris.length; i++) {
    const uri = uris[i];

    if (onProgress) {
      onProgress(i + 1, uris.length);
    }

    try {
      const base64 = await compressAndConvertToBase64(uri);
      results.push(base64);
    } catch (error) {
      console.error(`Failed to compress image ${i + 1}:`, error);
      throw error;
    }
  }

  return results;
}

/**
 * Validate image size before processing
 * @param uri - Local file URI
 * @param maxSizeMB - Maximum file size in MB (default: 10)
 * @returns true if valid, throws error otherwise
 */
export async function validateImageSize(
  uri: string,
  maxSizeMB: number = 10
): Promise<boolean> {
  try {
    const imageInfo = await FileSystem.getInfoAsync(uri);

    if (!imageInfo.exists || !imageInfo.size) {
      throw new Error('Invalid image file');
    }

    const sizeMB = imageInfo.size / (1024 * 1024);

    if (sizeMB > maxSizeMB) {
      throw new Error(
        `Image size (${sizeMB.toFixed(2)}MB) exceeds maximum (${maxSizeMB}MB)`
      );
    }

    return true;
  } catch (error) {
    console.error('Image validation error:', error);
    throw error;
  }
}

/**
 * Get image dimensions
 * @param uri - Local file URI or data URI
 * @returns Object with width and height
 */
export async function getImageDimensions(uri: string): Promise<{ width: number; height: number }> {
  try {
    const result = await ImageManipulator.manipulateAsync(uri, [], {});
    return {
      width: result.width,
      height: result.height,
    };
  } catch (error) {
    console.error('Error getting image dimensions:', error);
    throw new Error('Failed to get image dimensions');
  }
}

/**
 * Check if string is a valid data URI
 * @param str - String to check
 * @returns true if valid data URI
 */
export function isDataUri(str: string): boolean {
  return str.startsWith('data:image/');
}

/**
 * Extract mime type from data URI
 * @param dataUri - Data URI string
 * @returns Mime type or null
 */
export function getMimeTypeFromDataUri(dataUri: string): string | null {
  const match = dataUri.match(/^data:([^;]+);base64,/);
  return match ? match[1] : null;
}
