/* ---------- 立体的车：全部用捏圆的方块拼出来，不用任何外部模型 ---------- */
const C3=(()=>{
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mix=(a,b,t)=>a+(b-a)*t;
const tone=(h,k)=>'#'+hex(h).map(x=>Math.round(Math.max(0,Math.min(1,k>1?x+(1-x)*(k-1):x*k))*255).toString(16).padStart(2,'0')).join('');
const sg=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* 一块：map 把 [-1,1] 的圆角方块捏成想要的样子。a 是前后圆不圆，b 是截面圆不圆，1 = 正圆，越小越方 */
function part(){
  const v=[],ix=[];
  const put=(map,col,o={})=>{
    const{g=.5,f=0,a=.4,b=.4,nu=12,nv=20}=o,C0=typeof col=='string'&&hex(col),base=v.length/11,Q=(t,p)=>{const s=Math.pow(Math.max(0,Math.sin(t)),a);return[s*sg(Math.cos(p),b),s*sg(Math.sin(p),b),sg(Math.cos(t),a)]},P=(t,p)=>map(...Q(t,p));
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
      const t=Math.PI*i/nu,p=2*Math.PI*j/nv,q=P(t,p),C=C0||col(...Q(t,p));let n;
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
    tube:(f,r,c,o)=>put((X,Y,Z)=>{const t=(Z+1)/2,p=f(t),k=typeof r=='function'?r(t):r,q=f(t+.01),w=f(t-.01),u=(d=>d.map(x=>x/(Math.hypot(...d)||1)))([0,1,2].map(i=>q[i]-w[i])),e=Math.abs(u[0])>.8?[0,1,0]:[1,0,0],d=e[0]*u[0]+e[1]*u[1],a=(v=>v.map(x=>x/Math.hypot(...v)))(e.map((x,i)=>x-d*u[i])),b=cross(u,a);return[0,1,2].map(i=>p[i]+a[i]*X*k+b[i]*Y*k)},c,{a:.25,b:1,nu:26,nv:12,...o}),
    ring:(m,r,k,c,o)=>put((X,Y,Z)=>{const h=Math.hypot(X,Y)||1,a=Z*Math.PI,d=r+X/h*k;return m(Math.cos(a)*d,Math.sin(a)*d,Y/h*k)},c,{a:1,b:1,nu:44,nv:14,...o}),   // 圈圈
    /* 车身：几个截面 [前后位置, 半宽, 底, 顶] 连成一条顺的壳 */
    loft:(st,c,o)=>{const at=z=>{let i=0;while(i<st.length-2&&z>st[i+1][0])i++;const a=st[i],b=st[i+1],p=st[i-1]||a,n=st[i+2]||b,t=(z-a[0])/(b[0]-a[0]);return[1,2,3].map(k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-n[k])*t*t+(3*a[k]-p[k]-3*b[k]+n[k])*t*t*t))};
      return put((X,Y,Z)=>{const z=mix(st[0][0],st[st.length-1][0],(Z+1)/2),[w,y0,y1]=at(z);return[X*w,(y0+y1)/2+Y*(y1-y0)/2,z]},c,{a:.3,b:.36,nu:30,nv:32,...o})}};
  return K}
/* ---------- 八台车 ---------- */
const GL_='#26324a',DK='#24212e',SV='#d5dae2',LT='#fff3c4',RD='#e5323f';
function wheels(p,zs,R,x,w,o={}){for(const z of zs)for(const s of[-1,1]){p.side(s*x,R,z,R,w,'#24222c',{g:.18});p.side(s*(x+w*.62),R,z,R*.6,w*.55,o.hub||SV,{g:.9});p.side(s*(x+w*1.02),R,z,R*.2,w*.28,o.cap||'#8f97a5',{g:.9,nu:6,nv:12})}}
const lamps=(p,x,y,z,r)=>{for(const s of[-1,1]){p.face(s*x,y,z,r*1.18,.07,SV,{g:.9});p.ball(s*x,y,z+.05,r,r,.08,LT,{g:1,f:4})}},tails=(p,x,y,z,w,h)=>{for(const s of[-1,1])p.box(s*x,y,z,w,h,.05,RD,{g:.8,f:4})};
const UV=(X,Y,Z)=>[(X+1)/2,(Y+1)/2,(Z+1)/2];
const posts=(p,x0,x1,L,c,r=.055,k=.85)=>L.forEach(([z0,y0,z1,y1],i)=>{const e=i==1?1:k,d=i==1?0:(i?-1:1)*(1-k)*.55;for(const s of[-1,1])p.rod([s*x0*e,y0,z0+d],[s*x1*(e+1)/2,y1,z1+d*.5],r,c,{g:.6})});
/* 每台车回传：车顶放东西的地方 top、耳朵 ear [半宽,高,前后]、尾巴 tail [高,前后] */
const CAR={
sedan(p,c){
  p.loft([[-1.8,.8,.36,.98],[-1.1,.93,.3,1.04],[0,.95,.3,1.02],[1,.93,.3,.97],[1.78,.78,.36,.8]],c,{f:1,g:.8});
  p.loft([[-1.2,.7,.9,1.08],[-.72,.78,.9,1.66],[.3,.78,.9,1.7],[.98,.7,.86,1.02]],UV,{f:5,nv:48,g:1});
  p.loft([[-.86,.72,1.6,1.72],[-.2,.76,1.6,1.8],[.42,.7,1.6,1.74]],c,{f:3,g:.8,nu:14});
  
  p.box(0,.44,1.76,.74,.1,.1,SV,{g:.9});p.box(0,.46,-1.78,.74,.1,.09,SV,{g:.9});lamps(p,.52,.68,1.7,.15);tails(p,.56,.76,-1.79,.15,.09);p.box(0,.66,1.76,.24,.06,.04,DK);
  wheels(p,[-1.08,1.08],.41,.86,.14);return{top:[0,1.79,-.2],ear:[.46,1.72,.24],tail:[.7,-1.82]}},
beetle(p,c){
  p.loft([[-1.62,.5,.42,.9],[-1.1,.78,.32,1.14],[0,.82,.3,1.12],[1,.72,.32,1.06],[1.58,.44,.42,.8]],c,{f:1,g:.85,a:.6,b:.62});
  p.loft([[-1.16,.5,.94,1.1],[-.7,.7,.92,1.62],[.1,.74,.92,1.78],[.78,.6,.92,1.12]],UV,{f:5,nv:48,g:1,a:.6,b:.66});
  p.loft([[-.92,.5,1.5,1.62],[-.3,.62,1.56,1.84],[.36,.52,1.56,1.76]],c,{f:3,g:.85,nu:14,a:.6,b:.7});
  
  for(const z of[-.98,.98])for(const s of[-1,1])p.ball(s*.74,.58,z,.24,.4,.58,c,{g:.85,nv:20});
  lamps(p,.6,.74,1.48,.17);tails(p,.62,.7,-1.5,.1,.1);p.tube(t=>[mix(-.66,.66,t),.4,1.62-.1*(2*t-1)**2],.05,SV,{g:.9});p.tube(t=>[mix(-.66,.66,t),.42,-1.62+.1*(2*t-1)**2],.05,SV,{g:.9});
  wheels(p,[-.98,.98],.42,.86,.13,{hub:'#f3f1ea'});return{top:[0,1.82,-.2],ear:[.38,1.74,.2],tail:[.72,-1.6]}},
van(p,c){
  p.loft([[-1.72,.84,.34,1.98],[-1,.9,.32,2.04],[.6,.9,.32,2.02],[1.24,.88,.32,1.9],[1.7,.82,.36,1.2]],c,{f:3,g:.7,a:.22,b:.26});
  for(const s of[-1,1])for(const[z,w]of[[-1.02,.42],[-.02,.42],[.88,.32]])p.box(s*.885,1.52,z,.03,.26,w,GL_,{g:1,nv:16});
  p.put((X,Y,Z)=>[X*.74,1.56+Y*.3,1.57-Y*.2+Z*.05-.02],GL_,{g:1});p.box(0,1.56,-1.74,.6,.26,.04,GL_,{g:1});
  p.box(0,1.0,1.72,.5,.05,.05,SV,{g:.9});lamps(p,.56,.82,1.7,.17);tails(p,.7,.9,-1.73,.09,.2);p.box(0,.44,1.72,.8,.1,.09,SV,{g:.8});p.box(0,.44,-1.72,.8,.1,.08,SV,{g:.8});
  wheels(p,[-1.05,1.08],.4,.84,.13);return{top:[0,2.05,-.2],ear:[.56,2.0,1.0],tail:[.72,-1.76]}},
jeep(p,c){
  p.loft([[-1.5,.8,.5,1.16],[0,.82,.48,1.16],[.5,.8,.48,1.16],[1.55,.72,.5,1.1]],c,{f:1,g:.6,a:.18,b:.2});
  p.box(0,1.46,-.55,.72,.34,.9,GL_,{g:1,a:.2,b:.2});p.box(0,1.86,-.55,.8,.08,.98,c,{f:3,g:.6,a:.25,b:.25});
  posts(p,.75,.75,[[-1.44,1.14,-1.44,1.84],[-.5,1.14,-.5,1.84],[.36,1.14,.34,1.84]],c,.07,.97);
  for(const z of[-1.02,1.06])for(const s of[-1,1])p.box(s*.92,.94,z,.2,.06,.52,DK,{g:.3});
  for(const x of[-.27,-.13,0,.13,.27])p.box(x,.84,1.56,.035,.17,.03,DK);lamps(p,.52,.86,1.53,.15);tails(p,.7,.86,-1.52,.07,.13);
  p.box(0,.52,1.66,.84,.1,.09,DK,{g:.4});p.face(0,1.02,-1.64,.4,.13,'#24222c',{g:.2,nv:26});p.face(0,1.02,-1.76,.2,.06,SV,{g:.9});p.box(0,2.02,-.1,.62,.05,.06,DK);for(const x of[-.42,-.14,.14,.42])p.ball(x,2.05,-.02,.11,.1,.08,LT,{g:1,f:4});
  wheels(p,[-1.02,1.06],.52,.88,.18);return{top:[0,1.95,-.75],ear:[.56,1.92,.2],tail:[.66,-1.7],bow:[1.04,-1.8]}},
pickup(p,c){
  p.loft([[-1.95,.86,.42,.98],[-.6,.9,.4,1.0],[.2,.9,.4,1.06],[1,.88,.4,1.06],[1.8,.78,.44,.94]],c,{f:1,g:.7,a:.22,b:.26});
  p.box(0,.99,-1.18,.7,.05,.66,'#3a3540',{g:.2,a:.2,b:.2});for(const s of[-1,1])p.box(s*.82,1.1,-1.18,.07,.12,.78,c,{g:.7,a:.2,b:.3});p.box(0,1.1,-1.9,.86,.12,.07,c,{g:.7,a:.2,b:.3});
  p.loft([[-.5,.76,.96,1.56],[-.2,.8,.96,1.74],[.5,.78,.96,1.72],[1.05,.72,.92,1.06]],UV,{f:7,nv:48,g:1,a:.2});p.loft([[-.46,.76,1.66,1.78],[0,.79,1.66,1.84],[.6,.72,1.64,1.78]],c,{f:3,g:.7,nu:14});
  
  p.box(0,.5,1.8,.84,.12,.1,SV,{g:.9});lamps(p,.56,.78,1.73,.15);p.box(0,.78,1.78,.3,.1,.05,DK);tails(p,.72,.76,-1.94,.07,.13);
  wheels(p,[-1.2,1.12],.46,.88,.16);return{top:[0,1.84,.06],ear:[.48,1.78,.42],tail:[.72,-1.98],bow:[.86,-1.93]}},
classic(p,c){
  p.loft([[-1.5,.62,.44,1.06],[-.9,.74,.42,1.16],[.2,.72,.42,1.14],[.9,.5,.46,1.12],[1.62,.4,.5,1.06]],c,{f:1,g:.8,a:.25,b:.34});
  p.loft([[-1.16,.62,1.04,1.72],[-.7,.68,1.04,1.86],[.24,.66,1.04,1.84],[.46,.62,1.04,1.5]],UV,{f:6,nv:48,g:1,a:.2});p.loft([[-1.24,.64,1.78,1.88],[-.5,.72,1.8,1.96],[.44,.66,1.78,1.88]],c,{f:3,g:.8,nu:14});
  
  for(const s of[-1,1]){p.tube(t=>[s*.8,.86*Math.sin(Math.PI*(.12+.8*t))**.6+.06,mix(1.78,.34,t)],t=>.17,tone(c,.62),{g:.8});p.tube(t=>[s*.8,.82*Math.sin(Math.PI*(.12+.76*t))**.6+.06,mix(-.4,-1.72,t)],t=>.17,tone(c,.62),{g:.8});p.box(s*.8,.42,-.02,.15,.05,.5,tone(c,.62),{g:.6});
    p.face(s*.5,1.02,1.62,.2,.14,'#d9b45a',{g:1});p.ball(s*.5,1.02,1.73,.16,.16,.08,LT,{g:1,f:4})}
  p.box(0,.82,1.66,.3,.3,.05,'#d9b45a',{g:1,a:.2,b:.3});for(const x of[-.16,-.05,.05,.16])p.box(x,.82,1.71,.022,.24,.03,DK);p.ball(0,1.18,1.62,.07,.1,.07,'#d9b45a',{g:1});
  p.box(0,.42,1.86,.72,.05,.05,'#d9b45a',{g:1});tails(p,.5,.72,-1.52,.08,.08);wheels(p,[-1.06,1.08],.46,.78,.1,{hub:'#f3ead2',cap:'#d9b45a'});return{top:[0,1.95,-.4],ear:[.44,1.88,.18],tail:[.7,-1.54]}},
cabrio(p,c){
  p.loft([[-1.86,.74,.36,.98],[-1.2,.92,.3,1.08],[-.2,.93,.3,1.0],[.9,.9,.3,.98],[1.86,.68,.36,.78]],c,{f:1,g:.9,a:.34,b:.42});
  p.box(0,.98,-.28,.72,.1,.86,'#3a2430',{g:.3,a:.3,b:.36});for(const x of[-.35,.35]){p.box(x,1.06,-.18,.27,.09,.26,'#f0dcc0',{g:.3});p.box(x,1.26,-.5,.27,.28,.09,'#f0dcc0',{g:.3,b:.6})}p.box(0,1.14,-.92,.6,.16,.1,'#f0dcc0',{g:.3});
  p.put((X,Y,Z)=>[X*(.74-.08*Y),1.22+Y*.24,.62-Y*.16+Z*.025],'#9fc3dd',{g:1,a:.3,b:.3});p.tube(t=>[mix(-.8,.8,t),1.47-.05*(2*t-1)**2,.45],.035,SV,{g:.9});
  p.ring((x,y,z)=>[-.35+x,1.24+y*.9+z*.4,.24-y*.42+z],.17,.028,DK,{nv:8});
  lamps(p,.5,.68,1.74,.15);tails(p,.52,.74,-1.84,.16,.06);p.box(0,.44,1.82,.66,.08,.1,SV,{g:1});p.box(0,.44,-1.84,.66,.08,.08,SV,{g:1});wheels(p,[-1.1,1.14],.4,.85,.14,{hub:'#f3ead2'});return{top:[0,1.1,-1.36],ear:[.5,1.44,.42],tail:[.72,-1.88]}},
sport(p,c){
  p.loft([[-1.95,.88,.34,.98],[-1.2,.98,.24,1.04],[0,.94,.22,.92],[1.1,.98,.22,.84],[2,.78,.26,.5]],c,{f:1,g:1,a:.34,b:.42});
  p.loft([[-1.34,.6,.84,1.0],[-.62,.7,.84,1.4],[.12,.68,.84,1.38],[1.04,.6,.76,.84]],UV,{f:5,nv:48,g:1,a:.5,b:.5});p.loft([[-.74,.56,1.33,1.42],[-.3,.62,1.34,1.48],[.18,.54,1.32,1.4]],c,{f:3,g:1,nu:12});
  for(const s of[-1,1]){p.put((X,Y,Z)=>[s*(.56+X*.24),.7+Y*.055+Z*-.03,1.72+Z*.16+X*-.1],LT,{g:1,f:4});p.box(s*.6,1.16,-1.72,.05,.16,.1,DK);p.box(s*.99,.52,-.42,.03,.1,.24,DK)}
  p.box(0,1.33,-1.76,.94,.045,.2,c,{g:1});p.box(0,.34,1.98,.56,.09,.06,DK);p.box(0,.76,-1.96,.7,.05,.05,RD,{g:1,f:4});for(const x of[-.3,.3])p.face(x,.4,-1.98,.09,.07,SV,{g:1});
  wheels(p,[-1.2,1.22],.42,.88,.17,{hub:'#5a5f6d',cap:RD});return{top:[0,1.47,-.28],ear:[.4,1.4,.1],tail:[.62,-2.0]}}};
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
  if(!only)at=CAR[KIND(L.car)](main,c);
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
  return{parts,stripe:/火焰/.test(L.stripe||'')?2:L.stripe?1:0,sc:hex(hueOf(L.stripe,'#ffffff')),c:hex(c),only}}
/* ---------- 画出来 ---------- */
const VS=`#version 300 es
in vec3 p,n,c;in vec2 m;uniform mat4 V;uniform vec4 A,Y;out vec3 P,N,C,O;out vec2 M;
vec3 rz(vec3 q,float a){float s=sin(a),k=cos(a);return vec3(q.x*k-q.y*s,q.x*s+q.y*k,q.z);}
vec3 ry(vec3 q,float a){float s=sin(a),k=cos(a);return vec3(q.x*k+q.z*s,q.y,q.z*k-q.x*s);}
void main(){vec3 q=ry(rz(p*A.w,Y.z),Y.x)+A.xyz;O=p;C=c;M=m;P=ry(q,Y.y);N=ry(ry(rz(n,Y.z),Y.x),Y.y);gl_Position=V*vec4(P,1.);}`;
const FS=`#version 300 es
precision highp float;in vec3 P,N,C,O;in vec2 M;uniform vec3 E,S,B;uniform float K,F;out vec4 o;
void main(){vec3 n=normalize(N),v=normalize(E-P),b=pow(C,vec3(2.2));float g=M.x,f=floor(M.y+.5);
 if(f>4.5){vec3 q=C*2.-1.;float d=q.y-abs(q.x),w=fwidth(d)+.001,k=smoothstep(.2+w,.2-w,abs(d)),z=fwidth(q.z)+.001;k=max(k,smoothstep(.07+z,.07-z,abs(q.z-.02))*step(d,0.));k=max(k,smoothstep(-.12+w,-.12-w,q.y));if(f>5.5&&(f<6.5||q.z<0.)&&abs(q.z)>.93){float m=max(abs(q.x),abs(q.y)),e=fwidth(m)+.001;k=smoothstep(.8-e,.8+e,m);}b=mix(pow(vec3(.15,.196,.29),vec3(2.2)),pow(B,vec3(2.2)),k);g=mix(1.,.7,k);}
 if(f==1.||f==3.){vec3 s=pow(S,vec3(2.2));float w=fwidth(O.x)*1.2;
  if(K>.5&&K<1.5)b=mix(s,b,smoothstep(.2-w,.2+w,abs(O.x)));
  if(K>1.5&&f==1.){float y=(O.y-.3)/.75,q=O.z+.5*y+.42*abs(fract(y*2.2+.1)*2.-1.),r=fwidth(q);b=mix(b,mix(vec3(1.,.28,.02),vec3(1.,.72,.06),smoothstep(.95,2.1,q)),smoothstep(.72-r,.72+r,q));}
  if(f==1.&&abs(N.y)<.8){float d=min(abs(O.z-.5),abs(O.z+.45));b*=mix(.55,1.,smoothstep(.0,.02+fwidth(O.z),d));}}
 if(f==2.){vec2 q=abs(vec2(O.x,O.z))-vec2(.62,1.35);float d=length(max(q,0.));b*=mix(.22,1.,smoothstep(0.,.62,d));}
 vec3 L=normalize(vec3(-.5,.95,.65)),H=normalize(L+v),R=reflect(-v,n);float d=max(dot(n,L),0.),fr=pow(1.-max(dot(n,v),0.),4.);
 vec3 a=mix(vec3(.34,.26,.42),vec3(.86,.9,1.),n.y*.5+.5);vec3 c=b*(a*.62+vec3(1.,.95,.86)*d*.95);
 if(f!=2.&&f!=4.&&F<.5)c*=mix(.5,1.,smoothstep(.0,.8,P.y));
 float box=smoothstep(.62,.68,R.y)*smoothstep(-.75,-.6,R.x)*(1.-smoothstep(.35,.5,R.x));
 vec3 sky=mix(vec3(.30,.18,.34),vec3(1.,.82,.72),smoothstep(-.15,.75,R.y));
 c+=sky*(fr*.55+.05)*g+vec3(1.)*box*.17*g*g+vec3(1.)*pow(max(dot(n,H),0.),mix(12.,90.,g))*g*.55;
 if(f==4.)c=b*.75+c*.35;o=vec4(pow(c,vec3(1./2.2)),1.);}`;
const mul=(a,b)=>{const r=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return r};
function view(o,asp){const{pitch=.32,dist=7,at=[0,.85,0],fov=.5}=o,E=[at[0],at[1]+Math.sin(pitch)*dist,at[2]+Math.cos(pitch)*dist],z=[0,Math.sin(pitch),Math.cos(pitch)],y=[0,Math.cos(pitch),-Math.sin(pitch)],x=[1,0,0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],f=1/Math.tan(fov/2),n=1,r=40;
  return{E,V:mul([f/asp,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,E),-dot(y,E),-dot(z,E),1])}}
const plate=()=>{const k=part();k.disc(0,-.13,0,2.3,.12,'#4b4560',{g:.5,f:2,a:.12,nv:64,nu:14});k.disc(0,-.2,0,2.42,.1,'#ffd166',{g:.6,a:.3,nv:64});return k};
function Stage(cv){
  const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw 0;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));['p','n','c','m'].forEach((x,i)=>gl.bindAttribLocation(pr,i,x));gl.linkProgram(pr);gl.useProgram(pr);const U=x=>gl.getUniformLocation(pr,x),u={V:U('V'),A:U('A'),Y:U('Y'),E:U('E'),S:U('S'),B:U('B'),K:U('K'),F:U('F')};gl.enable(gl.DEPTH_TEST);
  const up=k=>{const a=gl.createVertexArray(),b=gl.createBuffer(),i=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(k.v),gl.STATIC_DRAW);[[3,0],[3,12],[3,24],[2,36]].forEach(([n,o],j)=>{gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,n,gl.FLOAT,false,44,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(k.ix),gl.STATIC_DRAW);return{a,b,i,n:k.ix.length}};
  let M=null,Q=[],disc=null;const T={lost:false,
    set(m){for(const q of Q){gl.deleteVertexArray(q.a);gl.deleteBuffer(q.b);gl.deleteBuffer(q.i)}M=m;Q=m.parts.map(x=>({...up(x.k),fn:x.fn}))},
    draw(o={}){const{w=cv.width,h=cv.height,yaw=-.6,t=0}=o;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(16640);const c=view(o,w/h);gl.uniformMatrix4fv(u.V,false,c.V);gl.uniform3fv(u.E,c.E);gl.uniform3fv(u.S,M.sc);gl.uniform3fv(u.B,M.c);gl.uniform1f(u.K,M.stripe);gl.uniform1f(u.F,M.only?1:0);
      const one=(q,A,r,w=0)=>{gl.uniform4fv(u.A,A);gl.uniform4f(u.Y,r,yaw,w,0);gl.bindVertexArray(q.a);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0)};
      if(o.plate){disc??=up(plate());one(disc,[0,0,0,1],0)}for(const q of Q){const[p,r,s=1,w=0]=q.fn?q.fn(t):[[0,0,0],0];one(q,[...p,s],r,w)}}};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();T.lost=true});return T}
/* 小图：停车场和车库格子里的，一台画布轮流画，画过的记住 */
let sm=null,ok=null;const memo=new Map();
const can=()=>{if(ok===null)try{const c=document.createElement('canvas');c.width=c.height=192;sm={c,s:Stage(c)};ok=true}catch(e){ok=false}return ok&&!sm.s.lost};
function pic(L,c,o={}){const key=JSON.stringify([L.car,L.ears,L.roof,L.stripe,L.trail,c,o]);if(!memo.has(key)){if(memo.size>200)memo.clear();sm.s.set(make(L,c,o.only));sm.s.draw({t:.6,...o});memo.set(key,sm.c.toDataURL())}return memo.get(key)}
return{make,Stage,can,pic}})();
