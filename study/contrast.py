import csv,json,warnings
from pathlib import Path
import numpy as np
from scipy.stats import spearmanr
warnings.filterwarnings('ignore',message='All-NaN slice encountered')
out=Path('study')
raw=out/'raw'
def table(name,rows):
    with (out/name).open('w') as f:
        w=csv.DictWriter(f,fieldnames=rows[0],lineterminator='\n')
        w.writeheader();w.writerows(rows)
def tiles(a):
    return a[:480].reshape(6,10,8,10,10,8).transpose(0,3,1,4,2,5).reshape(6,10,10,10,64)
def corr(a,b):
    if np.ptp(a)==0 or np.ptp(b)==0:return np.nan
    return spearmanr(a,b).statistic
def transitions(a,m):
    v=np.digitize(a,[30,100,300,600,1000])
    p=m[:,1:]&m[:,:-1];q=m[1:]&m[:-1]
    delta=np.r_[abs(np.diff(a,axis=1))[p],abs(np.diff(a,axis=0))[q]]
    changed=np.r_[np.diff(v,axis=1)[p],np.diff(v,axis=0)[q]]
    return np.mean(changed!=0)*100,np.mean(delta),np.mean(delta)/np.mean(a[m]) if np.mean(a[m]) else np.nan
def run():
    maps={k:[] for k in ['lift','strength','relief']}
    rows=[];summary=[];summits=[]
    for seed in range(11,16):
        meta=json.loads((raw/f'{seed}.summary').read_text())
        def load(k):return np.fromfile(raw/f'{seed}.{k}','f4').reshape(500,800).astype(float)
        h=load('h')
        pre=load('parent')
        land=tiles(h)>0
        ok=land.mean(-1)>.6
        valid=ok.sum((2,3))>60
        def span(a):
            t=np.where(land,tiles(a),np.nan)
            return np.nanmax(t,-1)-np.nanmin(t,-1)
        fields=dict(lift=load('lift'),strength=1/load('weak0'),relief=h,exposed=1/load('weakEnd'),effective=1/load('weakTime'),initial=load('start'),displaced=load('start')+load('net'),handoff=pre,lateLift=load('late'),stripped=load('gone'),cover=load('loose'))
        spans={k:span(a) for k,a in fields.items()}
        for k in maps:
            vals=np.nanmedian(np.where(ok,spans[k],np.nan),axis=(2,3))
            maps[k].append(np.where(valid,vals,np.nan))
        local=[]
        for y,x in zip(*np.where(valid)):
            m=ok[y,x];z=spans['relief'][y,x][m]
            row=dict(seed=seed,row=y,col=x,land_blocks=m.sum())
            for k,a in spans.items():
                v=a[y,x][m];row[k]=np.median(v)
                row[k+'_iqr']=np.ptp(np.percentile(v,[25,75]))
                row[k+'_rho']=corr(v,z)
                if k in ['displaced','handoff','relief','initial','lift']:
                    row[k+'_switch'],row[k+'_edge_m'],row[k+'_normalized']=transitions(a[y,x],m)
            row['strength_nonuniform_pct']=100*np.mean(spans['strength'][y,x][m]>0)
            local.append(row);rows.append(row)
        report=dict(seed=seed,windows=len(local))
        for k in local[0]:
            if k not in ['seed','row','col','land_blocks']:report[k]=np.nanmedian([r[k] for r in local])
        report['lift_between']=corr(*[[r[k] for r in local] for k in ['lift','relief']])
        report['strength_between']=corr(*[[r[k] for r in local] for k in ['strength','relief']])
        for k in ['handoff','displaced','initial']:
            report['more_edges_than_'+k]=sum(r['relief_edge_m']>r[k+'_edge_m'] for r in local)
            report['more_switches_than_'+k]=sum(r['relief_switch']>r[k+'_switch'] for r in local)
        summary.append(report)
        print(seed,len(local),{k:round(report[k],2) for k in 'lift strength relief displaced handoff initial lift_rho strength_rho effective_rho handoff_rho relief_switch handoff_switch more_edges_than_handoff'.split()})
        y,x=np.unravel_index(h.argmax(),h.shape)
        summits.append(dict(seed=seed,x=x,y=y,**{k:v[y,x] for k,v in fields.items()}))
    table('windows.csv',rows);table('contrast.csv',summary);table('summits.csv',summits)
    np.savez(raw/'windows.npz',**maps)
if __name__=='__main__':run()
