import type {NextConfig} from 'next';
const config:NextConfig={devIndicators:false,poweredByHeader:false,outputFileTracingExcludes:{'/*':['./runtime/**']},experimental:{proxyClientMaxBodySize:'21mb'}};
export default config;
