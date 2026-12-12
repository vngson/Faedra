import type {NextConfig} from 'next';
const integrated=process.env.FAEDRA_INTEGRATED==='1';
const config:NextConfig={basePath:integrated?'/solora':'',...(integrated?{distDir:'.next-faedra'}:{}),transpilePackages:['@faedra/navigation'],devIndicators:false,poweredByHeader:false};
export default config;
