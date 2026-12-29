function fft(re,im,n,off,st,inv,cos,sin){ // iterative radix2 on strided data via temp
  const a=fft.a,b=fft.b;for(let i=0;i<n;i++){let r=0,x=i,m=n;while(m>1){r=r<<1|x&1;x>>=1;m>>=1}a[r]=re[off+i*st];b[r]=im[off+i*st]}
  for(let s=2;s<=n;s<<=1){const h=s>>1,q=n/s;for(let i=0;i<n;i+=s)for(let j=0;j<h;j++){const c=cos[j*q],d=inv?sin[j*q]:-sin[j*q],k=i+j,l=k+h,x=a[l]*c-b[l]*d,y=a[l]*d+b[l]*c;a[l]=a[k]-x;b[l]=b[k]-y;a[k]+=x;b[k]+=y}}
  for(let i=0;i<n;i++){re[off+i*st]=a[i];im[off+i*st]=b[i]}}
fft.a=new Float64Array(1024);fft.b=new Float64Array(1024);
for(const N of [256,512]){const c=new Float64Array(N/2).map((_,i)=>Math.cos(2*Math.PI*i/N)),s=new Float64Array(N/2).map((_,i)=>Math.sin(2*Math.PI*i/N));
 const re=new Float64Array(N*N).map((_,i)=>i%7),im=new Float64Array(N*N);const t=performance.now();for(let k=0;k<5;k++){for(let y=0;y<N;y++)fft(re,im,N,y*N,1,k&1,c,s);for(let x=0;x<N;x++)fft(re,im,N,x,N,k&1,c,s)}
 console.log(N,'2D FFT ms',(performance.now()-t)/5)}
