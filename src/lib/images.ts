export const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"];

const maxImageBytes = 5 * 1024 * 1024;

export function validateImage(file: File) {
  if (!acceptedImageTypes.includes(file.type)) {
    return "Upload a JPEG, PNG or WebP image.";
  }

  if (file.size > maxImageBytes) {
    return "Image must be 5 MB or smaller.";
  }

  return null;
}
