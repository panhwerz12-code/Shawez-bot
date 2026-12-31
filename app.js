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

function judge(i){const v=Z.map(z=>z[1](i)),u=v.filter(x=>x>0).length,d=v.filter(x=>x<0).length,s=Math.max(u,d)/(u+d||1);return{v,u,d,s,dir:u+d>=20&&s>=.68?sg(u-d):0}}
function test(){let n=0,w=0;for(let i=100;i<C.length-1;i++){const r=judge(i),m=sg(C[i+1]-C[i]);if(r.dir&&m){n++;if(m===r.dir)w++}}return[n,w]}

['BTC/USDT','ETH/USDT','EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CAD','EUR/JPY','GBP/JPY','EUR/GBP'].forEach(p=>$('pair').add(new Option(p)));
try{$('key').value=localStorage.key_td||''}catch(e){}
$('key').onchange=()=>{try{localStorage.key_td=$('key').value.trim()}catch(e){}};

async function load(p,tf){
 let rows;
 if(p.endsWith('USDT')){
  const r=await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${p.replace('/','')}&interval=${tf}m&limit=600`);
  if(!r.ok)throw Error('Data nahi mila');
  rows=(await r.json()).map(a=>a.slice(0,5).map(Number));
 }else{
  const k=$('key').value.trim();if(!k)throw Error('Neeche free API key daalein');
  const j=await(await fetch(`https://api.twelvedata.com/time_series?symbol=${p}&interval=${tf}min&outputsize=600&timezone=UTC&apikey=${encodeURIComponent(k)}`)).json();
  if(!j.values)throw Error(j.message||'Data nahi mila');
  rows=j.values.reverse().map(x=>[Date.parse(x.datetime.replace(' ','T')+'Z'),+x.open,+x.high,+x.low,+x.close]);
 }
 return rows.filter(r=>r[0]+tf*60000<=Date.now());
}
function show(dir,sub,u,d,label){
 const o=$('orb');o.style.setProperty('--c',dir>0?'#2ee6a6':dir<0?'#ff5c77':'#ffc247');
 o.style.setProperty('--ring',u+d?`conic-gradient(#2ee6a6 ${100*u/(u+d)}%,#ff5c77 0)`:'#444a94');
 $('dir').textContent=label||(dir>0?'UP ▲':dir<0?'DOWN ▼':'WAIT');$('sub').textContent=sub;
}
$('go').onclick=async()=>{
 const els=[$('go'),$('pair'),$('tf')];els.forEach(e=>e.disabled=true);
 const p=$('pair').value,tf=+$('tf').value,ms=tf*60000;
 $('info').textContent='';$('list').innerHTML='';
 try{
  if(Date.now()%ms>ms*.2){const end=Math.ceil(Date.now()/ms)*ms+4000;while(Date.now()<end){show(0,'Agli candle: '+Math.ceil((end-Date.now())/1000)+'s',0,0);await new Promise(r=>setTimeout(r,500))}}
  show(0,'Check ho raha hai',0,0,'...');
  const rows=await load(p,tf);
  if(rows.length<150||rows.at(-1)[0]<Math.floor(Date.now()/ms)*ms-ms){show(0,'Signal ka wait karein',0,0);$('info').textContent='Data purana hai ya market band hai.';return}
  cache={};[,O,H,L,C]=[0,1,2,3,4].map(k=>rows.map(r=>r[k]));
  const r=judge(C.length-1),[n,w]=test(),pct=n?Math.round(100*w/n):0;
  show(r.dir,r.dir?p+', '+tf+' min':'Signal ka wait karein',r.u,r.d);
  $('info').innerHTML=`<b>${p}</b> at ${new Date().toLocaleTimeString()}<br>UP ${r.u}, DOWN ${r.d}, khamosh ${50-r.u-r.d}<br>Pichla test: ${n} signals mein ${pct}% sahi${n<30||pct<55?'<br><b style="color:#ffc247">Abhi is pair par bharosa na karein</b>':''}`;
  $('list').innerHTML=Z.map((z,i)=>`<li>${z[0]}<span>${r.v[i]>0?'UP':r.v[i]<0?'DOWN':'-'}</span></li>`).join('');
  if(r.dir&&navigator.vibrate)navigator.vibrate(200);
 }catch(e){show(0,'Dobara try karein',0,0);$('info').textContent=e.message}
 finally{els.forEach(e=>e.disabled=false)}
};
let ev;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').hidden=false});
$('inst').onclick=()=>{ev.prompt();$('inst').hidden=true};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
