"""Only independent estimates may qualify. Units km and km²."""
from math import erf,sqrt,pi,exp,tan
t=14*(sqrt(pi)*erf(4)/8+1-exp(-4))*tan(pi/6)
print('vertical area / horizontal km',t,'unrepresented at 35',1-t/35)
# Tian Shan Fig 2 & Methods. The lower bound comes from the Moho length,
# not the surface. No total surface restoration accompanies this section.
excess=24200-475*40
print('Tien Shan',excess,'equivalent',excess/40,'Moho lower bound',(560-475)*40)
# Ansó–Arzacq Fig 9. The difference is itself the inferred subduction.
print('Pyrenees residuals',[a-(1673+802+1725) for a in [5040,5105]])
# NW Zagros. Difference in equivalent area if one confuses two pin lines.
print('Zagros cover vs basement discrepancy at foreland T',[(180-149)*t for t in (40,44)])
