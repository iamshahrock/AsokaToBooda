/* KING trailer live numbers, shared by the homepage and SRK DAILY. Reads /data/king-trailer-hourly.json (updated every hour). */
(function(){
var REL=Date.parse('2026-12-15T12:15:15+05:30');
function f(n){return n==null?'N/A':typeof n=='string'?n:Number(n).toLocaleString('en-IN');}
function m(n){return (n/1e6).toFixed(1);}
function calc(D){
 var R=D.readings,L={};R.forEach(function(r){['views','likes','comments'].forEach(function(k){if(r[k]!=null){L[k]=r[k];L[k+'_t']=r.t;}});});
 var N=D.native||{instagram:[],x:[]},F=D.fans;
 var ig=N.instagram.reduce(function(t,r){return t+r.views;},0),xv=N.x.reduce(function(t,r){return t+r.views;},0),fm=0,fe=0;
 if(F){fm=F.measured.reduce(function(t,r){return t+r.views;},0);var fl=F.measured.reduce(function(t,r){return t+r.likes;},0);fe=Math.round(Math.max(0,F.likes_found-F.likes_of_measured_at_search)*fm/fl);}
 var rt=(D.estimate?D.estimate.basis:[]).map(function(b){return b.views/b.likes;}),lo=Math.min.apply(null,rt),hi=Math.max.apply(null,rt);
 var yl=typeof L.likes=='number'?L.likes:0;var yv=typeof L.views=='number'?L.views:0;
 return {L:L,N:N,ig:ig,xv:xv,fm:fm,fe:fe,counted:ig+xv+fm+(typeof L.views=='number'?L.views:0),lo:Math.max(yl*lo,yv),hi:Math.max(yl*hi,yv),all_lo:Math.max(yl*lo,yv)+ig+xv+fm+fe,all_hi:Math.max(yl*hi,yv)+ig+xv+fm+fe,rlo:lo,rhi:hi,hrs:((Date.parse(L.likes_t||L.views_t)-REL)/36e5)};
}
function hm(h){var t=Math.round(h*60),a=Math.floor(t/60),b=t%60;return a+'h '+(b<10?'0':'')+b+'m';}
function full(el,D){var c=calc(D),L=c.L,top=c.N.instagram.concat(c.N.x.map(function(r){return {who:r.who,handle:r.handle,url:r.url,views:r.views,shown:f(r.views),x:1};})).sort(function(a,b){return b.views-a.views;}).slice(0,6);
 el.innerHTML='<div style="border:2px solid #b8121b;background:#140c0c;color:#f3ece6;padding:14px 16px;margin:14px 0;font-family:Archivo,Arial,sans-serif">'+
 '<div style="font:700 11px Archivo,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ff5a5f">Live · read '+(L.likes_t||'').slice(11,16)+' IST, '+hm(c.hrs)+' after release · updated every hour</div>'+
 '<div style="font:400 clamp(26px,4vw,40px)/1.1 Anton,Impact,sans-serif;color:#e8c15a;margin:8px 0 2px">About '+m(c.all_lo)+' to '+m(c.all_hi)+' million views</div><div style="font-size:13px;color:#ccc">everywhere, estimated: YouTube + Instagram + X</div>'+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0">'+
 [[f(c.counted),'views counted, exact as shown'],[f(L.views),'YouTube counter'],[f(L.likes),'YouTube likes'],[m(c.lo)+'–'+m(c.hi)+'M','YouTube real views, estimated'],[f(c.ig),'Instagram, native reels'],[f(c.xv),'X, native videos'],[f(c.fm+c.fe),'X, fan + trade re-uploads']].map(function(s){return '<div style="border:1px solid #3a2020;padding:8px 10px"><b style="display:block;font:400 22px Anton,Impact,sans-serif;color:#fff">'+s[0]+'</b><span style="font-size:12px;color:#bbb">'+s[1]+'</span></div>';}).join('')+'</div>'+
 (D.sentiment?(function(a){var op=a.pos+a.crit+a.mixed;return '<div style="font-size:13px;line-height:1.6;margin:0 0 6px"><b>Mood:</b> '+Math.round(a.pos/op*100)+'% of the newest YouTube comments that took a side praise it, '+Math.round((a.crit+a.mixed)/op*100)+'% criticise it; no critical comment among the most-liked. <a style="color:#e8c15a" href="/king-intelligence/trailer.html#mood">Sentiment chart →</a> · <a style="color:#e8c15a" href="/king-intelligence/trailer-press.html">What the press and critics say →</a></div>';})(D.sentiment.samples[0]):'')+(D.doom?'<div style="font-size:13px;line-height:1.6;margin:0 0 6px"><b>vs DOOM:</b> Avengers: Doomsday\'s final trailer had '+f(D.doom.points[1][1])+' YouTube views at '+D.doom.points[1][0]+' hours. <a style="color:#e8c15a" href="/king-intelligence/trailer.html#vsdoom">Hour-for-hour graph →</a></div>':'')+'<div style="font-size:13px;line-height:1.6"><b>Biggest uploads:</b> '+top.map(function(r){return '<a style="color:#e8c15a" href="'+r.url+'" target="_blank" rel="noopener">'+r.who+(r.x?' (X)':' (Instagram)')+'</a> '+r.shown;}).join(' · ')+'</div>'+
 '<div style="font-size:12px;color:#aaa;margin-top:8px">Estimate: YouTube held its view counter back in the first hours, so real YouTube views = likes × KING\'s own songs\' views per like ('+Math.round(c.rlo)+' to '+Math.round(c.rhi)+'). <a style="color:#e8c15a" href="/king-intelligence/trailer.html">Every post, every hour, the method →</a></div></div>';}
function mini(el,D){var c=calc(D);el.innerHTML='About '+m(c.all_lo)+' to '+m(c.all_hi)+' million views everywhere · '+f(c.counted)+' counted · read '+(c.L.likes_t||'').slice(11,16)+' IST';}
function run(){var a=document.querySelectorAll('[data-ktlive]');if(!a.length)return;fetch('/data/king-trailer-hourly.json?'+Date.now()).then(function(r){return r.json();}).then(function(D){[].forEach.call(a,function(el){(el.getAttribute('data-ktlive')=='mini'?mini:full)(el,D);});}).catch(function(){});}
window.KTLive={run:run};
if(document.readyState!='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();
