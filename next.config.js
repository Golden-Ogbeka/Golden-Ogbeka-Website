	const { i18n } = require('./next-i18next.config.js');

const nextConfig = {
	reactStrictMode: true,
	compress: true,
	i18n,
	images: {
		remotePatterns: [{ protocol: 'https', hostname: 'flagcdn.com' }],
		formats: ['image/avif', 'image/webp'],
		deviceSizes: [640, 750, 828, 1080, 1200, 1920],
		imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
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
