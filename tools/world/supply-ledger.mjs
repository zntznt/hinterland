// Follow suspended sediment through a fixed routing tree in upstream order.
// A fresh source is a net bed loss, slide release or external input.
// After storage, any later mobilization starts a new transport episode.
import assert from 'node:assert/strict';
export function ledger(N) {
  const zeros=()=>new Float64Array(N);
  const seen=zeros(), low=zeros(), high=zeros(), river=zeros(), slide=zeros(), edge=zeros();
  const totals={gross:0,repeat:0,minRepeat:0,maxRepeat:0,links:0,river:0,slide:0,edge:0};
  function visit(i,j,inside,internal,upstream,external,released,out,stored) {
    const eroded=Math.max(0,-stored), removed=Math.max(0,stored);
    const available=upstream+external+released+eroded;
    const share=available>0?Math.min(1,out/available):0;
    // Count the load entering the mask, before local storage or incision.
    if(inside) {
      totals.links+=upstream-internal;
      totals.gross+=upstream-internal+external+released;
      totals.repeat+=seen[i]-internal; totals.minRepeat+=low[i]-internal; totals.maxRepeat+=high[i]-internal;
      totals.river+=river[i]; totals.slide+=slide[i]+released; totals.edge+=edge[i]+external;
    }
    if(j>=0) {
      // A source inside the mask counts on first exit as already inside.
      // The bounds allow selective removal of either cohort before mixing.
      seen[j]+=inside?out:seen[i]*share;
      low[j]+=inside?out:Math.max(0,low[i]-removed);
      high[j]+=inside?out:Math.min(out,high[i]);
      if(!inside) {
        river[j]+=(river[i]+eroded)*share;
        slide[j]+=(slide[i]+released)*share;
        edge[j]+=(edge[i]+external)*share;
      }
    }
    seen[i]=low[i]=high[i]=river[i]=slide[i]=edge[i]=0;
  }
  function result() {
    const t=totals, eps=1e-8*Math.max(1,t.gross);
    assert.ok(t.repeat>=t.minRepeat-eps && t.repeat<=t.maxRepeat+eps);
    assert.ok(Math.abs(t.gross-t.repeat-t.river-t.slide-t.edge)<eps);
    return t;
  }
  return {visit,result};
}
