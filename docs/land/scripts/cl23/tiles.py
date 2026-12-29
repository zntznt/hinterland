import math,urllib.request,io,os,sys,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/tile/'
from concurrent.futures import ThreadPoolExecutor
def get(a):
    z,x,y=a; f=f'{D}{z}_{x}_{y}.png'
    if not os.path.exists(f):
        import subprocess;subprocess.run(['curl','-sf','-m','60','-o',f,f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],check=True)
    im=np.asarray(Image.open(f).convert('RGB')).astype(float); return im[...,0]*256+im[...,1]+im[...,2]/256-32768
def terrain(lat0,lon0,nx,ny,dx,z=8):
    """grid centred lat0,lon0, dx km; row 0 = south"""
    xs=(np.arange(nx)-nx/2+.5)*dx; ys=(np.arange(ny)-ny/2+.5)*dx
    n=int(max(1,round(dx/ (156.543*math.cos(math.radians(lat0))/2**z))))
    out=np.zeros((ny,nx)); sub=(np.arange(n)+.5)/n-.5
    acc=0
    W=2**z*256
    lonf=lambda X:lon0+X/(111.32*math.cos(math.radians(lat0)))
    px=lambda lon:(lon+180)/360*W
    py=lambda lat:(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*W
    X=px(lonf((xs[:,None]+sub*dx).ravel())); Y=py(lat0+((ys[:,None]+sub*dx).ravel())/110.95)
    X=X.astype(int);Y=Y.astype(int)
    tx=range(X.min()//256,X.max()//256+1);ty=range(Y.min()//256,Y.max()//256+1)
    L=[(z,a,b) for a in tx for b in ty]
    with ThreadPoolExecutor(8) as ex: T=dict(zip(L,ex.map(get,L)))
    big=np.block([[T[(z,a,b)] for a in tx] for b in ty])
    big=np.maximum(big,0)
    g=big[np.ix_(Y-ty[0]*256,X-tx[0]*256)]
    return xs,ys,g.reshape(ny,n,nx,n).mean((1,3))
