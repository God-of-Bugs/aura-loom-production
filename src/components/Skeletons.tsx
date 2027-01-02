/* Skeleton loading states (Phase 3): same geometry as the real grid/PDP
   so content arriving causes no layout jump. Shimmer is disabled under
   prefers-reduced-motion in globals.css. */
export function PlpSkeleton(){
 return <div className="wrap shopwrap" aria-busy="true"
  aria-label="Loading products">
  <div className="skel skel-crumb"/>
  <div className="skel skel-title"/>
  <div className="skel skel-toolbar"/>
  <div className="grid" aria-hidden="true">
   {Array.from({length:10}).map((_,i)=><div key={i} className="skel-card">
    <div className="skel skel-media"/>
    <div className="skel skel-line w70"/>
    <div className="skel skel-line w45"/>
    <div className="skel skel-line w35"/>
   </div>)}
  </div>
  <span className="sr-only" role="status">Loading products…</span>
 </div>;
}

export function PdpSkeleton(){
 return <div className="wrap" aria-busy="true" aria-label="Loading product">
  <div className="skel skel-crumb"/>
  <div className="pdp" aria-hidden="true">
   <div className="skel skel-pdp-media"/>
   <div>
    <div className="skel skel-title"/>
    <div className="skel skel-line w35"/>
    <div className="skel skel-line w70"/>
    <div className="skel skel-line w45"/>
    <div className="skel skel-btn"/>
   </div>
  </div>
  <span className="sr-only" role="status">Loading product…</span>
 </div>;
}
