import csv,math
D='SCRATCH/p39/data/'
# imports exports revenue expenditure debt interest rail/1000sqmi dep(1=dependency)
T='''Argentina 42.69 53.28 16.71 15.72 84.18 3.74 0
New_Zealand 95.31 96.66 53.32 50.36 409.23 12.35 0
Belgium 126.26 100.62 19.29 19.62 108.92 5.33 0
Belgian_Congo .52 .58 .39 .64 2.74 .07 1
Bolivia 8.67 15.79 3.79 3.80 8.54 .74 0
Brazil 12.70 14.94 7.90 8.39 27.30 1.22 0
Bulgaria 8.74 7.87 8.34 8.29 30.74 1.76 0
Canada 89.74 47.64 22.60 15.01 64.72 1.94 0
Costa_Rica 21.63 24.97 9.22 9.04 41.32 1.77 0
Guatemala 3.67 6.21 1.31 1.26 8.29 .66 0
Honduras 7.63 5.44 3.71 3.71 214.24 .27 0
Nicaragua 8.28 5.69 2.53 2.00 15.32 .66 0
Salvador 3.97 5.82 5.22 5.25 9.01 1.37 0
Chile 35.24 40.38 20.90 20.90 60.66 2.37 0
China 1.07 .82 .58 1.12 2.88 .10 0
Colombia 4.72 6.35 2.77 2.77 4.78 .63 0
Cuba 53.49 66.78 15.50 13.88 25.06 1.52 0
Denmark 78.95 57.63 11.03 10.27 34.44 1.10 0
Ecuador 7.10 9.15 6.61 6.61 13.19 1.74 0
Egypt 11.35 15.14 7.06 6.84 40.68 2.01 1
France 40.11 32.71 23.09 23.09 160.25 4.71 0
Algeria 25.23 19.11 5.45 5.45 6.25 .87 1
Tunis 15.64 15.47 8.51 8.50 35.74 1.55 1
Indochina 2.17 2.83 1.73 1.73 2.79 .13 1
Greece 12.56 10.20 9.73 21.65 77.51 2.88 0
Haiti 4.47 6.91 2.51 3.25 17.15 1.19 0
India 1.66 2.48 1.23 1.20 4.68 .15 1
Italy 20.60 13.34 15.07 14.58 82.23 2.92 0
Japan 5.89 4.99 5.59 5.59 23.74 1.36 0
Formosa 9.01 9.02 6.34 6.34 -1 -1 1
Korea 2.25 .70 1.95 1.95 1.47 .17 1
Liberia .70 .64 .35 .35 1.03 .06 0
Mexico 6.43 9.87 4.26 4.64 14.93 .91 0
Netherlands 236.40 203.69 15.02 16.66 75.51 2.54 0
Dutch_East_Indies 3.80 4.96 2.87 3.20 -1 -1 1
Norway 58.90 36.38 17.37 17.14 40.64 1.94 0
Paraguay 6.36 5.11 5.62 6.05 15.94 1.77 0
Peru 24.33 7.92 3.75 3.28 7.43 .12 0
Portugal 13.57 6.78 15.11 14.92 174.74 5.56 0
Roumania 15.17 18.42 14.28 14.28 43.69 2.43 0
Russia 3.59 4.66 10.91 10.91 27.02 1.24 0
Santo_Domingo 11.34 17.08 6.94 6.74 18.23 2.58 0
Servia 7.53 7.63 9.09 7.48 42.69 2.11 0
Siam 3.46 3.72 2.99 2.97 3.41 .17 0
Spain 9.52 9.37 11.28 11.06 90.97 3.97 0
Sweden 33.28 31.71 13.08 13.08 28.77 1.56 0
Turkey 7.53 3.90 5.40 6.12 27.17 2.58 0
South_Africa 30.64 53.01 14.16 14.02 96.00 3.81 0
United_Kingdom 79.38 51.94 20.13 20.11 76.35 2.61 0
Philippines 6.59 6.28 1.58 1.72 1.40 .08 1
Uruguay 41.65 41.11 30.80 30.87 112.42 15.48 0
Venezuela 7.14 10.44 3.66 3.66 12.72 .42 0'''
R=[l.split() for l in T.split('\n')];R=[(r[0],*map(float,r[1:])) for r in R]
src=open("SCRATCH/p39/cap.py").read(); exec("def mols"+src.split("def mols")[1].split("\nN=[")[0])
L=math.log
print(len(R),'ln rev on ln exports',mols([[1,L(r[2])] for r in R],[L(r[3]) for r in R]))
print('+dependency',mols([[1,L(r[2]),r[7]] for r in R],[L(r[3]) for r in R]))
q=sorted(r[6]/r[3] for r in R if r[6]>0);k=len(q);print('interest/revenue n',k,q[k//4],q[k//2],q[3*k//4],q[-1]);print(sorted([(round(r[6]/r[3],2),r[0]) for r in R if r[6]>0])[-10:])
d=sorted(r[5]/r[3] for r in R if r[5]>0);print('debt/rev',d[len(d)//4],d[len(d)//2],d[3*len(d)//4])
x=sorted(r[3]/r[2] for r in R);print('rev/exports',x[len(x)//4],x[len(x)//2],x[3*len(x)//4])
g={}
for r in csv.DictReader(open(D+'gdp.csv')):
    if 1909<=int(r['Year'])<=1914: 
        y=int(r['Year']); 
        if r['Entity'] not in g or abs(y-1912)<abs(g[r['Entity']][0]-1912): g[r['Entity']]=(y,float(r['GDP per capita']))
al=dict(Roumania='Romania',Servia='Serbia',Santo_Domingo='Dominican Republic',Tunis='Tunisia',Salvador='El Salvador',Siam='Thailand',Dutch_East_Indies='Indonesia',Korea='South Korea',Formosa='Taiwan',Indochina='Vietnam')
S=[(r,g[al.get(r[0],r[0].replace('_',' '))][1]) for r in R if al.get(r[0],r[0].replace('_',' ')) in g]
print('with gdp',len(S),'ln rev on ln gdp',mols([[1,L(y)] for r,y in S],[L(r[3]) for r,y in S]))
print('ln rev on ln gdp, ln exports',mols([[1,L(y),L(r[2])] for r,y in S],[L(r[3]) for r,y in S]))
print('ln rev on ln gdp, dep',mols([[1,L(y),r[7]] for r,y in S],[L(r[3]) for r,y in S]))
# revolt onset v income
import collections
n=list(csv.DictReader(open(D+'nmc/NMC_5_0.csv')))
