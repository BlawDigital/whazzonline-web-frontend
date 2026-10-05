export function BrandWordmark({ className = "" }: { className?: string }) {
  return <span role="img" aria-label="Whazz" className={className} style={{fontFamily:'Poppins, sans-serif',fontSize:30,fontWeight:800,letterSpacing:-1,lineHeight:1,whiteSpace:'nowrap'}}><span aria-hidden="true" style={{color:'#0095ff'}}>W</span><span aria-hidden="true" style={{color:'#26bc55'}}>h</span><span aria-hidden="true" style={{color:'#f6d918'}}>a</span><span aria-hidden="true" style={{color:'#0095ff'}}>zz</span></span>;
}
