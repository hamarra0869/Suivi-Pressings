/* Film DEKROU PRESSING. Tout est fonction pure du temps : seek(t) dessine l'instant t, fx(t) décrit la post-production. */
"use strict";
const DUR=24,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,PI=Math.PI;
const E={out:u=>u>=1?1:1-Math.pow(2,-10*u),cub:u=>1-(1-u)**3,in:u=>u*u*u,io:u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,back:u=>{const c=1.5;return 1+(c+1)*(u-1)**3+c*(u-1)**2}};
const tw=(t,a,d,f=0,to=1,e=E.out)=>lerp(f,to,e(cl((t-a)/d)));
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const css=(el,o)=>{for(const k in o)el.style[k]=o[k]};
const blur=b=>b>.12?`blur(${b.toFixed(2)}px)`:"none";
const money=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g," ")+" FCFA";
/* caméra : images clés [t,{...}], interpolées en ease-in-out */
function kf(t,K){if(t<=K[0][0])return{...K[0][1]};for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=(K[i][2]||E.io)((t-K[i-1][0])/(K[i][0]-K[i-1][0])),o={};for(const k in K[i][1])o[k]=lerp(K[i-1][1][k],K[i][1][k],u);return o}return{...K.at(-1)[1]}}
/* place le point (fx,fy) de l'interface au point (sx,sy) de l'écran */
const cam=(el,c)=>css(el,{transformOrigin:`${c.fx}px ${c.fy}px`,transform:`translate3d(${c.sx-c.fx}px,${c.sy-c.fy}px,${c.z||0}px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz}deg) scale3d(${c.s},${c.s},${c.s})`});

/* --- texte : mots qui arrivent flous, l'un après l'autre --- */
$$(".ti u").forEach(u=>u.innerHTML=u.textContent.split(/(?<=\s)(?![?!])/).map(w=>`<s>${w}</s>`).join(""));
function title(id,t,a,out){$$(id+" s").forEach((s,i)=>{const u=tw(t,a+i*.085,.5),o=tw(t,out+i*.02,.26,0,1,E.in);
  css(s,{opacity:cl(u*1.6)*(1-o),filter:blur((1-u)*20+o*16),transform:`translateY(${(1-u)*80-o*90}px) rotate(${(1-u)*5}deg) scale(${lerp(1.14,1,u)})`})})}

/* --- contenus --- */
const PAL=["#fff","#ffdf9a","#ffc9c4","#cfe3ff"];
const mk=(host,n,seed)=>{for(let i=0;i<n;i++){const d=document.createElement("div");d.className="stub";d.style.background=PAL[i%4];d.textContent="N° "+(11+Math.floor(rnd(seed+i)*88));$(host).append(d)}};
mk("#stubsBack",9,3);mk("#stubsFront",4,40);
const CAT=[["Chemise",500],["Pantalon",600],["T-shirt",400],["Polo",500],["Robe",1000],["Jupe",600],["Veste",1500],["Costume",2500]];
$("#cat").innerHTML=CAT.map((c,i)=>`<div class="rounded-2xl border p-2.5 border-slate-200 bg-white r it" id="it${i}"><span class="block text-[15px] font-bold leading-tight">${c[0]}</span><span class="block text-[13px] tabular-nums text-slate-500">${money(c[1])}</span><div class="mt-1 flex items-center justify-between"><span class="flex h-11 w-11 items-center justify-center rounded-full border text-2xl leading-none border-slate-300 bg-white text-slate-800">−</span><span class="text-xl font-bold tabular-nums q">0</span><span class="flex h-11 w-11 items-center justify-center rounded-full bg-blue-800 text-2xl leading-none text-white pl">+</span></div></div>`).join("");
const TAPS=[[5.0,0],[5.25,0],[5.5,0],[6.0,1],[6.25,1]],SAVE=7.25;
const SH='<svg viewBox="8 10 48 44"><path d="M22 13 11 20l5 10 7-3v24h18V27l7 3 5-10-11-7c-1 4-5 7-10 7s-9-3-10-7Z" fill="#fff" stroke="#1e40af" stroke-width="2.5" stroke-linejoin="round"/></svg>',
      PT='<svg viewBox="8 8 48 48"><path d="M20 10h24l4 44H36l-4-28-4 28H16Z" fill="#fff" stroke="#1e40af" stroke-width="2.5" stroke-linejoin="round"/></svg>';
$("#fly").innerHTML=TAPS.map(p=>`<div class="fs">${p[1]?PT:SH}</div>`).join("");
const REC=[["<b>DEKROU PRESSING</b>"],["Reçu de dépôt TICK-1001"],["Client : M. Kouassi",1],["Articles :"],["• 3 × Chemise : 1 500 FCFA"],["• 2 × Pantalon : 1 200 FCFA"],["Total : 2 700 FCFA",1],["Avance : 0 FCFA"],["<b>Reste à payer : 2 700 FCFA</b>"],["Retrait prévu le 24/12/2026",1]];
$("#rec").innerHTML=REC.map(r=>`<p class="${r[1]?"g":""}">${r[0]}</p>`).join("")+'<span class="tk">✓✓</span>';
const DEP=[["Mme Traoré","TICK-0998","1 × Boubou, 2 × Drap","3 500"],["M. Kouassi","TICK-1001","3 × Chemise, 2 × Pantalon","2 700"],["M. Yao","TICK-0999","1 × Costume","2 500"],["Mme Koné","TICK-1000","2 × Robe","2 000"]];
$("#cards").innerHTML=DEP.map((d,i)=>`<article class="card p-4 r dc" id="d${i}"><div class="flex items-start gap-3"><span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[15px] font-bold text-blue-800">${d[0].split(" ").map(w=>w[0]).join("")}</span><div class="flex-1"><h4 class="text-base font-bold leading-snug">${d[0]}</h4><p class="font-mono text-[12px] text-slate-500">${d[1]}</p></div><div class="text-right"><span class="block text-[12px] text-slate-500">Reste</span><span class="text-base font-bold tabular-nums">${d[3]} FCFA</span></div></div><p class="mt-3 text-[14px] text-slate-700">${d[2]}</p><div class="mt-3 flex items-center gap-2"><span class="pw"><span class="pill-todo">À traiter</span></span><span class="text-[13px] text-slate-500">Retrait 24/12/2026</span></div><div class="mt-3 bt"><span class="btn-whatsapp w-full">Linge prêt : prévenir le client</span></div></article>`).join("");
$("#name").innerHTML=[..."DEKROU PRESSING"].map(c=>`<s>${c}</s>`).join("");

/* --- mesures (sans transformation) --- */
const P={};function measure(){for(const id of["ui2","ui3","ui4"]){const sc=$("#"+id).parentElement;sc.style.display="block";css($("#"+id),{transform:"none"});const o=$("#"+id).getBoundingClientRect();
  $$(`#${id} .r,#${id} .pl,#${id} .btn-whatsapp,#nameField`).forEach(e=>{const b=e.getBoundingClientRect();if($("#"+id).contains(e))e._p={x:b.x-o.x+b.width/2,y:b.y-o.y+b.height/2}});sc.style.display="none"}}

/* --- toile : fil, aiguille, vapeur, brins --- */
const cx=$("#cv").getContext("2d");
function spline(pts,u){const n=pts.length-1,f=cl(u)*n,i=Math.min(n-1,Math.floor(f)),v=f-i,g=k=>pts[cl(k,0,n)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=k=>.5*(2*b[k]+(c[k]-a[k])*v+(2*a[k]-5*b[k]+4*c[k]-d[k])*v*v+(3*b[k]-a[k]-3*c[k]+d[k])*v*v*v);return[h(0),h(1)]}
function thread(pts,u0,u1,col,w=11,needle=true){if(u1-u0<.002)return;const N=90,q=[];for(let i=0;i<=N;i++)q.push(spline(pts,lerp(u0,u1,i/N)));
  cx.lineCap="round";cx.lineJoin="round";
  for(let i=1;i<=N;i++){const k=i/N;cx.strokeStyle=col;cx.lineWidth=lerp(w*.35,w,Math.min(1,k*1.5));cx.beginPath();cx.moveTo(...q[i-1]);cx.lineTo(...q[i]);cx.stroke()}
  /* torsion du fil */ let acc=0;for(let i=1;i<=N;i++){const dx=q[i][0]-q[i-1][0],dy=q[i][1]-q[i-1][1],L=Math.hypot(dx,dy);for(;acc<L;acc+=15){const k=acc/L,x=q[i-1][0]+dx*k,y=q[i-1][1]+dy*k,a=Math.atan2(dy,dx)+.8;cx.strokeStyle="rgba(10,25,80,.32)";cx.lineWidth=2.2;cx.beginPath();cx.moveTo(x-Math.cos(a)*w*.4,y-Math.sin(a)*w*.4);cx.lineTo(x+Math.cos(a)*w*.4,y+Math.sin(a)*w*.4);cx.stroke()}acc-=L}
  if(needle){const h=q[N],p=q[N-3],a=Math.atan2(h[1]-p[1],h[0]-p[0]);cx.save();cx.translate(...h);cx.rotate(a);const g=cx.createLinearGradient(0,-9,0,9);g.addColorStop(0,"#fff");g.addColorStop(.5,"#d5dcec");g.addColorStop(1,"#7483ad");cx.fillStyle=g;cx.shadowColor="rgba(5,12,40,.35)";cx.shadowBlur=14;cx.shadowOffsetY=10;cx.beginPath();cx.moveTo(-8,-8);cx.quadraticCurveTo(20,-10,150,0);cx.quadraticCurveTo(20,10,-8,8);cx.quadraticCurveTo(-18,0,-8,-8);cx.fill();cx.shadowColor="transparent";cx.fillStyle="#33467f";cx.beginPath();cx.ellipse(8,0,11,2.8,0,0,7);cx.fill();cx.restore()}}
function steam(t,a,x,y,n,seed,pow=1){const d=t-a;if(d<0||d>1.7)return;for(let i=0;i<n*4;i++){const an=rnd(seed+i)*2*PI,v=lerp(60,700,Math.sqrt(rnd(seed+i+150)))*pow,k=1-Math.exp(-3.4*d),cur=d*1.2*(rnd(seed+i+300)-.5),px=x+Math.cos(an+cur)*v*k,py=y+Math.sin(an+cur)*v*.8*k-190*d*d,r=lerp(110,280,rnd(seed+i+190))*(.45+k)*pow,al=.13*Math.pow(1-d/1.7,1.6)*cl(d/.05);if(al<.002)continue;
  cx.save();cx.translate(px,py);cx.rotate(rnd(seed+i+400)*PI+cur);cx.scale(1.25,.8);const g=cx.createRadialGradient(0,0,0,0,0,r);for(let q=0;q<=6;q++)g.addColorStop(q/6,`rgba(255,255,255,${al*Math.exp(-3.2*(q/6)**2)*(1-(q/6)**4)})`);cx.fillStyle=g;cx.fillRect(-r,-r,2*r,2*r);cx.restore()}}
function snips(t,a,x,y,n,seed,cols){const d=t-a;if(d<0||d>1)return;for(let i=0;i<n;i++){const an=rnd(seed+i)*2*PI,v=lerp(220,640,rnd(seed+i+30)),k=1-Math.exp(-5*d),X=x+Math.cos(an)*v*k,Y=y+Math.sin(an)*v*k+420*d*d,r=an+d*lerp(-7,7,rnd(seed+i+60));cx.strokeStyle=cols[i%cols.length];cx.globalAlpha=1-E.in(d);cx.lineWidth=8;cx.lineCap="round";cx.beginPath();cx.arc(X,Y,26,r,r+1.5);cx.stroke();cx.globalAlpha=1}}
const PLANE=[[540,1330],[760,1180],[900,900],[700,640],[430,760],[520,1010],[800,930],[1000,640],[1240,380]];
const TA=[[60,1640],[210,1380],[330,980],[420,560],[700,330],[850,590],[600,800],[330,760],[356,680],[454,544]],
      TB=[[1010,250],[900,470],[770,860],[690,1330],[400,1560],[230,1290],[470,1080],[760,1050],[742,900],[724,544]];

/* --- post-production décrite par image --- */
const FX={shock:[[3.12,540,960],[7.27,720,1510],[14.02,560,1340],[20.72,540,710]],swirl:[[7.34,.42,7.82,.5]],ca:[[2.3,3.4],[7.25,8.3],[11.85,12.6],[20.65,21.1]]};
window.fx=t=>{const o={shock:[],swirl:0,ca:.0007,bloom:.10};for(const[a,x,y]of FX.shock){const d=t-a;if(d>=0&&d<.75)o.shock.push([x,y,1500*E.cub(d/.75),50*(1-d/.75)**1.5])}
  for(const[a,d,b,e]of FX.swirl){if(t>=a&&t<b)o.swirl=1.9*E.in(cl((t-a)/(b-a)));else if(t>=b&&t<b+e+.25)o.swirl=-1.7*(1-E.out(cl((t-b)/(e+.25))))}
  for(const[a,b]of FX.ca)if(t>a&&t<b)o.ca+=.0062*Math.sin(PI*(t-a)/(b-a));if(t>16.3)o.bloom=.2;return o};

const SC=[["#s1",0,2.86],["#s2",2.62,7.82],["#s3",7.82,12.14],["#s4",12.14,16.4],["#s5",16.4,18.7],["#s6",18.7,99]];
function tapRing(el,t,list,x,y,vis){let press=0,ring=0;for(const a of list){press=Math.max(press,Math.exp(-(((t-a)/.055)**2)));const d=t-a;if(d>=0&&d<.4)ring=d/.4}
  css(el,{left:x+"px",top:y+"px",opacity:vis,transform:`translateZ(46px) scale(${1-.24*press})`});css(el.firstChild,{opacity:ring?1-ring:0,transform:`scale(${1+ring*1.5})`})}

window.seek=t=>{for(const[id,a,b]of SC)$(id).style.display=t>=a&&t<b?"block":"none";cx.clearRect(0,0,1080,1920);
/* 1 ---------------------------------------------------------------- */
if(t<2.86){const dive=E.io(cl((t-2.0)/1.05)),z=1+dive*1.6,sw=Math.sin(t*2.3+.4)*3.2;
  css($("#shirt"),{transform:`scale(${z}) rotate(${sw}deg)`,transformOrigin:"62% 58%",filter:`drop-shadow(0 50px 50px rgba(8,18,60,.42)) ${dive>.03?blur(dive*16):""}`,opacity:1-cl((dive-.55)*2.6)});
  css($("#rail"),{transform:`translateY(${-dive*900}px)`});
  const pu=(host,near)=>$$(host+" .stub").forEach((s,i)=>{const n=near?4:9,a=i/n*2*PI+t*(near?.62:.5)+dive*2.4+(near?.7:0),R=(near?1000:640)*(1+dive*.9),x=540+Math.cos(a)*R-105,y=(near?1010:800)+Math.sin(a)*R*(near?.9:.95)+Math.sin(t*1.7+i*2)*24-145;
    css(s,{transform:`translate3d(${x}px,${y}px,0) rotate(${(rnd(i+7)-.5)*60+t*18}deg) rotateY(${Math.sin(t*1.5+i)*42}deg) scale(${(near?1.55:.74+.3*rnd(i))*(1+dive)})`,filter:blur((near?15:2.2+rnd(i+20)*3)+dive*18),opacity:(near?.95:.9)*(1-cl((dive-.35)*2.2))})});
  $("#shade").style.opacity=1-cl(dive*2.2);pu("#stubsBack",0);pu("#stubsFront",1);
  $("#tag").style.display="block";title("#t1",t+.42,0,2.05)}
/* étiquette qui se retourne et devient l'écran */
const fl=E.io(cl((t-1.98)/1.16)),TILT=-26;
if(t<2.62){const sw=Math.sin(t*2.3+.1)*5;cam($("#tag"),{fx:200,fy:280,sx:lerp(690,540,fl),sy:lerp(900,1000,fl),s:lerp(.56,1.75,fl),rx:lerp(4,14,fl),ry:lerp(-16+sw,90,cl(fl*2)),rz:lerp(9+sw,0,fl),z:0});$("#tag").style.display=fl<.5?"block":"none"}
/* 2 ---------------------------------------------------------------- */
if(t>=2.62&&t<7.82){const u=$("#ui2");let c=kf(t,[[3.14,{fx:200,fy:200,sx:540,sy:900,s:2.1,rx:16,ry:TILT,rz:5}],[4.35,{fx:200,fy:150,sx:560,sy:880,s:2.6,rx:20,ry:-19,rz:6}],[5.0,{fx:200,fy:280,sx:535,sy:1130,s:2.22,rx:15,ry:15,rz:-4}],[6.6,{fx:200,fy:280,sx:535,sy:1130,s:2.27,rx:12,ry:19,rz:-4}],[7.2,{fx:200,fy:420,sx:540,sy:1250,s:2.55,rx:12,ry:-8,rz:2}],[7.82,{fx:240,fy:515,sx:560,sy:1000,s:4.9,rx:0,ry:-34,rz:24},E.in]]);
  if(t<3.14){c={fx:200,fy:lerp(280,200,fl),sx:540,sy:lerp(950,900,fl),s:lerp(1.155,2.1,fl),rx:16,ry:lerp(-90,TILT,cl(fl*2-1)),rz:lerp(2,5,fl)}}cam(u,c);
  const rim=Math.exp(-(((t-3.05)/.35)**2));$("#ui2 .screen").style.boxShadow=`0 0 0 5px #0b1535,${-10*rim}px 0 0 5px rgba(110,231,183,${rim}),${10*rim}px 0 0 5px rgba(251,191,36,${rim}),0 40px 70px rgba(5,12,40,.45)`;
  $("#s2 .bg").style.opacity=1;
  const sc=tw(t,4.35,.7,0,176,E.io);$("#ui2 .scroll").style.transform=`translateY(${-sc}px)`;
  const NM="M. Kouassi",n=Math.floor(cl((t-3.42)/.85)*NM.length+.001);$("#typed").textContent=NM.slice(0,n);$("#caret").style.opacity=t<4.5&&(n<NM.length||Math.floor(t*4)%2)?1:0;
  const fy=t<4.4?150:lerp(150,285,E.io(cl((t-4.4)/.6)));$$("#ui2 .r").forEach(r=>r.style.filter=blur(cl((Math.abs(r._p.y-sc-fy)-105)/110,0,1)*2.6));
  const q=[0,0];let press=[0,0];TAPS.forEach(([a,i])=>{if(t>=a)q[i]++;const d=t-a;if(d>=0)press[i]=Math.max(press[i],Math.exp(-d*9))});
  [0,1].forEach(i=>{const e=$("#it"+i),on=q[i]>0,qe=e.querySelector(".q");qe.textContent=q[i];css(qe,{color:on?"#1e40af":"#cbd5e1",transform:`scale(${1+press[i]*.75})`});css(e,{borderColor:on?"#1d4ed8":"#e2e8f0",background:on?"#eff6ff":"#fff",transform:`scale(${1+press[i]*.035})`})});
  const T=[500,500,500,600,600];let tot=0,bp=0;TAPS.forEach(([a],i)=>{tot+=T[i]*tw(t,a+.36,.3);const d=t-a-.36;if(d>=0)bp=Math.max(bp,Math.exp(-d*8))});$("#bal").textContent=money(tot);
  css($("#bal"),{transform:`scale(${1+bp*.13})`,transformOrigin:"0 60%",color:bp>.25?"#047857":"#0f172a"});$("#bar2").style.transform=`translateZ(${tw(t,4.5,.7,0,34,E.io)}px)`;
  $$(".fs").forEach((f,i)=>{const[a,k]=TAPS[i],v=cl((t-a)/.42),p=$(`#it${k} .pl`)._p,w=E.io(v),x=lerp(p.x,62,w),y=lerp(p.y-sc,526,w)-Math.sin(PI*w)*80;css(f,{left:x+"px",top:y+"px",opacity:v>0&&v<1?1:0,transform:`translateZ(${40+90*Math.sin(PI*w)}px) rotate(${w*-200}deg) scale(${1.5-w*.8})`})});
  const p0=$("#it0 .pl")._p,p1=$("#it1 .pl")._p,sv=$("#save")._p,m=kf(t,[[4.62,{x:330,y:430}],[4.98,{x:p0.x,y:p0.y-176}],[5.55,{x:p0.x,y:p0.y-176}],[5.95,{x:p1.x,y:p1.y-176}],[6.55,{x:p1.x,y:p1.y-176}],[7.15,{x:sv.x,y:sv.y}]]);
  tapRing($("#tap2"),t,[...TAPS.map(x=>x[0]),SAVE],m.x,m.y,tw(t,4.6,.25)*(t<7.5?1:0));
  title("#t2",t,4.75,6.6)}
/* 3 ---------------------------------------------------------------- */
if(t>=7.82&&t<12.14){let c=kf(t,[[7.82,{fx:200,fy:280,sx:540,sy:1100,s:.9,rx:30,ry:60,rz:-34}],[8.6,{fx:200,fy:280,sx:535,sy:1130,s:2.26,rx:13,ry:17,rz:-3},E.out],[10.4,{fx:200,fy:280,sx:535,sy:1130,s:2.2,rx:11,ry:12,rz:-2.5}],[11.0,{fx:200,fy:280,sx:545,sy:1130,s:2.26,rx:11,ry:-13,rz:3}],[11.8,{fx:200,fy:280,sx:545,sy:1130,s:2.29,rx:10,ry:-16,rz:3.6}],[12.14,{fx:200,fy:280,sx:-640,sy:1100,s:2.3,rx:8,ry:-52,rz:0},E.in]]);cam($("#ui3"),c);
  const g=tw(t,8.05,.55,0,1,E.back);css($("#rec"),{transform:`translateZ(30px) scale(${lerp(.2,1,g)})`,opacity:cl((t-8.05)/.08),clipPath:`inset(-20px -20px ${lerp(88,-4,E.io(cl((t-8.1)/1.15)))}% -20px round 18px)`});
  $$("#rec p").forEach((p,i)=>{const u=tw(t,8.25+i*.095,.4);css(p,{opacity:u,filter:blur((1-u)*7),transform:`translateX(${(1-u)*-46}px)`})});
  css($(".tk"),{opacity:tw(t,9.5,.2),color:t>10?"#2563eb":"#64748b",transform:`scale(${1+.7*Math.exp(-Math.max(0,t-10)*9)*(t>=10?1:0)})`});
  const ty=tw(t,10.1,.3,0,1,E.back)*(t<10.75?1:0);css($("#typing"),{opacity:ty?1:0,transform:`translateZ(40px) scale(${ty})`});$$("#typing i").forEach((d,i)=>d.style.transform=`translateY(${-6*Math.max(0,Math.sin(t*11-i*.9))}px)`);
  const r=tw(t,10.75,.4,.3,1,E.back);css($("#rep"),{opacity:t>=10.75?1:0,transform:`translateZ(40px) scale(${r})`});$$("#rep .w").forEach((w,i)=>{const u=tw(t,10.8+i*.09,.32);css(w,{opacity:u,filter:blur((1-u)*8)})});
  title("#t3",t,8.4,11.8)}
/* 4 ---------------------------------------------------------------- */
if(t>=12.14&&t<16.4){const k=14.0,c=kf(t,[[12.14,{fx:200,fy:280,sx:1420,sy:1080,s:2.3,rx:8,ry:50,rz:0}],[12.75,{fx:200,fy:280,sx:540,sy:1100,s:2.08,rx:20,ry:-19,rz:5},E.out],[13.75,{fx:200,fy:300,sx:540,sy:1165,s:2.3,rx:13,ry:11,rz:-3}],[15.3,{fx:200,fy:300,sx:540,sy:1160,s:2.24,rx:11,ry:17,rz:-4}],[16.02,{fx:200,fy:300,sx:540,sy:1160,s:2.2,rx:10,ry:19,rz:-4}],[16.4,{fx:200,fy:300,sx:540,sy:2420,s:2.05,rx:50,ry:10,rz:-9},E.in]]);cam($("#ui4"),c);
  const target=$("#d1")._p.y-300,sc=tw(t,12.6,1.05,0,target,E.io);$("#ui4 .scroll").style.transform=`translateY(${-sc}px)`;
  $$("#ui4 .r").forEach(r=>r.style.filter=blur(cl((Math.abs(r._p.y-sc-300)-115)/130)*3*cl((t-13)/.6)));
  $$(".dc").forEach((d,i)=>{const u=tw(t,12.3+i*.09,.55);d.style.transform=`translateY(${(1-u)*120}px)`;d.style.opacity=u});
  const done=t>=k+.12,f=cl((t-k)/.24),pw=$("#d1 .pw"),bt=$("#d1 .bt");
  if(pw._s!==done){pw._s=done;pw.innerHTML=done?'<span class="pill-ready">Prêt le 23/12</span>':'<span class="pill-todo">À traiter</span>';bt.innerHTML=done?'<span class="btn-primary w-full">Encaisser 2 700 FCFA</span>':'<span class="btn-whatsapp w-full">Linge prêt : prévenir le client</span>';$("#stT").textContent=done?3:4;$("#stR").textContent=done?3:2}
  const fp=Math.cos(PI*f),pop=t>=k?Math.exp(-(t-k)*6):0;css(pw,{display:"inline-block",transform:`scale(${1+pop*.5},${(1+pop*.5)*Math.max(.04,Math.abs(fp))})`});css(bt,{transform:`scaleY(${Math.max(.04,Math.abs(fp))})`});
  if(t>=k)$("#d1").style.boxShadow=`0 0 0 ${3*pop+1.5}px #10b981,0 18px 40px rgba(16,60,120,.16)`;else $("#d1").style.boxShadow="";
  const b=$("#d1 .btn-whatsapp,#d1 .btn-primary"),by=$("#d1")._p.y-sc+78,m=kf(t,[[13.2,{x:350,y:700}],[13.92,{x:210,y:by}]]);tapRing($("#tap4"),t,[k],m.x,m.y,tw(t,13.15,.25)*(1-tw(t,14.45,.3)));
  const ts=tw(t,14.35,.5,0,1,E.back);css($("#toast"),{opacity:cl((t-14.35)/.1),transform:`translateZ(70px) translateY(${(1-ts)*90}px)`});
  const h=E.io(cl((t-14.12)/1.5));thread(PLANE,Math.max(0,E.io(cl((t-14.6)/1.35))),h,"#0ea271",17,h<1);snips(t,k+.02,560,1340,22,5,["#10b981","#1e40af","#f59e0b"]);
  title("#t4",t,12.75,15.95)}
/* 5 ---------------------------------------------------------------- */
if(t>=16.4&&t<18.7){$$(".arc").forEach((a,i)=>{const u=tw(t,16.33+(3-i)*.06,.42,0,1,E.back),off=tw(t,17.0+i*.05,.25);css(a,{opacity:cl(u)*lerp(1,.26,off),transform:`scale(${u})`,transformOrigin:"100px 150px"})});
  $("#slash").style.strokeDashoffset=1-tw(t,16.95,.26,0,1,E.io);$("#slash").style.opacity=t>16.96?1:0;
  const sh=t>17.1?Math.exp(-(t-17.1)*9)*Math.sin((t-17.1)*60)*16:0,ex=tw(t,18.35,.35,0,1,E.in);css($("#wifi"),{transform:`translate(${sh}px,${-ex*500}px) scale(${1+(t-16.4)*.03})`,filter:blur(ex*14)});
  title("#t5a",t,16.5,18.35);title("#t5b",t,17.3,18.38)}
/* 6 ---------------------------------------------------------------- */
if(t>=18.7){const hit=20.7,h=E.io(cl((t-18.4)/1.65)),tail=E.io(cl((t-19.15)/1.45));
  if(t<20.75){thread(TA,tail,h,"#ffffff",19,h<.995);thread(TB,tail,h,"#34d399",19,h<.995)}
  const ln=tw(t,19.95,.72,0,1,E.io),on=t>=hit,d=t-hit;css($("#lline"),{strokeDashoffset:1-ln,opacity:on?0:ln>0?1:0});
  const pop=on?1+.16*Math.exp(-d*5)*Math.cos(d*13):.94;css($("#logo"),{transform:`scale(${pop*(1+Math.max(0,d)*.009)}) rotateY(${on?-24*Math.exp(-d*4)*Math.cos(d*7):0}deg)`});
  css($("#lbox"),{opacity:on?1:0});css($("#lshirt"),{opacity:on?1:0});
  const c=tw(t,21.1,.4,0,1,E.back);css($("#lchk"),{opacity:t>21.1?1:0,transform:`scale(${c})`,transformOrigin:"47px 47px"});$("#ltick").style.strokeDashoffset=1-tw(t,21.28,.26,0,1,E.io);
  $$("#name s").forEach((s,i)=>{const u=tw(t,21.0+i*.028,.55);css(s,{opacity:cl(u*1.5),filter:blur((1-u)*18),transform:`translateY(${(1-u)*90}px) rotate(${(1-u)*(i%2?9:-9)}deg)`})});
  title("#t6",t,21.55,99);
  const b=tw(t,22.0,.55,0,1,E.back);css($("#cta"),{opacity:cl((t-22)/.08),transform:`scale(${lerp(.5,1,b)*(1+.022*Math.max(0,Math.sin((t-22.5)*PI))*(t>22.5?1:0))})`});
  steam(t,hit,540,710,34,9,1.25)}
steam(t,3.1,540,1000,22,70,1.05);if(t<7.82)steam(t,SAVE+.02,720,1510,16,140,.8);
const dm=t>3.2&&t<16.2;css($("#demo"),{display:dm&&!(t>7.4&&t<8.2)&&!(t>11.85&&t<12.6)?"block":"none"})};

/* --- bruitages : [temps, son, gain dB] (aucune musique) --- */
window.sfx=[[.02,"foley-fabric-slide",4],[.5,"foley-paper-slide",0],[1.25,"foley-paper-touch",0],[2.62,"whoosh-slow-medium",0],[3.12,"impact-deep-soft",2],[3.14,"appear-poof",1],
...[0,1,2,3,4,5,6,7,8,9].map(i=>[3.5+i*.085,"keyboard-letter-soft",-3]),[4.7,"whoosh-medium-soft",-1],
...TAPS.flatMap(([a],i)=>[[a,"click-tap-firm",2],[a+.4,"data-number-land",-1]]),[6.9,"whoosh-medium-soft",-2],[SAVE,"click-button-firm",4],[SAVE+.04,"appear-poof",1],[7.8,"whoosh-medium-hard",0],[8.07,"notification-message-out-clear",0],[8.35,"foley-paper-slide",1],[10.0,"digital-blip-subtle",-4],[10.12,"pop-small-in",0],[10.76,"notification-message-in-soft",2],[12.12,"whoosh-fast-hard",0],[13.1,"swipe-slow-soft",2],[14.0,"click-tap-firm",3],[14.12,"notification-success-soft",1],[14.55,"whoosh-slow-soft",2],[14.38,"pop-medium-in",-2],[16.4,"whoosh-medium-medium",0],[16.55,"pop-small-in",0],[17.05,"swish-hard",1],[17.12,"impact-medium-soft",3],[17.4,"foley-card-slide",0],[18.68,"whoosh-medium-soft",0],[19.3,"foley-fabric-slide",3],[20.0,"props-zip",-2],[20.7,"impact-deep-firm",2],[20.72,"props-splash",-14],[20.74,"appear-poof",3],[20.78,"sting-warm-short",0],[21.12,"pop-medium-in",0],[21.35,"writing-marker-tick",0],[22.03,"pop-large-in",-1]];
window.DUR=DUR;window.ready=document.fonts.ready.then(async()=>{await Promise.all(["800 40px 'bricolage-grotesque'","700 20px Inter","600 20px 'jetbrains-mono'"].map(f=>document.fonts.load(f)));measure();seek(0);return[...document.fonts].filter(f=>f.status=="loaded").map(f=>f.family+f.weight)});
