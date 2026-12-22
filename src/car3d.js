/* ---------- 立体的车：全部用捏圆的方块拼出来，不用任何外部模型 ---------- */
const C3=(()=>{
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mix=(a,b,t)=>a+(b-a)*t;
const tone=(h,k)=>'#'+hex(h).map(x=>Math.round(Math.max(0,Math.min(1,k>1?x+(1-x)*(k-1):x*k))*255).toString(16).padStart(2,'0')).join('');
const sg=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* 一块：map 把 [-1,1] 的圆角方块捏成想要的样子。a 是前后圆不圆，b 是截面圆不圆，1 = 正圆，越小越方 */
const memoT={};   // 一半的点照顾圆角，一半的点照顾中间，弯的地方才不会有折痕
const steps=(n,a)=>memoT[n+'_'+a]??=(()=>{const m=a<.5?n>>1:0,r=[];for(let i=0;i<=n-m;i++)r.push(Math.PI*i/(n-m));for(let i=0;i<m;i++){const z=1-2*(i+.5)/m;r.push(Math.acos(sg(z,1/a)))}return r.sort((x,y)=>x-y)})();
function part(){
  const v=[],ix=[];
  const put=(map,col,o={})=>{
    const{g=.5,f=0,a=.4,b=.4,nu=12,nv=20}=o,C0=typeof col=='string'&&hex(col),base=v.length/11,Q=(t,p)=>{const s=Math.pow(Math.max(0,Math.sin(t)),a);return[s*sg(Math.cos(p),b),s*sg(Math.sin(p),b),sg(Math.cos(t),a)]},P=(t,p)=>map(...Q(t,p)),ts=steps(nu,a);
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
      const t=ts[i],p=2*Math.PI*j/nv,q=P(t,p),C=C0||col(...Q(t,p));let n;
      if(!i||i==nu){const c=map(0,0,i?-.8:.8);n=q.map((x,k)=>x-c[k])}
      else{const e=.03,A=P(t+e,p),B=P(t-e,p),D=P(t,p+e),E=P(t,p-e),c=map(0,0,sg(Math.cos(t),a)*.9);n=cross(A.map((x,k)=>x-B[k]),D.map((x,k)=>x-E[k]));if(n[0]*(q[0]-c[0])+n[1]*(q[1]-c[1])+n[2]*(q[2]-c[2])<0)n=n.map(x=>-x)}
      const l=Math.hypot(...n)||1;v.push(...q,n[0]/l,n[1]/l,n[2]/l,...C,g,f)}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=base+i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,a+1,b,b+1)}
    return K};
  const K={v,ix,put,
    box:(x,y,z,w,h,d,c,o)=>put((X,Y,Z)=>[x+X*w,y+Y*h,z+Z*d],c,o),
    ball:(x,y,z,w,h,d,c,o)=>put((X,Y,Z)=>[x+X*w,y+Y*h,z+Z*d],c,{a:1,b:1,...o}),
    disc:(x,y,z,r,h,c,o)=>put((X,Y,Z)=>[x+X*r,y+Z*h,z+Y*r],c,{a:.3,b:1,nu:10,...o}),        // 平放的圆饼
    side:(x,y,z,r,h,c,o)=>put((X,Y,Z)=>[x+Z*h,y+X*r,z+Y*r],c,{a:.35,b:1,nu:10,nv:24,...o}),  // 立着的圆饼，轮子
    face:(x,y,z,r,h,c,o)=>put((X,Y,Z)=>[x+X*r,y+Y*r,z+Z*h],c,{a:.5,b:1,nu:8,...o}),          // 朝前的圆饼，车灯
    rod:(p,q,r,c,o)=>put((X,Y,Z)=>{const t=(Z+1)/2;return[mix(p[0],q[0],t)+X*r,mix(p[1],q[1],t)+(Math.abs(q[1]-p[1])>Math.abs(q[2]-p[2])?0:Y*r),mix(p[2],q[2],t)+(Math.abs(q[1]-p[1])>Math.abs(q[2]-p[2])?Y*r:0)]},c,{a:.3,b:1,nu:6,nv:10,...o}),
    tube:(f,r,c,o)=>put((X,Y,Z)=>{const t=(Z+1)/2,p=f(t),k=typeof r=='function'?r(t):r,q=f(t+.01),w=f(t-.01),u=(d=>d.map(x=>x/(Math.hypot(...d)||1)))([0,1,2].map(i=>q[i]-w[i])),e=(o||{}).up||(Math.abs(u[0])>.8?[0,1,0]:[1,0,0]),d=e[0]*u[0]+e[1]*u[1]+e[2]*u[2],a=(v=>v.map(x=>x/Math.hypot(...v)))(e.map((x,i)=>x-d*u[i])),b=cross(u,a);return[0,1,2].map(i=>p[i]+a[i]*X*k+b[i]*Y*k)},c,{a:.25,b:1,nu:26,nv:12,...o}),
    ring:(m,r,k,c,o)=>put((X,Y,Z)=>{const h=Math.hypot(X,Y)||1,a=Z*Math.PI,d=r+X/h*k;return m(Math.cos(a)*d,Math.sin(a)*d,Y/h*k)},c,{a:1,b:1,nu:44,nv:14,...o}),   // 圈圈
    /* 车身：几个截面 [前后位置, 半宽, 底, 顶] 连成一条顺的壳 */
    loft:(st,c,o)=>{const at=z=>{let i=0;while(i<st.length-2&&z>st[i+1][0])i++;const a=st[i],b=st[i+1],p=st[i-1]||a,n=st[i+2]||b,t=(z-a[0])/(b[0]-a[0]);return[1,2,3].map(k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-n[k])*t*t+(3*a[k]-p[k]-3*b[k]+n[k])*t*t*t))};
      const O={a:.3,b:.36,nu:44,nv:40,...o},z0=st[0][0],z1=st[st.length-1][0];
      put((X,Y,Z)=>{const z=mix(z0,z1,(Z+1)/2),[w,y0,y1]=at(z);return[X*w,(y0+y1)/2+Y*(y1-y0)/2,z]},c,O);
      /* 表面在哪里：车灯、保险杠、车窗都贴着它放。F 前 K 后 S 侧 T 顶 */
      const e=2/O.b,sec=z=>{const Z=Math.min(1,Math.abs((z-z0)/(z1-z0)*2-1)),k=Math.pow(Math.max(0,1-Math.pow(Z,2/O.a)),O.a/2),[w,a,b]=at(Math.max(z0,Math.min(z1,z)));return[w*k,(a+b)/2,(b-a)/2*k]},
        inn=(x,y,z)=>{const[w,m,h]=sec(z);return w>1e-4&&h>1e-4&&Math.pow(Math.abs(x/w),e)+Math.pow(Math.abs((y-m)/h),e)<=1},
        end=(x,y,q)=>{const c=mix(z0,z1,.5),m=sec(c)[1];for(let i=0;i<14&&!inn(x,y,c);i++){x*=.94;y=m+(y-m)*.94}let a=c,b=q;for(let i=0;i<22;i++){const t=(a+b)/2;inn(x,y,t)?a=t:b=t}return a},
        rim=(v,h)=>Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(v/h)),e)),1/e);
      return{at,arc:(y,c,th)=>{const dx=Math.sin(th),dz=Math.cos(th);let a=0,b=3;for(let i=0;i<24;i++){const t=(a+b)/2;inn(dx*t,y,c+dz*t)?a=t:b=t}return[dx*a,c+dz*a]},F:(x,y)=>end(x,y,z1),K:(x,y)=>end(x,y,z0),S:(y,z)=>{const[w,m,h]=sec(z);return w*rim(y-m,h)},T:(x,z)=>{const[w,m,h]=sec(z);return m+h*rim(x,w)}}}};
  return K}
/* ---------- 八台车 ---------- */
const GL_='#26324a',DK='#24212e',SV='#d5dae2',LT='#fff3c4',RD='#e5323f';
function wheels(p,zs,R,x,w,o={}){for(const z of zs)for(const s of[-1,1]){const X=typeof x=='function'?x(z):x;p.side(s*X,R,z,R,w,'#24222c',{g:.18});p.side(s*(X+w*.5),R,z,R*.66,w*.6,o.rim||'#a9afbc',{g:.9});p.side(s*(X+w*.62),R,z,R*.56,w*.55,o.hub||SV,{g:.9});p.side(s*(X+w*1.02),R,z,R*.2,w*.26,o.cap||'#8f97a5',{g:.9,nu:6,nv:12})}}
/* 贴在车壳 q 上的零件：形状在平面上量，深浅跟着车壳走 */
const onF=(p,q,x,y,rx,ry,h,c,o)=>p.put((X,Y,Z)=>{const u=x+X*rx,v=y+Y*ry;return[u,v,Math.max(q.F(u,v),q.F(x,y)-(o?.dip??9))+Z*h]},c,{a:.4,b:1,nu:10,nv:24,g:.9,...o});
const onK=(p,q,x,y,rx,ry,h,c,o)=>p.put((X,Y,Z)=>{const u=x+X*rx,v=y+Y*ry;return[u,v,q.K(u,v)-Z*h]},c,{a:.4,b:1,nu:10,nv:24,g:.9,...o});
const onS=(p,q,s,y,z,ry,rz,h,c,o)=>p.put((X,Y,Z)=>{const v=y+Y*ry,w=z+X*rz;return[s*(q.S(v,w)+Z*h),v,w]},c,{a:.3,b:.34,nu:8,nv:28,g:.9,...o});
const onT=(p,q,x,z,rx,rz,h,c,o)=>p.put((X,Y,Z)=>{const u=x+X*rx,w=z+Y*rz;return[u,q.T(u,w)+Z*h,w]},c,{a:.3,b:.5,nu:8,nv:28,g:.9,...o});
const lamps=(p,q,x,y,r,o={})=>{for(const s of[-1,1]){onF(p,q,s*x,y,r*1.2,(o.ry||r)*1.2,.05,o.rim||SV,{b:o.b||1,dip:.07});onF(p,q,s*x,y,r,o.ry||r,.1,LT,{a:.6,b:o.b||1,g:1,f:4,dip:.04})}};
const tails=(p,q,x,y,w,h,o={})=>{for(const s of[-1,1]){onK(p,q,s*x,y,w+.025,h+.025,.03,o.rim||SV,{b:.45});onK(p,q,s*x,y,w,h,.055,RD,{b:.45,g:.9,f:4})}};
/* 保险杠：沿着车头车尾弯过去 */
const bump=(p,q,k,y,r,c,o={})=>{const e=q.F(0,y),b=q.K(0,y),m=k>0?e-(o.d||.75):b+(o.d||.75);p.tube(t=>{const h=(t*2-1)*(o.arc||1.12)+(k>0?0:Math.PI),[x,z]=q.arc(y,m,h);return[x+Math.sin(h)*r*.5,y,z+Math.cos(h)*r*.5]},r,c,{nu:48,nv:14,g:.9,up:[0,1,0],...o})};
/* 轮眉 */
const flare=(p,q,z,R,c,o={})=>{for(const s of[-1,1])p.put((X,Y,Z)=>{const a=Z*(o.arc||1.5),r=R*(o.k||1.17)+Y*(o.th||.04),v=R+Math.cos(a)*r,w=z+Math.sin(a)*r,x=o.x??q.S(Math.max(.5,v),w);return[s*(x+X*(o.w||.04)+(o.dx||0)),v,w]},c,{a:.2,b:.7,nu:30,nv:12,g:.8,...o.m})};
const plate_=(p,q,y,c='#fff7e2')=>onK(p,q,0,y,.24,.085,.03,c,{b:.3,g:.5});
const mirror=(p,x,y,z,c)=>{for(const s of[-1,1]){p.ball(s*(x+.1),y,z,.13,.085,.075,c,{a:.8,b:.75,g:.8});p.ball(s*(x+.115),y,z-.06,.09,.058,.025,SV,{b:.7,g:1})}};
/* 车舱：玻璃、窗框和车顶是同一个壳。z0 z1 是车顶从哪里到哪里 */
const cabin=(p,st,z0,z1,o={})=>{const A=st[0][0],B=st[st.length-1][0];if(o.f>5)z0=A+.05*(B-A);if(o.f==6)z1=B-.05*(B-A);const n=z=>(z-A)/(B-A)*2-1,a=n(z0),b=n(z1);return p.loft(st,(X,Y,Z)=>[(X+1)/2,(Y+1)/2,((Z<a?mix(-1,-.4,(Z+1)/(a+1)):Z>b?mix(.4,1,(Z-b)/(1-b)):mix(-.4,.4,(Z-a)/(b-a)))+1)/2],{f:5,g:1,nu:56,nv:56,...o})};
const spots=(q,cb,zt,ex,ez,ty,o={})=>({top:[0,cb.T(0,zt)-.02,zt],ear:[ex,cb.T(ex,ez)-.03,ez],tail:[ty,q.K(0,ty)-.02],...o});
/* 每台车回传：车顶放东西的地方 top、耳朵 ear [半宽,高,前后]、尾巴 tail [高,前后]、轮子 wh [后,前,半径] */
const CAR={
sedan(p,c){
  const q=p.loft([[-1.72,.84,.34,.96],[-1.1,.94,.28,1.04],[0,.96,.26,1.04],[1,.94,.28,1.0],[1.72,.84,.34,.86]],c,{f:1,g:.8,a:.34,b:.42});
  const k=cabin(p,[[-1.34,.72,.84,1.0],[-.8,.79,.84,1.58],[-.15,.82,.84,1.76],[.42,.79,.84,1.66],[1.12,.72,.84,.98]],-.86,.5,{a:.34,b:.42});
  bump(p,q,1,.42,.085,SV);bump(p,q,-1,.42,.085,SV);lamps(p,q,.54,.68,.14);tails(p,q,.56,.72,.13,.075);onF(p,q,0,.64,.24,.06,.025,DK,{b:.4});plate_(p,q,.62);
  for(const s of[-1,1])onS(p,q,s,.86,-.26,.025,.09,.03,SV);mirror(p,.76,1.1,.72,c);for(const z of[-1.06,1.06])flare(p,q,z,.4,c);
  wheels(p,[-1.06,1.06],.4,z=>q.S(.55,z)-.1,.15);return spots(q,k,-.2,.46,.3,.74,{wh:[-1.06,1.06,.4]})},
beetle(p,c){
  const q=p.loft([[-1.6,.6,.38,.86],[-1.1,.78,.3,1.12],[0,.84,.28,1.14],[1,.72,.3,1.08],[1.56,.56,.38,.82]],c,{f:1,g:.85,a:.6,b:.62});
  const k=cabin(p,[[-1.3,.5,.86,1.0],[-.78,.7,.86,1.56],[-.12,.77,.86,1.82],[.42,.72,.86,1.64],[.98,.56,.86,1.02]],-.7,.34,{a:.55,b:.62});
  for(const z of[-.98,.98])for(const s of[-1,1])p.put((X,Y,Z)=>[s*(.74+X*.26),.56+Y*.42,z+Z*.6],c,{a:.85,b:.85,nu:22,nv:28,g:.85,f:1});
  for(const s of[-1,1]){p.face(s*.72,.76,1.45,.19,.12,SV,{g:.9});p.ball(s*.72,.76,1.53,.16,.16,.08,LT,{g:1,f:4});p.face(s*.74,.72,-1.53,.11,.05,SV,{g:.9});p.ball(s*.74,.72,-1.57,.085,.085,.05,RD,{g:.9,f:4});onS(p,q,s,.9,-.2,.022,.08,.03,SV);p.box(s*.86,.33,0,.1,.045,.5,DK,{g:.3})}
  for(const k of[-1,1])p.tube(t=>{const u=2*t-1;return[u*.82,.4,k*(1.66-.2*u*u)]},.06,SV,{g:.9});onT(p,q,0,1.2,.03,.2,.02,SV,{b:.6});plate_(p,q,.62);
  wheels(p,[-.98,.98],.4,.86,.13,{hub:'#f3f1ea'});return spots(q,k,-.14,.36,.24,.76,{wh:[-.98,.98,.4]})},
van(p,c){
  const q=p.loft([[-1.7,.86,.32,1.92],[-1,.92,.28,2.04],[.4,.92,.28,2.04],[1.16,.9,.28,1.94],[1.46,.87,.3,1.62],[1.72,.84,.32,1.06]],c,{f:3,g:.7,a:.2,b:.27});
  for(const s of[-1,1]){for(const[z,w]of[[-1.08,.38],[-.14,.42],[.78,.36]])onS(p,q,s,1.5,z,.25,w,.018,GL_,{g:1});p.tube(t=>{const z=mix(-1.6,1.4,t);return[s*(q.S(1.02,z)+.004),1.02,z]},.032,'#fff3da',{g:.5,nu:40});onS(p,q,s,.88,.3,.025,.09,.03,SV)}
  onF(p,q,0,1.49,.72,.27,.018,GL_,{a:.3,b:.3,g:1,nv:40});onK(p,q,0,1.52,.62,.24,.018,GL_,{a:.3,b:.3,g:1,nv:40});for(const s of[-1,1])p.rod([s*.3-.05,1.24,q.F(s*.3,1.24)+.035],[s*.3+.22,1.36,q.F(s*.3+.22,1.36)+.035],.016,DK);
  lamps(p,q,.56,.78,.16);tails(p,q,.68,.86,.07,.16);onF(p,q,0,.78,.26,.05,.025,DK,{b:.4});bump(p,q,1,.42,.09,SV);bump(p,q,-1,.42,.09,SV);plate_(p,q,.66);mirror(p,.9,1.3,1.18,c);for(const z of[-1.04,1.06])flare(p,q,z,.4,c);
  wheels(p,[-1.04,1.06],.4,z=>q.S(.55,z)-.1,.15);return spots(q,q,-.2,.54,.7,1.12,{wh:[-1.04,1.06,.4]})},
jeep(p,c){
  const q=p.loft([[-1.5,.8,.46,1.14],[0,.82,.44,1.16],[.5,.82,.44,1.16],[1.5,.76,.46,1.1]],c,{f:1,g:.6,a:.16,b:.2});
  const k=cabin(p,[[-1.44,.76,1.04,1.88],[-.6,.79,1.04,1.94],[.2,.79,1.04,1.92],[.46,.76,1.04,1.86]],-1.4,.42,{f:6,a:.12,b:.2});
  for(const x of[-.27,-.135,0,.135,.27])onF(p,q,x,.82,.032,.17,.02,DK,{b:.4,nv:16});lamps(p,q,.52,.84,.14);tails(p,q,.68,.82,.055,.11);
  for(const z of[-1.0,1.04])flare(p,q,z,.5,DK,{k:1.2,arc:1.25,x:.92,w:.17,th:.045,m:{g:.3}});for(const s of[-1,1]){p.box(s*.9,.46,.02,.14,.045,.44,DK,{g:.3});onS(p,q,s,.92,-.3,.025,.09,.03,DK)}
  bump(p,q,1,.52,.1,DK,{g:.4});bump(p,q,-1,.52,.1,DK,{g:.4});p.face(0,1.06,-1.62,.38,.12,'#24222c',{g:.2,nv:30});p.face(0,1.06,-1.73,.21,.05,SV,{g:.9});p.face(0,1.06,-1.78,.07,.03,'#8f97a5',{g:.9});
  p.rod([-.6,k.T(.5,.28)+.05,.28],[.6,k.T(.5,.28)+.05,.28],.035,DK);for(const x of[-.45,-.15,.15,.45]){p.face(x,k.T(x,.28)+.1,.3,.115,.06,DK,{g:.4});p.ball(x,k.T(x,.28)+.1,.35,.09,.09,.05,LT,{g:1,f:4})}mirror(p,.76,1.24,.4,DK);
  wheels(p,[-1.0,1.04],.5,.9,.17);return spots(q,k,-.6,.54,-.06,.9,{bow:[1.06,-1.78],wh:[-1.0,1.04,.5]})},
pickup(p,c){
  const q=p.loft([[-1.9,.88,.38,1.0],[-.6,.92,.36,1.02],[.2,.92,.36,1.08],[1,.91,.36,1.08],[1.78,.84,.4,.96]],c,{f:1,g:.7,a:.24,b:.3});
  p.put((X,Y,Z)=>{const a=Z*Math.PI,r=1+X*.055,u=sg(Math.sin(a),.22)*.855*r,w=sg(Math.cos(a),.22)*.71*r;return[u,1.02+Y*.21,-1.16+w]},c,{a:1,b:.4,nu:72,nv:16,g:.7});p.box(0,1.0,-1.16,.8,.04,.66,'#3a3540',{g:.2,a:.2,b:.2});for(let i=-3;i<4;i++)p.box(i*.21,1.045,-1.16,.03,.015,.6,'#565062',{g:.2,nu:6,nv:8});
  const k=cabin(p,[[-.5,.8,.92,1.72],[-.1,.83,.92,1.82],[.5,.8,.92,1.7],[1.16,.74,.9,1.04]],-.46,.56,{f:7,a:.2,b:.36});
  bump(p,q,1,.48,.1,SV);bump(p,q,-1,.48,.09,SV);lamps(p,q,.58,.78,.14);onF(p,q,0,.76,.28,.1,.025,DK,{b:.35});onF(p,q,0,.76,.28,.018,.04,SV,{b:.5});tails(p,q,.72,.7,.055,.1);plate_(p,q,.7);for(const s of[-1,1])onS(p,q,s,.9,-.18,.025,.09,.03,SV);mirror(p,.78,1.18,.8,c);
  for(const z of[-1.16,1.1])flare(p,q,z,.45,c,{th:.05,w:.05});wheels(p,[-1.16,1.1],.45,z=>q.S(.6,z)-.1,.16);return spots(q,k,0,.46,.36,.84,{bow:[.98,q.K(0,.98)-.03],wh:[-1.16,1.1,.45]})},
classic(p,c){
  const D=tone(c,.62),G='#d9b45a',q=p.loft([[-1.46,.62,.44,1.06],[-.9,.74,.42,1.18],[.2,.72,.42,1.18],[.9,.52,.46,1.16],[1.6,.44,.48,1.12]],c,{f:1,g:.8,a:.2,b:.34});
  const k=cabin(p,[[-1.22,.64,1.0,1.8],[-.6,.71,1.0,1.95],[.1,.7,1.0,1.92],[.44,.64,1.0,1.78]],-1.16,.4,{f:6,a:.18,b:.34});
  for(const s of[-1,1]){p.tube(t=>[s*.76,.86*Math.sin(Math.PI*(.12+.8*t))**.6+.08,mix(1.76,.34,t)],t=>.19,D,{g:.8});p.tube(t=>[s*.76,.82*Math.sin(Math.PI*(.12+.76*t))**.6+.08,mix(-.4,-1.7,t)],t=>.19,D,{g:.8});p.box(s*.76,.42,-.02,.18,.05,.52,D,{g:.6});
    p.rod([s*.34,.98,1.5],[s*.54,1.0,1.5],.035,G,{g:1});p.face(s*.54,1.04,1.56,.18,.13,G,{g:1});p.ball(s*.54,1.04,1.66,.145,.145,.07,LT,{g:1,f:4});p.rod([s*.4,.46,1.4],[s*.4,.44,1.82],.03,G,{g:1});onS(p,q,s,.96,-.32,.022,.07,.03,G)}
  onF(p,q,0,.82,.34,.3,.045,G,{a:.25,b:.32,g:1});for(const x of[-.2,-.1,0,.1,.2])onF(p,q,x,.82,.026,.23,.06,DK,{b:.4,nv:14});p.ball(0,q.T(0,1.5)+.05,1.52,.055,.09,.055,G,{g:1});
  p.tube(t=>[mix(-.78,.78,t),.44,1.88-.1*(2*t-1)**2],.05,G,{g:1});p.tube(t=>[mix(-.7,.7,t),.46,-1.6+.08*(2*t-1)**2],.045,G,{g:1});tails(p,q,.42,.74,.06,.06,{rim:G});plate_(p,q,.64);
  wheels(p,[-1.04,1.06],.45,.76,.12,{hub:'#f3ead2',cap:G,rim:G});return spots(q,k,-.42,.42,.12,.86)},
cabrio(p,c){
  const q=p.loft([[-1.8,.78,.34,.98],[-1.2,.93,.28,1.1],[-.2,.95,.26,1.03],[.9,.93,.28,1.02],[1.8,.78,.34,.82]],c,{f:1,g:.9,a:.36,b:.44}),S_='#f0dcc0';
  onT(p,q,0,-.24,.7,.82,.02,'#3a2430',{g:.3,a:.2,b:.34,nv:44});p.ring((x,y,z)=>{const u=sg(x,.5)*.72,w=-.24+sg(y,.5)*.84;return[u,q.T(u,w)+.02+z,w]},1,.035,S_,{g:.4,nu:64});
  for(const x of[-.34,.34]){p.box(x,1.1,-.12,.27,.09,.28,S_,{g:.3});p.put((X,Y,Z)=>[x+X*.26,1.32+Y*.27,-.44-Y*.07+Z*.09],S_,{g:.3,b:.5});p.ball(x,1.62,-.5,.14,.09,.08,S_,{g:.3,b:.6})}p.box(0,1.16,-.9,.58,.17,.1,S_,{g:.3});
  const W=(u,v)=>{const x=u*(.8-.07*v),z=.74-.2*u*u;return[x,q.T(x*.94,z)+(1.5-q.T(0,.74))*v*(1-.06*u*u),z-.26*v]};p.put((X,Y,Z)=>{const r=W(X*.99,(Y+1)/2);return[r[0],r[1],r[2]+Z*.012]},'#a9d0ea',{g:1,a:.14,b:.14,nv:40});
  for(const u of[-1,1]){p.tube(t=>W(u,t*.98),.034,SV,{g:.9});p.ball(...W(u,.98),.036,.036,.036,SV,{g:.9})}p.tube(t=>W(t*2-1,.98),.034,SV,{g:.9,up:[0,1,0]});p.ring((x,y,z)=>[-.34+x,1.26+y*.9+z*.4,.24-y*.42+z],.16,.028,DK,{nv:8});p.rod([-.34,1.26,.24],[-.34,1.12,.52],.025,DK);
  lamps(p,q,.52,.66,.13);tails(p,q,.5,.74,.14,.055);bump(p,q,1,.42,.075,SV);bump(p,q,-1,.42,.075,SV);onF(p,q,0,.6,.22,.05,.025,DK,{b:.4});plate_(p,q,.6);for(const s of[-1,1])onS(p,q,s,.86,-.3,.025,.09,.03,SV);mirror(p,.74,1.13,.66,c);
  for(const z of[-1.08,1.1])flare(p,q,z,.39,c);wheels(p,[-1.08,1.1],.39,z=>q.S(.55,z)-.1,.15,{hub:'#f3ead2'});return{top:[0,q.T(0,-1.36)-.02,-1.36],ear:[.5,1.46,.5],tail:[.76,q.K(0,.76)-.02],wh:[-1.08,1.1,.39]}},
sport(p,c){
  const q=p.loft([[-1.86,.88,.32,.98],[-1.2,.99,.22,1.04],[0,.95,.2,.94],[1.1,.98,.2,1.0],[1.94,.84,.24,.72]],c,{f:1,g:1,a:.36,b:.44});
  const k=cabin(p,[[-1.4,.6,.8,.94],[-.7,.71,.8,1.32],[-.16,.74,.8,1.44],[.3,.7,.8,1.32],[1.2,.62,.76,.94]],-.68,.24,{a:.42,b:.5});
  for(const s of[-1,1]){onT(p,q,s*.58,1.42,.19,.2,.02,DK,{b:.6});onT(p,q,s*.58,1.42,.15,.155,.045,LT,{b:.6,g:1,f:4});onS(p,q,s,.6,-.4,.1,.2,.02,DK,{b:.5});onT(p,q,s*.3,1.0,.09,.16,.012,DK,{b:.4});
    p.rod([s*.6,q.T(.6,-1.6)-.05,-1.6],[s*.6,1.3,-1.68],.045,DK);onK(p,q,s*.3,.4,.09,.075,.06,SV,{g:1});onK(p,q,s*.3,.4,.06,.05,.07,DK,{g:.3});p.box(s*.93,1.32,-1.72,.03,.11,.2,c,{g:1})}
  p.put((X,Y,Z)=>[X*.94,1.31+Y*.04+.03*Z*-1,-1.72+Z*.19],c,{g:1,a:.4,b:.4,nv:32});onK(p,q,0,.76,.66,.045,.05,RD,{b:.4,g:1,f:4,nv:40});onF(p,q,0,.34,.5,.07,.03,DK,{b:.4,nv:40});bump(p,q,1,.25,.045,DK,{g:.5});plate_(p,q,.58);mirror(p,.66,1.03,.66,c);
  for(const z of[-1.16,1.16])flare(p,q,z,.42,c,{th:.045,w:.05});wheels(p,[-1.16,1.16],.42,z=>q.S(.5,z)-.1,.17,{hub:'#6a7080',cap:RD,rim:'#3a3d49'});return spots(q,k,-.24,.38,.14,.84,{wh:[-1.16,1.16,.42]})}};
/* 路上的其他东西：大货车、羊、路障 */
const RIG={
truck(p,c){
  p.loft([[1.9,.82,.42,1.9],[2.6,.88,.4,1.98],[3.3,.86,.4,1.72],[3.75,.78,.44,1.05]],tone(c,.86),{f:3,g:.7,a:.2,b:.24});p.put((X,Y,Z)=>[X*.7,1.62+Y*.3,3.42-Y*.18+Z*.05],GL_,{g:1});p.box(0,2.02,2.5,.6,.05,.3,tone(c,1.25),{g:.6});
  for(const s of[-1,1])p.box(s*1.0,1.5,3.2,.1,.2,.06,DK,{g:.4});p.box(0,.46,0,.7,.14,3.4,DK,{g:.2});
  p.box(0,1.42,-1.02,1.02,.92,2.78,c,{g:.45,a:.08,b:.12,nv:32});for(let i=0;i<7;i++)p.box(0,2.34,-3.45+i*.81,.9,.035,.05,tone(c,1.22),{g:.4,nu:6});
  for(const s of[-1,1]){p.box(s*.94,2.34,-1.02,.06,.06,2.74,tone(c,1.3),{g:.6,a:.1});p.box(s*.5,1.36,-3.81,.44,.78,.03,tone(c,.9),{g:.5,a:.15,b:.15});p.box(s*.08,1.3,-3.87,.03,.6,.03,SV,{g:.9});p.box(s*.78,.5,-3.8,.17,.1,.06,RD,{f:4})}
  p.box(0,.5,-3.78,.95,.07,.06,SV,{g:.8});wheels(p,[-2.9,-2.1,2.75],.44,.88,.15)},
sheep(p){for(const[x,z,r]of[[-1.05,.55,1],[.15,1.05,.9],[1.15,.1,1],[-.1,-.85,1.05]]){const W='#fffaf0',B='#3b3340';
  p.ball(x,.72*r,z,.5*r,.4*r,.38*r,W,{g:.1});for(let i=0;i<9;i++){const a=i*2.4;p.ball(x+Math.cos(a)*.34*r,(.82+.14*(i%3))*r,z+Math.sin(a)*.24*r,.2*r,.18*r,.2*r,i%2?W:'#f1eadc',{g:.1,nu:8,nv:12})}
  p.ball(x+.56*r,.9*r,z,.2*r,.18*r,.16*r,B,{g:.3});for(const s of[-1,1]){p.ball(x+.5*r,1.0*r,z+s*.18*r,.07*r,.05*r,.12*r,B,{g:.2,nu:8,nv:10});p.ball(x+.68*r,.98*r,z+s*.1*r,.035,.045,.035,'#ffffff',{g:1,nu:6,nv:8});for(const k of[-.26,.26])p.rod([x+k*r,0,z+s*.18*r],[x+k*r,.45*r,z+s*.18*r],.055,B)}}},
block(p){const O='#ee6a2c',w='#fff7ea';for(const y of[.62,1.14])for(let i=0;i<7;i++)p.box(-1.26+i*.42,y,0,.215,.19,.07,i%2?w:O,{g:.5,a:.1,b:.12,nu:8,nv:16});
  for(const s of[-1,1]){p.rod([s*1.05,0,-.4],[s*1.05,1.4,0],.06,'#6a6478');p.rod([s*1.05,0,.4],[s*1.05,1.4,0],.06,'#6a6478');p.ball(s*1.05,1.52,0,.17,.17,.12,'#ffc531',{g:1,f:4})}
  for(const x of[-.55,.6]){p.box(x,.05,-.95,.32,.05,.32,O,{g:.3});cone(p,x,.06,-.95,.25,.85,.25,O,{b:1});p.disc(x,.42,-.95,.185,.07,w,{g:.3})}}};
/* ---------- 耳朵、车顶、尾巴 ---------- */
const cone=(p,x,y,z,w,h,d,c,o,lean=0)=>p.put((X,Y,Z)=>{const t=(Z+1)/2,k=Math.pow(1-t,.8);return[x+X*w*k+lean*t,y+t*h,z+Y*d*k]},c,{a:.12,b:.8,nu:16,nv:18,g:.15,...o});
const EARS={狐(p,s,x,y,z){cone(p,s*x,y-.06,z,.27,.62,.13,'#ee7d2c',{},s*.06);cone(p,s*x,y-.02,z+.07,.16,.4,.09,'#fff6ea',{},s*.03);p.put((X,Y,Z)=>{const t=(Z+1)/2,k=(1-t)**.8;return[s*x+s*.045+X*.105*k+s*.02*t,y+.34+t*.24,z+Y*.06*k]},'#4a2a20',{a:.12,b:.8,g:.15})},
  猫(p,s,x,y,z){cone(p,s*x,y-.06,z,.27,.5,.13,'#c4c0d2',{},s*.05);cone(p,s*x,y-.02,z+.07,.16,.34,.09,'#f7a8b8',{},s*.03)},
  兔(p,s,x,y,z){p.put((X,Y,Z)=>[s*x*.7+X*.17+s*(Z+1)*.09,y+.46+Z*.56,z+Y*.1-(Z+1)*.05],'#ffffff',{a:.6,b:1,g:.15});p.put((X,Y,Z)=>[s*x*.7+X*.09+s*(Z+1)*.09,y+.48+Z*.42,z+.07+Y*.06-(Z+1)*.05],'#f7a8b8',{a:.6,b:1,g:.15})},
  熊(p,s,x,y,z){p.face(s*x,y+.16,z,.26,.1,'#8a5a3a',{g:.15});p.face(s*x,y+.16,z+.08,.15,.06,'#e0b48c',{g:.15})}};
const head=(p,y,c,m,ear)=>{p.ball(0,y+.42,0,.46,.4,.4,c,{g:.2});for(const s of[-1,1]){p.ball(s*.17,y+.48,.36,.05,.07,.04,'#221d2b',{g:1});ear(s)}p.ball(0,y+.34,.36,.16,.11,.09,m,{g:.2});p.ball(0,y+.39,.45,.05,.035,.03,'#3a2430',{g:.8})};
const ROOF={
  竹蜻蜓(p,y,add){p.rod([0,y,0],[0,y+.55,0],.035,'#c98f2a');p.ball(0,y+.03,0,.13,.08,.13,'#e0a93a');const b=add((t,o)=>[[0,y+.56,0],t*9]);for(const s of[-1,1])b.put((X,Y,Z)=>[s*(.42+Z*.4),Y*.02+X*.05*s,X*(.13+.03*Z)],'#f7c832',{a:.5,b:.8,g:.6});b.ball(0,.02,0,.08,.07,.08,'#d8503f',{g:.9})},
  小花(p,y){p.put((X,Y,Z)=>{const t=(Z+1)/2,k=.05+.1*t;return[X*k,y-.02+t*.17,Y*k]},'#5fae55',{a:.3,b:1,g:.2});for(const a of[1.1,-1.3,2.9])petal(p,[0,y+.03,0],a,.5,.06,0,fade('#3f8f47','#7cc46a'));blossom(p,[0,y+.15,0],.48,.3,'#ff6f9f','#ffd3e0')},
  草莓(p,y){p.put((X,Y,Z)=>{const k=1-.35*(1-Z)/2*(1-Z)/2-.25*(1-Z)/2;return[X*.4*k,y+.38+Z*.4,Y*.4*k]},'#ee2f3f',{a:.9,b:1,g:.9,nu:18});for(let i=0;i<22;i++){const a=i*2.4,h=.16+.5*(i/22),r=.4*(1-.35*((.78-h)/.8)**2-.25*(.78-h)/.8)*Math.min(1,Math.sqrt(Math.max(.05,1-((h-.38)/.42)**2))+.02);p.ball(Math.sin(a)*r,y+h,Math.cos(a)*r,.022,.035,.022,'#ffe08a',{nu:4,nv:6})}for(let i=0;i<6;i++){const a=i*Math.PI/3;p.put((X,Y,Z)=>{const t=(Z+1)/2,r=.04+t*.3;return[Math.sin(a)*r+Math.cos(a)*X*.09*(1-t*.8),y+.8-t*t*.12+Y*.02,Math.cos(a)*r-Math.sin(a)*X*.09*(1-t*.8)]},'#4faa4a',{a:.4,b:.8,g:.2})}p.rod([0,y+.78,0],[0,y+.96,0],.03,'#4faa4a')},
  蘑菇(p,y,add,c='#e43a3a'){p.put((X,Y,Z)=>[X*(.2-.04*Z),y+.22+Z*.22,Y*(.2-.04*Z)],'#fff1dc',{a:.4,b:1,g:.2});p.put((X,Y,Z)=>[X*.46,y+.42+Math.max(-.02,Z)*.36,Y*.46],c,{a:1,b:1,g:.7,nu:18,nv:24});for(const[a,h]of[[0,.5],[1.3,.62],[2.5,.52],[3.7,.6],[5,.54]]){const r=.46*Math.sqrt(1-((h-.42)/.36)**2);p.ball(Math.sin(a)*r,y+h,Math.cos(a)*r,.075,.07,.075,'#ffffff',{g:.4,nu:8,nv:10})}},
  包子(p,y,add){p.disc(0,y+.07,0,.52,.09,'#c98f4c',{g:.2});p.put((X,Y,Z)=>{const t=(Z+1)/2,a=Math.atan2(Y,X),r=1+.05*Math.cos(a*11+t*2.5)*t;return[X*.42*r*(1-.25*t),y+.36+Z*.24+(t>.8?(t-.8)*.25:0),Y*.42*r*(1-.25*t)]},'#fff4e0',{a:.7,b:1,g:.25,nu:24,nv:66});p.ball(0,y+.64,0,.1,.06,.1,'#f0dcb6',{g:.2});for(let i=0;i<3;i++){const s=add(t=>{const k=(t*.45+i/3)%1;return[[(i-1)*.18+Math.sin(k*6+i)*.06,y+.75+k*.55,0],0,1-k]});s.ball(0,0,0,.08,.1,.08,'#ffffff',{g:0,f:4})}},
  伞(p,y){p.rod([0,y,0],[0,y+.85,0],.03,'#7a5230');for(let i=0;i<8;i++)p.put((X,Y,Z)=>{const t=(Z+1)/2,a=(i+(X+1)/2)*Math.PI/4,r=.82*t,dip=.05*Math.cos(X*Math.PI/2)*t*t;return[Math.sin(a)*r*(1-dip),y+.95-.34*t*t+Y*.012+dip*.5,Math.cos(a)*r*(1-dip)]},i%2?'#fff4ea':'#e5484d',{a:.02,b:.05,nu:8,nv:16,g:.6});p.ball(0,y+.97,0,.05,.07,.05,'#c93a40',{g:.8})},
  仙人掌(p,y){p.put((X,Y,Z)=>[X*(.22+.04*Z),y+.16+Z*.16,Y*(.22+.04*Z)],'#c9683f',{a:.2,b:1,g:.2});const G='#4fae5a';p.put((X,Y,Z)=>{const a=Math.atan2(Y,X),r=1+.07*Math.cos(a*8);return[X*.19*r,y+.7+Z*.42,Y*.19*r]},G,{a:.6,b:1,nv:48,g:.3});for(const[s,h]of[[-1,.62],[1,.78]]){p.tube(t=>[s*(.14+.26*Math.min(1,t*2)),y+h+Math.max(0,t-.4)*.5,0,t>.45],.09,G,{g:.3})}p.ball(0,y+1.13,0,.11,.07,.11,'#ff9ebb')},
  鸭(p,y){const Y_='#ffd43b';p.put((X,Y,Z)=>[X*.38,y+.27+Y*.27+(Z<-.4?(-.4-Z)*.3:0),-.06+Z*.5],Y_,{a:.8,b:.9,g:.9});for(const s of[-1,1])p.ball(s*.37,y+.32,-.1,.08,.15,.26,'#f5bd1f',{g:.9});p.ball(0,y+.72,.2,.28,.28,.28,Y_,{g:.9});p.put((X,Y,Z)=>[X*(.17-.05*Z),y+.66+Y*.05,.52+Z*.13],'#ff8420',{a:.6,b:.8,g:.8});for(const s of[-1,1])p.ball(s*.14,y+.8,.42,.045,.06,.04,'#221d2b',{g:1})},
  气球(p,y,add){const q=add(t=>[[Math.sin(t*1.3)*.09,Math.sin(t*1.7)*.05,0],0]);q.put((X,Y,Z)=>[X*.42*(1-.15*(1-Z)/2),y+1.0+Z*.46,Y*.42*(1-.15*(1-Z)/2)],'#ee3b4a',{a:.95,b:1,g:1,nu:18,nv:24});cone(q,0,y+.46,0,.08,.12,.08,'#c92c3b');p.tube(t=>[Math.sin(t*5)*.05,y+t*.54,0,1],.016,'#ffffff')},
  猫(p,y){head(p,y,'#f3b26a','#fff3e2',s=>{cone(p,s*.28,y+.66,0,.17,.32,.1,'#f3b26a',{},s*.06);cone(p,s*.28,y+.68,.05,.1,.2,.07,'#f7a8b8',{},s*.04);for(const h of[.34,.4])p.rod([s*.16,y+h,.42],[s*.46,y+h+(h-.36)*1.5,.34],.008,'#6b4a3a')})},
  熊(p,y){head(p,y,'#a06a3f','#ecc89c',s=>{p.face(s*.33,y+.76,0,.15,.08,'#a06a3f',{g:.2});p.face(s*.33,y+.76,.06,.085,.05,'#ecc89c',{g:.2})})},
  音箱(p,y,add){p.box(0,y+.42,0,.6,.42,.3,'#2d2a38',{g:.5,a:.2,b:.2});for(const x of[-.29,.29]){p.face(x,y+.34,.3,.23,.04,SV,{g:.9});const q=add(t=>[[x,y+.34,.33+Math.max(0,Math.sin(t*9))*.035],0]);q.face(0,0,0,.18,.04,'#3f3b4e',{g:.5});q.ball(0,0,.04,.07,.07,.04,SV,{g:.9});p.face(x,y+.67,.3,.08,.04,SV,{g:.9})}},
  皇冠(p,y){p.put((X,Y,Z)=>{const a=Math.atan2(X,Y);return[X*.44,y+.1+Z*.1,Y*.44]},'#f5c02e',{a:.2,b:1,nv:28,g:1});for(let i=0;i<7;i++){const a=i*Math.PI*2/7;p.put((X,Y,Z)=>{const t=(Z+1)/2,k=1-t;return[Math.sin(a)*(.41+t*.06)+Math.cos(a)*X*.19*k,y+.16+t*.38,Math.cos(a)*(.41+t*.06)-Math.sin(a)*X*.19*k+Y*.02]},'#f5c02e',{a:.1,b:.6,g:1});p.ball(Math.sin(a)*.48,y+.56,Math.cos(a)*.48,.06,.06,.06,'#fff0b0',{g:1,nu:8,nv:10});p.ball(Math.sin(a)*.44,y+.1,Math.cos(a)*.44,.05,.05,.05,i%2?'#e5323f':'#3f8fe0',{g:1,nu:8,nv:10})}p.ball(0,y+.16,0,.38,.2,.38,'#b32640',{g:.2})}};
const TAIL={狐(q){const f=t=>[0,.05+1.15*t*t,-.95*Math.sin(t*1.9)],r=t=>.05+.27*Math.sin(Math.PI*Math.min(1,Math.max(0,t))**1.25)**.85;q.tube(f,t=>r(t*.985),'#ee7d2c',{g:.12,a:.5});q.tube(t=>f(.7+t*.33),t=>t>.97?.02:r((.7+t*.3)*.985)*1.03+.008,'#fff6ea',{g:.12,a:.4})},
  猫(q){const f=t=>[0,.05+.95*t*t*(1.25-.25*t),-.72*Math.sin(t*2.1)-.06*t];q.tube(f,.095,'#c9c5d6',{g:.12,nu:36});for(const k of[.18,.34,.5,.66,.82])q.tube(t=>f(k+t*.07),.103,'#7b768e',{g:.12,nu:8});q.tube(t=>f(.9+t*.11),.104,'#ffffff',{g:.12,nu:10})}};
/* 一片樱花瓣：根尖、头上有个小缺口、边往上翘。o 根在哪，r 朝哪边，l 多长，tilt 抬多高，roll 侧多少 */
const fade=(a,b)=>{const A=hex(a),B=hex(b);return X=>A.map((x,i)=>mix(x,B[i],Math.min(1,Math.max(0,(X+1)/2))**.7))};
const petal=(q,o,r,l,tilt,roll,col)=>q.put((X,Y,Z)=>{const u=(X+1)/2,x=l*(u-.2*Math.exp(-((Y/.24)**2))*Math.max(0,X)**2),w=l*.44*Y*(.3+.8*u**.8),h=l*(.16*u*u+.3*(Y*Y)*u*.5)+Z*.014,
  y1=h*Math.cos(roll)+w*Math.sin(roll),w1=w*Math.cos(roll)-h*Math.sin(roll),x2=x*Math.cos(tilt)-y1*Math.sin(tilt),y2=x*Math.sin(tilt)+y1*Math.cos(tilt);return[o[0]+x2*Math.sin(r)+w1*Math.cos(r),o[1]+y2,o[2]+x2*Math.cos(r)-w1*Math.sin(r)]},col,{a:.7,b:1,nu:10,nv:44,g:.12,f:4});
const blossom=(q,o,l,lean,ca,cb)=>{const s=Math.sin(lean),k=Math.cos(lean),put=(m,c,g)=>q.put((X,Y,Z)=>{const[x,y,z]=m(X,Y,Z);return[o[0]+x,o[1]+y*k-z*s,o[2]+z*k+y*s]},c,g),dot=(x,y,z,r,h,c)=>put((X,Y,Z)=>[x+X*r,y+Z*h,z+Y*r],c,{a:1,b:1,nu:7,nv:12,g:.4,f:4});
  for(let i=0;i<5;i++)petal({put},[0,0,0],i*Math.PI*.4,l,.1,0,fade(ca,cb));dot(0,l*.05,0,l*.17,l*.12,'#ffd04a');for(let i=0;i<5;i++){const a=(i+.5)*Math.PI*.4;dot(Math.sin(a)*l*.32,l*.12,Math.cos(a)*l*.32,l*.05,l*.05,'#fff0a8')}};
const star=(q,r,c)=>q.put((X,Y,Z)=>{const a=Math.atan2(Y,X),h=Math.hypot(X,Y),k=.62+.38*Math.cos(a*5);return[X*r*(.55+.45*k),Y*r*(.55+.45*k),Z*r*.28*(1-h*.4)]},c,{a:.5,b:1,nu:10,nv:50,g:.7,f:4});
/* 蝴蝶结：贴在车尾，朝后 */
const bow=(p,y,z,c)=>{const dk=tone(c,.62),lt=tone(c,1.18);for(const s of[-1,1]){
  p.put((X,Y,Z)=>{const u=(Z+1)/2,h=.07+.25*Math.sin(Math.min(1,u*1.15)*Math.PI*.55),d=(.05+.13*Math.sin(u*Math.PI*.8))*(1-.3*Math.exp(-((X/.35)**2))*(1-u));return[s*(.05+u*.52),y+X*h+u*.09,z-.08-Y*d]},(X,Y,Z)=>{const k=fade(dk,lt)(Math.min(1,Z*1.1+.35-.25*Math.cos(X*7)*(1-Z)/2));return k},{a:.45,b:.75,nu:22,nv:36,g:.7});
  p.put((X,Y,Z)=>{const u=(1-Z)/2;return[s*(.04+.3*u**1.2)+X*(.06+.08*u),y-.02-u*.52+.11*(1-Math.abs(X))*u**6,z-.1-.13*Math.sin(u*2.2)-Y*.02]},(X,Y,Z)=>fade(dk,c)(-Z),{a:.12,b:.3,nu:20,nv:24,g:.6})}
  p.ball(0,y+.01,z-.13,.115,.13,.1,c,{b:.75,g:.8})};
/* 玩具车的发条：像插在门锁里的钥匙，柄是三个圈圈的花形，会一直拧 */
const windup=(q,c='#e9b83c')=>{const o={g:1},m='#c8ccd6',z=-.56;q.face(0,0,-.02,.17,.05,m,o);q.face(0,0,-.09,.11,.05,m,o);q.rod([0,0,0],[0,0,z],.06,m,o);
  q.put((X,Y,Z)=>[X*.13,Y*.1,z+.02+Z*.17],c,{a:.4,b:.8,g:1});
  for(const[w,r,l]of[[-1.72,.25,.33],[1.72,.25,.33],[0,.29,.38]])q.put((X,Y,Z)=>{const h=Math.hypot(X,Y)||1,a=Z*Math.PI,k=Math.cos(a),R=r+.03*k+(k<0?.07*k**4:0),i=r*.52,d=(R+i)/2+sg(X/h,.6)*(R-i)/2,u=l+k*d*1.08,v=Math.sin(a)*d*.94;return[Math.sin(w)*u+Math.cos(w)*v,sg(Y/h,.6)*.062,z-Math.cos(w)*u+Math.sin(w)*v]},c,{a:1,b:1,nu:52,nv:20,g:.9})};
const KIND=t=>kindOf(t||'');
/* 把一台车的打扮变成几块零件。L = look，c = 颜色；only = 只画一样东西当图标 */
function make(L,c,only){
  const main=part(),parts=[{k:main}],add=fn=>{const k=part();parts.push({k,fn});return k};
  let at={top:[0,0,0],ear:[.42,0,0],tail:[0,.35]};
  if(L.kind){RIG[L.kind](main,c);return{parts,stripe:0,sc:[1,1,1],c:hex(c)}}if(!only)at=CAR[KIND(L.car)](main,c);
  const E=Object.keys(EARS).find(k=>(L.ears||'').includes(k));if(E)for(const s of[-1,1])EARS[E](main,s,...at.ear);
  let t=(L.roof||''),items=[];for(const[re,k]of[[/竹蜻蜓/,'竹蜻蜓'],[/鸭/,'鸭'],[/草莓/,'草莓'],[/蘑菇/,'蘑菇'],[/包子/,'包子'],[/伞/,'伞'],[/仙人掌/,'仙人掌'],[/气球/,'气球'],[/猫/,'猫'],[/熊/,'熊'],[/音箱/,'音箱'],[/皇冠/,'皇冠'],[/花/,'小花']])if(re.test(t))items.push(k);
  items=items.slice(0,2);items.forEach((k,i)=>{const n=items.length,dx=n>1?(i?.36:-.36):0,m=n>1?.78:1,[x,y,z]=at.top,sh=(q)=>{for(let j=0;j<q.v.length;j+=11){q.v[j]=q.v[j]*m+x+dx;q.v[j+1]=y+(q.v[j+1])*m;q.v[j+2]=q.v[j+2]*m+z}};
    const own=part(),kids=[];ROOF[k](own,-.03,fn=>{const q=part();kids.push([q,fn]);return q},k=='蘑菇'&&/蓝/.test(t)?'#4f7fe0':undefined);sh(own);parts.push({k:own});
    for(const[q,fn]of kids)parts.push({k:q,fn:T=>{const[o,r,s=1]=fn(T);return[[o[0]*m+x+dx,o[1]*m+y,o[2]*m+z],r,s*m]}})});
  const tl=L.trail||'',T=/尾巴/.test(tl)&&Object.keys(TAIL).find(k=>tl.includes(k));
  if(T)TAIL[T](add(t=>[[0,at.tail[0],at.tail[1]],only?.9:Math.sin(t*3)*.32]));
  else if(/蝴蝶结/.test(tl)){const[y,z]=at.bow||[at.tail[0]+.1,at.tail[1]+.03];bow(main,y,z,hueOf(tl.replace('蝴蝶结',''),'#ff86ac'))}
  else if(/发条/.test(tl)){const[y,z]=at.bow||[at.tail[0]+.08,at.tail[1]+.06];windup(add(t=>[[0,y,z],0,1,only?1.25:t*2.2]))}
  else if(/彩虹/.test(tl))['#ef5b5b','#f7a13c','#ffe066','#63c98a','#5aa7e8','#9a6fd8'].forEach((h,i)=>add(t=>[[0,Math.sin(t*4-i*.4)*.03,0],0]).put((X,Y,Z)=>{const u=(1-Z)/2;return[(i-2.5)*.2+X*.1,at.tail[0]-.1+Math.sin(u*4)*.12+Y*.05,at.tail[1]-u*1.5]},h,{g:.5,f:4,a:.2,b:.5,nu:20}));
  else if(/花瓣|星/.test(tl))for(let i=0;i<7;i++){const q=add(t=>{const k=only?i/7:(t*.35+i/7)%1;return[[Math.sin(i*2.4)*.55*(.5+k),at.tail[0]-.15+k*.75+Math.sin(i*1.7)*.12,at.tail[1]-.2-k*1.15],t*1.4+i,(1-k*.6)*Math.min(1,k*8+(only?1:0))]});if(/花瓣/.test(tl)){if(i%3==1)blossom(q,[0,0,0],.25,i%2?-1:1,'#ff6f9f','#ffd3e0');else petal(q,[-.1,0,0],i*1.9,.32,.7+.5*Math.sin(i*2.3),.6*Math.cos(i*1.7),fade('#ff86ad',i%2?'#ffd9e5':'#ffbfd2'))}else star(q,.2,i%2?'#ffd447':'#fff0a0')}
  return{parts,stripe:/火焰/.test(L.stripe||'')?2:L.stripe?1:0,sc:hex(hueOf(L.stripe,'#ffffff')),c:hex(c),only,wh:at.wh}}
/* ---------- 画出来 ---------- */
const VS=`#version 300 es
in vec3 p,n,c;in vec2 m;uniform mat4 V;uniform vec4 A,Y;out vec3 P,N,C,O,I;out vec2 M;
vec3 rz(vec3 q,float a){float s=sin(a),k=cos(a);return vec3(q.x*k-q.y*s,q.x*s+q.y*k,q.z);}
vec3 ry(vec3 q,float a){float s=sin(a),k=cos(a);return vec3(q.x*k+q.z*s,q.y,q.z*k-q.x*s);}
void main(){vec3 q=ry(rz(p*A.w,Y.z),Y.x)+A.xyz;O=p;I=n;C=c;M=m;P=ry(q,Y.y);N=ry(ry(rz(n,Y.z),Y.x),Y.y);gl_Position=V*vec4(P,1.);}`;
const FS=`#version 300 es
precision highp float;in vec3 P,N,C,O,I;in vec2 M;uniform vec3 E,S,B;uniform float K,F;uniform vec3 W;out vec4 o;
void main(){vec3 n=normalize(N),v=normalize(E-P),b=pow(C,vec3(2.2));float g=M.x,f=floor(M.y+.5);
 if(f>4.5){vec3 q=C*2.-1.;float d=q.y-abs(q.x),w=fwidth(d)+.001,k=smoothstep(.2+w,.2-w,abs(d)),z=fwidth(q.z)+.001;k=max(k,smoothstep(.07+z,.07-z,abs(q.z-.02))*step(d,0.));k=max(k,smoothstep(-.12+w,-.12-w,q.y));k=max(k,step(0.,d)*smoothstep(.4+z,.4-z,abs(q.z)));if(f>5.5&&(f<6.5||q.z<0.)){if(abs(q.z)>.88){float m=max(abs(q.x),abs(q.y*.96)),e=fwidth(m)+.001;k=smoothstep(.76-e,.76+e,m);k=max(k,smoothstep(-.3+e,-.3-e,q.y));}else k=max(k,smoothstep(.36-z,.36+z,abs(q.z)));}vec3 cb=pow(B,vec3(2.2));if(K>.5&&K<1.5&&d>0.){float t=fwidth(O.x)*1.2;cb=mix(pow(S,vec3(2.2)),cb,smoothstep(.2-t,.2+t,abs(O.x)));}b=mix(pow(vec3(.15,.196,.29),vec3(2.2)),cb,k);g=mix(1.,.7,k);}
 if(f==1.||f==3.){vec3 s=pow(S,vec3(2.2));float w=fwidth(O.x)*1.2;
  if(K>.5&&K<1.5)b=mix(s,b,smoothstep(.2-w,.2+w,abs(O.x)));
  if(K>1.5&&f==1.){float y=(O.y-.3)/.75,q=O.z+.5*y+.42*abs(fract(y*2.2+.1)*2.-1.),r=fwidth(q);b=mix(b,mix(vec3(1.,.28,.02),vec3(1.,.72,.06),smoothstep(.95,2.1,q)),smoothstep(.72-r,.72+r,q));}
  if(f==1.&&abs(N.y)<.8){float d=min(abs(O.z-.5),abs(O.z+.45));b*=mix(.55,1.,smoothstep(.0,.02+fwidth(O.z),d));}
  if(W.z>0.){float d=min(distance(O.zy,vec2(W.x,W.z)),distance(O.zy,vec2(W.y,W.z))),t=fwidth(d)+.002;float k=smoothstep(W.z*1.15+t,W.z*1.15-t,d)*step(.45,abs(O.x))*step(.42,abs(normalize(I).x));b=mix(b,vec3(.012,.01,.018),k);g*=1.-k;}}
 if(f==2.){vec2 q=abs(vec2(O.x,O.z))-vec2(.62,1.35);float d=length(max(q,0.));b*=mix(.22,1.,smoothstep(0.,.62,d));}
 vec3 L=normalize(vec3(-.5,.95,.65)),H=normalize(L+v),R=reflect(-v,n);float d=max(dot(n,L),0.),fr=pow(1.-max(dot(n,v),0.),4.);
 vec3 a=mix(vec3(.34,.26,.42),vec3(.86,.9,1.),n.y*.5+.5);vec3 c=b*(a*.62+vec3(1.,.95,.86)*d*.95);
 if(f!=2.&&f!=4.&&F<.5)c*=mix(.5,1.,smoothstep(.0,.8,P.y));
 float box=smoothstep(.62,.68,R.y)*smoothstep(-.75,-.6,R.x)*(1.-smoothstep(.35,.5,R.x));
 vec3 sky=mix(vec3(.30,.18,.34),vec3(1.,.82,.72),smoothstep(-.15,.75,R.y));
 c+=sky*(fr*.55+.05)*g+vec3(1.)*box*.17*g*g+vec3(1.)*pow(max(dot(n,H),0.),mix(12.,90.,g))*g*.55;
 if(f==4.)c=b*.75+c*.35;o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const mul=(a,b)=>{const r=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return r};
function view(o,asp){const{pitch=.32,dist=7,at=[0,.85,0],fov=.5,sz=1}=o,E=[at[0],at[1]+Math.sin(pitch)*dist,at[2]+Math.cos(pitch)*dist],z=[0,Math.sin(pitch),Math.cos(pitch)],y=[0,Math.cos(pitch),-Math.sin(pitch)],x=[1,0,0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],f=1/Math.tan(fov/2),n=1,r=60;
  return{E,V:mul([f/asp,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2]*sz,y[2]*sz,z[2]*sz,0,-dot(x,E),-dot(y,E),-dot(z,E),1])}}
const plate=()=>{const k=part();k.disc(0,-.13,0,2.3,.12,'#4b4560',{g:.5,f:2,a:.12,nv:64,nu:14});k.disc(0,-.2,0,2.42,.1,'#ffd166',{g:.6,a:.3,nv:64});return k};
function Stage(cv){
  const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw 0;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));['p','n','c','m'].forEach((x,i)=>gl.bindAttribLocation(pr,i,x));gl.linkProgram(pr);gl.useProgram(pr);const U=x=>gl.getUniformLocation(pr,x),u={V:U('V'),A:U('A'),Y:U('Y'),E:U('E'),S:U('S'),W:U('W'),B:U('B'),K:U('K'),F:U('F')};gl.enable(gl.DEPTH_TEST);
  const up=k=>{const a=gl.createVertexArray(),b=gl.createBuffer(),i=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(k.v),gl.STATIC_DRAW);[[3,0],[3,12],[3,24],[2,36]].forEach(([n,o],j)=>{gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,n,gl.FLOAT,false,44,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(k.ix),gl.STATIC_DRAW);return{a,b,i,n:k.ix.length}};
  let M=null,Q=[],disc=null;const T={lost:false,
    load:m=>({M:m,Q:m.parts.map(x=>({...up(x.k),fn:x.fn}))}),use(h){M=h.M;Q=h.Q},drop(h){for(const q of h.Q){gl.deleteVertexArray(q.a);gl.deleteBuffer(q.b);gl.deleteBuffer(q.i)}},
    set(m){T.drop({Q});T.use(T.load(m))},
    draw(o={}){const{w=cv.width,h=cv.height,yaw=-.6,t=0}=o;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(16640);const c=view(o,w/h);gl.uniformMatrix4fv(u.V,false,c.V);gl.uniform3fv(u.E,c.E);gl.uniform3fv(u.S,M.sc);gl.uniform3fv(u.B,M.c);gl.uniform3fv(u.W,M.wh||[0,0,0]);gl.uniform1f(u.K,M.stripe);gl.uniform1f(u.F,M.only?1:0);
      const one=(q,A,r,w=0)=>{gl.uniform4fv(u.A,A);gl.uniform4f(u.Y,r,yaw,w,0);gl.bindVertexArray(q.a);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0)};
      if(o.plate){disc??=up(plate());one(disc,[0,0,0,1],0)}for(const q of Q){const[p,r,s=1,w=0]=q.fn?q.fn(t):[[0,0,0],0];one(q,[...p,s],r,w)}}};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();T.lost=true});return T}
/* 小图：停车场和车库格子里的，一台画布轮流画，画过的记住 */
let sm=null,ok=null;const memo=new Map();
const can=()=>{if(ok===null)try{const c=document.createElement('canvas');c.width=c.height=192;sm={c,s:Stage(c)};ok=true}catch(e){ok=false}return ok&&!sm.s.lost};
function pic(L,c,o={}){const key=JSON.stringify([L.car,L.ears,L.roof,L.stripe,L.trail,c,o]);if(!memo.has(key)){if(memo.size>200)memo.clear();sm.s.set(make(L,c,o.only));sm.s.draw({t:.6,...o});memo.set(key,sm.c.toDataURL())}return memo.get(key)}
/* 路上跑的车：从车后上方看，前后压短一点才停得进一格。每台车有自己的小画布，零件共用 */
let rd=null;const held=new Map();
function road(L,c,o={}){const{h=128,yaw=Math.PI,at=[0,.62,0]}=o,W=96,X=2,key=JSON.stringify([L.kind,L.car,L.ears,L.roof,L.stripe,L.trail,c]),e=document.createElement('canvas');e.width=W*X;e.height=h*X;e.className='m3';e.style.cssText=`width:${W}px;height:${h}px;margin-top:${-h/2}px`;
  if(!rd){const k=document.createElement('canvas');k.width=W*X;k.height=440;rd={c:k,s:Stage(k)}}
  const g=e.getContext('2d'),fov=.2,S=rd.s;e.live=/尾巴|发条|尾气|彩虹|花瓣|星/.test(L.trail||'')||/竹蜻蜓|包子|气球|音箱/.test(L.roof||'');
  e.paint=(t=.6,turn=0)=>{if(S.lost)return;let m=held.get(key);if(m)held.delete(key);else m=S.load(make(L,c));held.set(key,m);if(held.size>48){const[k,v]=held.entries().next().value;S.drop(v);held.delete(k)}
    S.use(m);S.draw({w:W*X,h:h*X,yaw:yaw+turn,t,pitch:1,fov,sz:.76,dist:h/22.5/2/Math.tan(fov/2),at});g.clearRect(0,0,e.width,e.height);g.drawImage(rd.c,0,440-h*X,W*X,h*X,0,0,W*X,h*X)};
  e.face=y=>{o.yaw=y;const n=road(L,c,o);e.replaceWith(n);return n};e.paint();return e}
return{make,Stage,can,pic,road}})();
