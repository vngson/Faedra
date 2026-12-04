import type { NextConfig } from 'next';
const config: NextConfig = { devIndicators:false, poweredByHeader:false, async redirects() { return [{source:"/index.html",destination:"/",permanent:false}]; } };
export default config;
