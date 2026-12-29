import json,math,numpy as np
from tiles import terrain
g0=9.81;L=2.5e6;Rv=461.5;Rd=287.;cp=1004.
def es(T): return 611.2*np.exp(17.67*(T-273.15)/(T-29.65))
def gm(T,p):  # moist adiabatic lapse, K/m
    r=.622*es(T)/(p-es(T)); return g0*(1+L*r/(Rd*T))/(cp+L*L*r*.622/(Rd*T*T))
def forcing(f,rainmin=.1):
    H=json.load(open(f))['hourly']; E=json.load(open(f.replace('g_','t_')))['hourly']; assert E['time']==H['time']; H.update({k:E[k] for k in E}); a={k:np.array([np.nan if v is None else v for v in H[k]],float) for k in H if k!='time'}
    mon=np.array([int(t[5:7]) for t in H['time']]); yrs=len(mon)/8766
    T0=a['temperature_2m']+273.15;T8=a['temperature_850hPa']+273.15;z=a['geopotential_height_850hPa']
    W=a['total_column_integrated_water_vapour'];U=a['wind_speed_850hPa'];D=a['wind_direction_850hPa'];P=a['precipitation']
    gam=(T0-T8)/z
    N=json.load(open(f.replace('g_','n_')))['daily']; nm=np.array([int(t[5:7]) for t in N['time']]); ns=np.array([x or 0 for x in N['precipitation_sum']],float)
    n30=np.array([ns[nm==m].sum()/30 for m in range(1,13)]); n4=np.array([P[mon==m].sum()/yrs for m in range(1,13)])
    return dict(n30=n30,n4=n4,mon=mon,yrs=yrs,T0=T0,gam=gam,W=W,U=U,D=D,P=P,ok=np.isfinite(T0+T8+W+U+D+P))
def lin(h,dx,U,D,W,T0,gam,Pinf,tau,pad=1,deplete=True,Nm=None):
    """mm/h. h[y,x] row0 south; D met. direction; tau = each of tc, tf (s)"""
    ny,nx=h.shape; u=-U*math.sin(math.radians(D)); v=-U*math.cos(math.radians(D))
    Gm=gm(np.array(T0-3.),92000.); Hw=Rv*T0*T0/(L*gam)
    N2=max(g0/T0*(gam*-1+Gm),0.)   # gam,Gm positive numbers of cooling; stable when gam<Gm
    if Nm is not None: N2=Nm*Nm
    Cw=W/Hw*Gm/gam
    hh=np.fft.fft2(h); k=2*np.pi*np.fft.fftfreq(nx,dx*1000.)[None,:]; l=2*np.pi*np.fft.fftfreq(ny,dx*1000.)[:,None]
    s=u*k+v*l; s=np.where(abs(s)<1e-9,1e-9,s)
    m2=((N2-s*s)/(s*s)*(k*k+l*l)).astype(complex)
    m=np.sqrt(m2); m=np.where(m2.real>0,np.sign(s)*m.real,1j*abs(m.imag))
    ph=Cw*1j*s*hh/((1-1j*m*Hw)*(1+1j*s*tau)*(1+1j*s*tau))
    p=np.fft.ifft2(ph).real*3600   # kg/m2/s -> mm/h
    p=np.maximum(p+Pinf,0)
    th=None
    if deplete:
        F0=W*U*3600  # kg/m/h
        ex=np.maximum(p-Pinf,0)
        ds=dx*1000.
        # march upwind->downwind along dominant axis
        A=ex; swap=abs(v)>abs(u)
        if swap: A=A.T; uu,vv=v,u
        else: uu,vv=u,v
        if uu<0: A=A[:,::-1]
        sl=vv/abs(uu); step=ds*math.hypot(1,sl); n=A.shape[0]
        I=np.zeros_like(A); idx=np.arange(n)
        for j in range(1,A.shape[1]):
            src=np.clip(idx-sl,0,n-1); i0=np.minimum(src.astype(int),n-2); w=src-i0
            q=I[:,j-1]+A[:,j-1]*step
            I[:,j]=q[i0]*(1-w)+q[i0+1]*w
        th=np.exp(-I/F0)
        if uu<0: th=th[:,::-1]
        if swap: th=th.T
        p=p*th
    return p,th
def climate(h,dx,F,tau=850.,ns=16,rainmin=.1,deplete=True,months=range(1,13),Nm=None,nq=1):
    out=np.zeros((12,)+h.shape); info=[]
    sec=np.floor(np.nan_to_num(F['D'])/(360/ns)+.5)%ns
    for mo in months:
        for s in range(ns):
            ix=np.where(F['ok']&(F['mon']==mo)&(F['P']>=rainmin)&(sec==s))[0]
            if len(ix)<1: continue
            ix=ix[np.argsort(F['P'][ix],kind='stable')]
            for q in np.array_split(ix,min(nq,len(ix))):
                n=len(q);U=max((F['U'][q]*F['W'][q]).mean()/F['W'][q].mean(),1.)
                p,th=lin(h,dx,U,s*360/ns,F['W'][q].mean(),F['T0'][q].mean(),max(F['gam'][q].mean(),.003),F['P'][q].mean(),tau,deplete=deplete,Nm=Nm)
                out[mo-1]+=p*n/F['yrs']*F['n30'][mo-1]/F['n4'][mo-1]
                info.append((mo,s,n,U,F['W'][q].mean(),F['gam'][q].mean()*1000,F['P'][q].mean()))
    return out,info
