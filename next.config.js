	const { i18n } = require('./next-i18next.config.js');

const nextConfig = {
	reactStrictMode: true,
	compress: true,
	i18n,
	images: {
		remotePatterns: [{ protocol: 'https', hostname: 'flagcdn.com' }],
		formats: ['image/avif', 'image/webp'],
		// Each width x format x source image is a billed Vercel transformation.
		// Keep only the widths the site's `sizes` attributes actually need.
		deviceSizes: [640, 828, 1200, 1920],
		imageSizes: [32, 64, 128, 256, 384],
		// Static imports have content-hashed URLs, so cached results never go stale.
		minimumCacheTTL: 2678400,
	},
	env: {},
	poweredByHeader: false,
	compiler: {
		reactRemoveProperties: true,
		removeConsole: {
			exclude: ['error', 'warn'],
		},
	},
};

module.exports = nextConfig;
