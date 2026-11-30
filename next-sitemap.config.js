/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://www.goldenogbeka.com',
  generateRobotsTxt: true,
  exclude: ['/404', '/*/404'],
  robotsTxtOptions: {
    policies: [
      { userAgent: '*', allow: '/' },
    ],
  },
};
