/** @type {import('next').NextConfig} */
export default {
  images:{
    formats:['image/webp'],
    qualities:[75,85,90],
    deviceSizes:[360,420,640,828,1080,1280,1920],
    imageSizes:[64,76,140,256,384],
    remotePatterns:[{protocol:'https',hostname:'**'}]
  },
  compress:true,
  poweredByHeader:false,
  async headers(){return [{source:'/:path*',headers:[
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'X-Frame-Options',value:'SAMEORIGIN'},
    {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
    {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
    {key:'Strict-Transport-Security',value:'max-age=31536000; includeSubDomains'}
  ]}];}
};
