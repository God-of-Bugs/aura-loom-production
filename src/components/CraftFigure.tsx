'use client';
// Hairline (MIT, Lucas Marques): one pointer-reactive figure, lazy-loaded so its
// code stays out of the home First Load JS until the craft section renders.
import dynamic from 'next/dynamic';
const Terrain=dynamic(()=>import('@lucasmarkes/hairline/react').then(m=>m.Terrain),{ssr:false,loading:()=><div style={{height:320}} aria-hidden="true"/>});
export default function CraftFigure(){
 return <div style={{'--hairline-plate':'#FAF9F6'} as React.CSSProperties}>
  <Terrain label="Woven terrain, an isometric line figure that answers your pointer" style={{width:'100%',height:320}}/></div>;}
