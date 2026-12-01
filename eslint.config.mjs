import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = [
	...nextCoreWebVitals,
	{
		rules: {
			// New in eslint-plugin-react-hooks 7. The flagged effects deliberately read browser-only
			// state (localStorage, matchMedia, router.query once ready) after hydration so static
			// pages render identically on server and client.
			'react-hooks/set-state-in-effect': 'off',
		},
	},
	{
		ignores: ['.next/**', 'out/**', 'node_modules/**', 'public/**', 'next-env.d.ts'],
	},
];

export default eslintConfig;
