from m import *
# transpiration ratios Briggs&Shantz Akron 1911 (kg water/kg DM)
TR=dict(wheat=507,maize=369)
def et0(k): return run(k)['ET']
ak=et0('akron')
def season(k,crop):
    r=run(k);T=r['TT'];lo=C[k]['lo']
    if crop=='maize':
        M=[m for m in range(12) if lo[m]>4 and T[m]>=10]  # frost-free, above base
        # stop after 5 months
        s=0;out=[]
        for m in M:
            out.append(m); s+=max(0,T[m]-5)*D[m]
            if s>1600: break
        return out,s
    out=[];s=0
    for m in range(12):
        if T[m]>=5 or (out and T[m]>0):
            out.append(m); s+=T[m]*D[m]
            if s>1600: break
    return out,s
akm=sum(ak[m] for m in (4,5,6))/92
for k in C:
    r=run(k)
    for crop,hi,Es in (('wheat',.37,110),('maize',.40,110)):
        M,s=season(k,crop)
        et=sum(r['AA'][m] for m in M); e0=sum(r['ET'][m] for m in M)/sum(D[m] for m in M) if M else 0
        if not M: continue
        def Y(w): return max(0,w-Es)*10/ (TR[crop]*e0/akm) *hi/.85
        pot=sum(r['ET'][m] for m in M)
        print(f"{k:9}{crop:6} months {M[0]+1}-{M[-1]+1} gdd{s:5.0f} ET{et:4.0f}/{pot:4.0f} e0 {e0:4.1f}(ak {akm:3.1f}) Yw {Y(et):4.1f} irrigated {Y(pot):4.1f} t/ha")
