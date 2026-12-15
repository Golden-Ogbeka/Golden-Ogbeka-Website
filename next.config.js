	const { i18n } = require('./next-i18next.config.js');

const nextConfig = {
	reactStrictMode: true,
	compress: true,
	i18n,
	images: {
		// Images are served as static files, never through Vercel's optimizer: its free tier
		// (5,000 transformations a month) is too small for this many screenshots, and images
		// error once it runs out. Keep new files in public/ web-sized instead.
		unoptimized: true,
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
