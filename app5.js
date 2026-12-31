const $=id=>document.getElementById(id);
let C,O,H,L,cache;
const sg=Math.sign, mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const cut=(A,n,i)=>A.slice(Math.max(0,i-n+1),i+1);
const S=(n,i)=>mean(cut(C,n,i));
const ema=(A,n)=>{const k=2/(n+1);let p=A[0];return A.map(v=>p=v*k+p*(1-k))};
const E=n=>cache[n]||(cache[n]=ema(C,n));
const HH=(n,i)=>Math.max(...cut(H,n,i)), LL=(n,i)=>Math.min(...cut(L,n,i));
const SD=(n,i)=>{const m=S(n,i);return Math.sqrt(mean(cut(C,n,i).map(v=>(v-m)**2)))};
const RSI=(n,i)=>{let u=0,d=0;for(let j=i-n+1;j<=i;j++){const x=C[j]-C[j-1];x>0?u+=x:d-=x}return u+d?100*u/(u+d):50};
const ST=(n,i)=>{const l=LL(n,i),r=HH(n,i)-l;return r?100*(C[i]-l)/r:50};
const CCI=(n,i)=>{const t=[];for(let j=i-n+1;j<=i;j++)t.push((H[j]+L[j]+C[j])/3);const m=mean(t),d=mean(t.map(v=>Math.abs(v-m)));return d?(t[n-1]-m)/(.015*d):0};
const M=(a,b)=>{const k='m'+a+'-'+b;if(!cache[k]){const m=E(a).map((v,i)=>v-E(b)[i]),s=ema(m,9);cache[k]=m.map((v,i)=>v-s[i])}return cache[k]};
const band=(v,lo,hi)=>v<lo?1:v>hi?-1:0;
const body=i=>C[i]-O[i], ab=i=>Math.abs(body(i)), rng=i=>H[i]-L[i]||1e-9;
const lw=i=>Math.min(O[i],C[i])-L[i], uw=i=>H[i]-Math.max(O[i],C[i]);
const Z=[], add=(n,f)=>Z.push([n,f]);
[[3,8],[5,13],[8,21],[9,30],[12,26],[20,50]].forEach(([a,b])=>add(`EMA ${a}/${b} cross`,i=>sg(E(a)[i]-E(b)[i])));
[10,20,50,100].forEach(n=>add(`Price vs EMA ${n}`,i=>sg(C[i]-E(n)[i])));
[9,21].forEach(n=>add(`EMA ${n} slope`,i=>sg(E(n)[i]-E(n)[i-3])));
[[5,20],[7,25],[14,30],[21,35]].forEach(([n,t])=>add(`RSI ${n} reversal`,i=>band(RSI(n,i),t,100-t)));
[9,14].forEach(n=>add(`RSI ${n} momentum`,i=>-band(RSI(n,i),45,55)));
[5,9,14].forEach(n=>add(`Stochastic ${n}`,i=>band(ST(n,i),20,80)));
[9,14].forEach(n=>add(`Stochastic ${n} cross`,i=>sg(ST(n,i)-(ST(n,i)+ST(n,i-1)+ST(n,i-2))/3)));
[[20,2],[20,2.5],[10,1.8],[14,2]].forEach(([n,k])=>add(`Bollinger ${n}/${k}`,i=>{const m=S(n,i),d=k*SD(n,i);return band(C[i],m-d,m+d)}));
[14,20].forEach(n=>add(`CCI ${n}`,i=>band(CCI(n,i),-100,100)));
[[12,26],[5,13],[8,17]].forEach(([a,b])=>add(`MACD ${a}/${b}`,i=>sg(M(a,b)[i])));
[3,5,10].forEach(n=>add(`Momentum ${n}`,i=>sg(C[i]-C[i-n])));
[10,20,30].forEach(n=>add(`Breakout ${n}`,i=>C[i]>HH(n,i-1)?1:C[i]<LL(n,i-1)?-1:0));
add('Engulfing',i=>ab(i)>ab(i-1)&&sg(body(i))!==sg(body(i-1))?sg(body(i)):0);
add('Hammer / Shooting star',i=>lw(i)>2*ab(i)&&uw(i)<ab(i)&&C[i]<S(10,i)?1:uw(i)>2*ab(i)&&lw(i)<ab(i)&&C[i]>S(10,i)?-1:0);
add('Pin bar',i=>lw(i)/rng(i)>.66?1:uw(i)/rng(i)>.66?-1:0);
add('Three soldiers / crows',i=>{const s=sg(body(i));return s===sg(body(i-1))&&s===sg(body(i-2))?s:0});
add('Inside bar breakout',i=>H[i-1]<H[i-2]&&L[i-1]>L[i-2]?(C[i]>H[i-1]?1:C[i]<L[i-1]?-1:0):0);
add('Morning / Evening star',i=>{const s=sg(body(i)),mid=(O[i-2]+C[i-2])/2;return s&&sg(body(i-2))===-s&&ab(i-1)<ab(i-2)*.4&&(C[i]-mid)*s>0?s:0});
add('Marubozu',i=>ab(i)/rng(i)>.85?sg(body(i)):0);
add('Tweezer',i=>Math.abs(L[i]-L[i-1])<rng(i)*.1&&body(i-1)<0&&body(i)>0?1:Math.abs(H[i]-H[i-1])<rng(i)*.1&&body(i-1)>0&&body(i)<0?-1:0);
[[5,20],[10,30]].forEach(([a,b])=>add(`SMA ${a}/${b} cross`,i=>sg(S(a,i)-S(b,i))));
[20,40].forEach(n=>add(`Support / Resistance ${n}`,i=>{const s=LL(n,i-1),r=HH(n,i-1);return L[i]<=s&&C[i]>s&&body(i)>0?1:H[i]>=r&&C[i]<r&&body(i)<0?-1:0}));

function analyse(rows){
 cache={};[,O,H,L,C]=[0,1,2,3,4].map(k=>rows.map(r=>r[k]));
 const n=C.length,V=[],W=Z.map(()=>0),T=Z.map(()=>0);let won=0,tot=0,r;
 const learn=(i,s)=>{const m=sg(C[i+1]-C[i]);V[i].forEach((x,k)=>{if(x&&m){W[k]+=s*x*m;T[k]+=s}})};
 for(let i=60;i<n;i++){
  V[i]=Z.map(z=>z[1](i));
  if(i>60)learn(i-1,1); if(i>260)learn(i-201,-1);
  if(i<160)continue;
  let s=0,a=0;V[i].forEach((x,k)=>{const w=W[k]/(T[k]+20);s+=w*x;a+=Math.abs(w*x)});
  const dir=sg(s),ok=a&&Math.abs(s)/a>=.12&&(sg(E(9)[i]-E(21)[i])===dir||sg(C[i]-O[i])===dir);
  r={dir:ok?dir:0};
  if(i<n-1){const m=sg(C[i+1]-C[i]);if(r.dir&&m){tot++;if(m===dir)won++}}
 }
 const avg=k=>mean(H.slice(-k).map((h,j)=>h-L[n-k+j]));
 return{dir:avg(10)<.3*avg(100)?0:r.dir,tot,pct:tot?Math.round(100*won/tot):0};
}
//UI
const FX='EUR/USD GBP/USD USD/JPY AUD/USD USD/CAD EUR/JPY GBP/JPY EUR/GBP USD/CHF AUD/JPY NZD/USD EUR/AUD'.split(' ');
const CR='BTC ETH BNB SOL XRP DOGE'.split(' ').map(x=>x+'/USDT');
FX.concat(CR).forEach(p=>$('pair').add(new Option(p)));
try{$('key').value=localStorage.key_td||''}catch(e){}
if(!$('key').value)$('pair').value='BTC/USDT';
$('key').onchange=()=>{try{localStorage.key_td=$('key').value.trim()}catch(e){}};
const mem={};
async function load(p,tf,fresh){
 const id=p+tf;if(!fresh&&mem[id]&&Date.now()-mem[id][0]<30000)return mem[id][1];
 let rows;
 if(p.endsWith('USDT')){
  const r=await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${p.replace('/','')}&interval=${tf}m&limit=600`);
  if(!r.ok)throw Error('Data nahi mila');
  rows=(await r.json()).map(a=>a.slice(0,5).map(Number));
 }else{
  const k=$('key').value.trim();if(!k)throw Error('Forex ke liye API key daalein');
  const j=await(await fetch(`https://api.twelvedata.com/time_series?symbol=${p}&interval=${tf}min&outputsize=600&timezone=UTC&apikey=${encodeURIComponent(k)}`)).json();
  if(!j.values)throw Error(j.message||'Data nahi mila');
  rows=j.values.reverse().map(x=>[Date.parse(x.datetime.replace(' ','T')+'Z'),+x.open,+x.high,+x.low,+x.close]);
 }
 mem[id]=[Date.now(),rows];return rows;
}
let trade=null,checking=false,last=0,ac,hist=[];
try{hist=JSON.parse(localStorage.hist||'[]')}catch(e){}
const drawHist=()=>$('hist').innerHTML=hist.map(x=>`<li>${x[0]}<span>${x[1]}</span></li>`).join('');drawHist();
const save=(a,b)=>{hist=[[a,b],...hist].slice(0,20);drawHist();try{localStorage.hist=JSON.stringify(hist)}catch(e){}};
function beep(){navigator.vibrate&&navigator.vibrate(300);if(!ac)return;const o=ac.createOscillator();o.frequency.value=880;o.connect(ac.destination);o.start();o.stop(ac.currentTime+.3)}
function show(d,sub,label){const c=d>0?'#2ee6a6':d<0?'#ff5c77':'#ffc247';$('orb').style.setProperty('--c',c);$('orb').style.setProperty('--ring',d?c:'#444a94');$('dir').textContent=label||(d>0?'UP ▲':d<0?'DOWN ▼':'WAIT');$('sub').textContent=sub}
const lock=b=>['go','scan','pair','tf'].forEach(i=>$(i).disabled=b);
const hm=t=>new Date(t).toLocaleTimeString();
async function scan(){
 const tf=+$('tf').value,ms=tf*60000,out=[];$('best').textContent='Pairs check ho rahe hain...';
 for(const p of($('key').value.trim()?FX.slice(0,6):[]).concat(CR))try{
  const d=await load(p,tf);if(d.at(-1)[0]<Date.now()-4*ms)continue;
  const r=analyse(d);if(r.dir&&r.tot>=30)out.push([p,r.pct])}catch(e){}
 out.sort((a,b)=>b[1]-a[1]);
 $('best').innerHTML=out.slice(0,3).map(x=>`<button data-p="${x[0]}">${x[0]}: pichla ${x[1]}% sahi${x[1]<55?' (kamzor)':''}</button>`).join('')||'Abhi koi pair theek nahi.';
}
async function signal(step){
 const p=$('pair').value,tf=+$('tf').value,ms=tf*60000;lock(true);$('info').textContent='';
 try{
  let entry=Math.floor(Date.now()/ms)*ms;
  if(!step){entry+=ms;if(entry-Date.now()<20000)entry+=ms;
   while(Date.now()<entry-10000){show(0,'Candle confirm ho rahi hai',Math.ceil((entry-10000-Date.now())/1000)+'s');await new Promise(r=>setTimeout(r,250))}}
  show(0,'Analysis','...');
  const d=(await load(p,tf,true)).filter(r=>r[0]<entry);
  if(d.length<250)throw Error('Data kam mila');
  const lag=Math.max(0,Math.round((entry-ms-d.at(-1)[0])/ms));
  if(lag>3)throw Error('Aakhri price '+Math.round((Date.now()-d.at(-1)[0])/60000)+' min purani');
  const r=analyse(d);
  if(!r.dir){show(0,step?'MTG mat lagayein':'Yeh pair abhi kharab hai');lock(false);if(!step){$('info').textContent='Neeche se dusra pair chunein.';await scan()}return}
  let a=+$('amt').value||1;const q=(+$('pay').value||85)/100;if(step)a*=(1+q)/q;
  trade={p,tf,entry,dir:r.dir,step};show(r.dir,'Confirmed');
  $('info').innerHTML=`${step?'<b>MTG: abhi lagayein</b><br>':''}<b>${p}</b>, ${tf} min, entry ${hm(entry)}<br>Raqam: $${a.toFixed(2)}${lag?'<br><b style="color:#ffc247">Price '+lag+' candle peeche hai</b>':''}<br>Pichla test: ${r.tot} signals mein ${r.pct}% sahi${r.pct<55?'<br><b style="color:#ffc247">Kamzor: sirf demo par lein</b>':''}`;
  beep();
 }catch(e){show(0,e.message,'Ruko');lock(false)}
}
setInterval(async()=>{
 $('stop').hidden=!trade;if(!trade||checking)return;
 const t=trade,ms=t.tf*60000,now=Date.now(),end=t.entry+ms;
 if(now<t.entry){$('sub').textContent='Entry '+Math.ceil((t.entry-now)/1000)+'s baad';return}
 if(now<end+5000){$('sub').textContent='Trade chal rahi hai '+Math.max(0,Math.ceil((end-now)/1000))+'s';return}
 if(now-last<8000)return;last=now;checking=true;
 try{
  const rows=await load(t.p,t.tf,true),c=rows.find(r=>r[0]===t.entry);
  if(c&&(rows.at(-1)[0]>t.entry||now>end+12000)&&trade===t){
   const m=sg(c[4]-c[1]),res=!m?'BARABAR':m===t.dir?'WIN':'LOSS';
   trade=null;save(`${t.p} ${hm(t.entry)}${t.step?' MTG':''}`,res);
   show(res==='WIN'?1:res==='LOSS'?-1:0,'Result',res);lock(false);beep();
   if(res==='LOSS'){
    if(t.step)$('info').textContent='MTG bhi loss. Raqam aur na barhayein, abhi ruk jayein.';
    else if(Date.now()-end<20000){$('pair').value=t.p;$('tf').value=t.tf;await signal(1)}
    else $('info').textContent='MTG ka waqt nikal gaya. Naya signal lein.';
   }
  }
 }catch(e){$('info').textContent=e.message}
 checking=false;
},500);
const wake=()=>{try{ac=ac||new AudioContext();ac.resume();navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}};
$('go').onclick=()=>{wake();$('best').textContent='';signal(0)};
$('scan').onclick=async()=>{lock(true);await scan();lock(false)};
$('best').onclick=e=>{const p=e.target.dataset.p;if(p&&!$('pair').disabled)$('pair').value=p};
$('stop').onclick=()=>{trade=null;lock(false);show(0,'Cancel ho gayi','Ready')};
let ev;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').hidden=false});
$('inst').onclick=()=>{ev.prompt();$('inst').hidden=true};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
document.querySelector('h1').textContent='Shawez Bot v5';
