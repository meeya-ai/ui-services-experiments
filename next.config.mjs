// Try to load optional user config
let userConfig;
try {
  userConfig = await import('./v0-user-next.config.js');
} catch {
  // Ignore error if file doesn't exist
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    webpackBuildWorker: true,
    parallelServerBuildTraces: true,
    parallelServerCompiles: true,
  },
};

// Merge user config if present
mergeConfig(nextConfig, userConfig?.default ?? userConfig);

function mergeConfig(target, source) {
  if (!source) return;

  for (const key in source) {
    // If both are objects (and not arrays), merge deeply
    if (
      typeof target[key] === 'object' &&
      !Array.isArray(target[key]) &&
      target[key] !== null
    ) {
      target[key] = {
        ...target[key],
        ...source[key],
      };
    } else {
      // Otherwise, overwrite
      target[key] = source[key];
    }
  }
}

export default nextConfig;
