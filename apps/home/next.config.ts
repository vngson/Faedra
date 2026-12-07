import type { NextConfig } from 'next';
const config: NextConfig = { ...(process.env.FAEDRA_INTEGRATED==='1'?{distDir:'.next-faedra'}:{}), transpilePackages:['@faedra/navigation'], devIndicators:false, poweredByHeader:false, async redirects() { return [{source:"/index.html",destination:"/",permanent:false}]; } };
export default config;
