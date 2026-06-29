const imageAssetRoot = 'assets/images/';
const fileNamePattern = /^[^/\\]+\.(?:avif|gif|jpe?g|png|webp)$/i;

export const fallbackTripImage = `${imageAssetRoot}reef1.jpg`;

export const resolveTripImageSource = (imagePath = ''): string => {
  const normalizedPath = imagePath.trim().replace(/\\/g, '/');

  if (!normalizedPath) {
    return fallbackTripImage;
  }

  if (/^(?:https?:|data:|blob:)/i.test(normalizedPath)) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith('/assets/images/')) {
    return normalizedPath.slice(1);
  }

  if (normalizedPath.startsWith('assets/images/')) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith('/images/')) {
    return `assets${normalizedPath}`;
  }

  if (normalizedPath.startsWith('images/')) {
    return `assets/${normalizedPath}`;
  }

  if (fileNamePattern.test(normalizedPath)) {
    return `${imageAssetRoot}${normalizedPath}`;
  }

  return normalizedPath;
};
