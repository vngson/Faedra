import type {NextConfig} from 'next';
const config:NextConfig={...(process.env.FAEDRA_INTEGRATED==='1'?{basePath:'/lexora',distDir:'.next-faedra'}:{}),transpilePackages:['@faedra/navigation'],devIndicators:false,poweredByHeader:false,outputFileTracingExcludes:{'/*':['./runtime/**']},experimental:{proxyClientMaxBodySize:'21mb'}};
export default config;
