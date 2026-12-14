
import type { Config } from '@docusaurus/types'
import prismTheme from './src/theme/prismTheme.js'
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import dotenv from 'dotenv';

dotenv.config();

const config: Config = {
	title: 'Engineering Knowledge Base',
	tagline: 'Internal technical documentation',
	url: 'https://luminhkhuong.github.io',
	baseUrl: '/knowledge-base/',
	customFields: {
		firebaseApiKey: process.env.FIREBASE_API_KEY,
		firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN,
		firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
		firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET,
		firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
		firebaseAppId: process.env.FIREBASE_APP_ID,
	},
	organizationName: 'minhkhuong2404',
	projectName: 'docusaurus-knowledge-base-template',
	onBrokenLinks: 'warn',
	clientModules: [
		'./src/clientModules/gtagFix.ts',
		'./src/clientModules/scrollRestoration.ts',
	],
	future: {
		v4: true,
		faster: {
			swcJsLoader: true,
			swcJsMinimizer: true,
			swcHtmlMinimizer: true,
			lightningCssMinimizer: true,
			mdxCrossCompilerCache: true,
			rspackBundler: true, // required flag
			rspackPersistentCache: true, // new flag
		},
	},

	presets: [
		[
			'classic',
			{
				docs: {
					sidebarPath: './sidebars.ts',
					routeBasePath: '/',
					showLastUpdateTime: true,
					showLastUpdateAuthor: true,
					remarkPlugins: [remarkMath],
					rehypePlugins: [[rehypeKatex, { strict: false }]],
				},
				blog: false,
				theme: {
					customCss: './src/css/custom.css',
				},
			}
		]
	],
	plugins: [
		[
			require.resolve('@docusaurus/plugin-google-gtag'),
			{
				trackingID: 'G-79SQQZQMCX',
				anonymizeIP: true,
			},
		],
	],
	markdown: {
		mermaid: true,
	},
	themes: [
		[
			require.resolve("@easyops-cn/docusaurus-search-local"),
			/** @type {import("@easyops-cn/docusaurus-search-local").PluginOptions} */
			({
				indexDocs: true,
				indexBlog: false,
				indexPages: false,
				docsRouteBasePath: '/',
				language: ['en'],
				highlightSearchTermsOnTargetPage: false,
				explicitSearchResultPath: false,
				searchResultLimits: 8,
				searchBarShortcut: false,
				searchBarShortcutHint: false,
				fuzzyMatchingDistance: 0,
				ignoreCssSelectors: [
					'.interactive-diagram-container',
					'pre',
					'.prism-code',
					'.katex',
					'.mermaid',
				],
				ignoreFiles: [
					/technical-knowledge\/dsa\/leetcode-companywise\//,
				],
				hashed: true,
			}),
		],
		'@docusaurus/theme-mermaid'
	],
	themeConfig: {
		image: 'img/social-preview.png',
		metadata: [
			{ name: 'keywords', content: 'development, blog, software, programming, engineering, system design, java, distributed systems, leetcode' },
			{ name: 'description', content: 'Internal technical documentation and interview readiness knowledge base covering Distributed Systems, JVM Concurrency, Database Engine Internals, and Architecture.' },
			{ name: 'author', content: 'Khuong Lu' },
			{ property: 'og:title', content: 'Engineering Knowledge Base' },
			{ property: 'og:description', content: 'Deep-dive technical documentation on Distributed Systems, JVM Concurrency, Database Engine Internals & System Design.' },
			{ property: 'og:type', content: 'website' },
			{ property: 'og:url', content: 'https://luminhkhuong.dev' },
			{ property: 'og:image', content: 'https://luminhkhuong.dev/img/social-preview.png' },
			{ property: 'og:image:width', content: '1200' },
			{ property: 'og:image:height', content: '630' },
			{ property: 'og:image:alt', content: 'Engineering Knowledge Base - Distributed Systems & System Design' },
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:title', content: 'Engineering Knowledge Base' },
			{ name: 'twitter:description', content: 'Deep-dive technical documentation on Distributed Systems, JVM Concurrency, Database Engine Internals & System Design.' },
			{ name: 'twitter:image', content: 'https://luminhkhuong.dev/img/social-preview.png' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
			{ name: 'robots', content: 'index, follow' },
			{ name: 'theme-color', content: '#000000' },
			{ name: 'apple-mobile-web-app-capable', content: 'yes' },
			{ name: 'mobile-web-app-capable', content: 'yes' },
			{ name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
			{ name: 'format-detection', content: 'telephone=no' },
			{ name: 'msapplication-TileColor', content: '#000000' },
			{ name: 'msapplication-config', content: '/browserconfig.xml' },
		],
		headTags: [
			{
				tagName: 'script',
				innerHTML: `
					try {
						var preset = localStorage.getItem('kb_theme_preset') || 'emerald';
						document.documentElement.setAttribute('data-theme-preset', preset);
					} catch (e) {}
				`,
			},
			{
				tagName: 'script',
				innerHTML: `
					if (typeof window !== 'undefined' && !window.gtag) {
						window.dataLayer = window.dataLayer || [];
						window.gtag = function() { window.dataLayer.push(arguments); };
					}
				`,
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'manifest',
					href: '/manifest.json',
				},
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'dns-prefetch',
					href: 'https://fonts.googleapis.com',
				},
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'dns-prefetch',
					href: 'https://fonts.gstatic.com',
				},
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'preconnect',
					href: 'https://fonts.googleapis.com',
				},
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'preconnect',
					href: 'https://fonts.gstatic.com',
					crossorigin: 'anonymous',
				},
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'preload',
					as: 'style',
					href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
				},
			},
			{
				tagName: 'link',
				attributes: {
					rel: 'stylesheet',
					href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
					media: 'print',
					onload: "this.media='all'",
				},
			},
		],
		docs: {
			sidebar: {
				hideable: true,
				autoCollapseCategories: true,
			},
		},
		navbar: {
			title: 'Engineering Knowledge Base',
			logo: {
				alt: 'Engineering Knowledge Base Logo',
				src: '/logo.svg',
				srcDark: '/logo-dark.svg',
			},
			items: [
				{
					type: 'docSidebar',
					sidebarId: 'tutorialSidebar',
					position: 'left',
					label: 'Docs',
				},
				{
					to: '/diagrams',
					label: 'Diagrams',
					position: 'left',
				},
				{
					type: 'dropdown',
					label: 'Practice',
					position: 'left',
					items: [
						{ to: '/arcade', label: 'Engineering Arcade' },
						{ to: '/mock-interview', label: 'Mock Interview Studio' },
						{ to: '/tech-english', label: 'Tech English' },
						{ to: '/leaderboard', label: 'Cosmic Leaderboard' },
						{ to: '/popular', label: 'Most Visited Pages' },
					],
				},
				{
					to: '/hub',
					label: 'Career Hub',
					position: 'left',
				},
				{
					type: 'custom-userNavbarItem',
					position: 'right',
				},
				{ type: 'search', position: 'right' }
			],
		},
		prism: {
			theme: prismTheme,
			darkTheme: prismTheme,
			additionalLanguages: [
				'bash',
				'json',
				'yaml',
				'java'
			],
		},
		colorMode: {
			defaultMode: 'dark',
			disableSwitch: false,
			respectPrefersColorScheme: true,
		},
	},
}

export default config
