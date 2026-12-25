{
/* =========================================================
   Terciopelo y lazo: entrada animada de la invitación.
   El lazo se suelta, las cintas salen volando y la tela se abre.
   Para otra pareja solo se cambia este bloque.
   ========================================================= */
const CONFIG={
  iniciales:'R&J', nombres:'RAFAEL & JUANA',
  piezas:'lazo/'                // carpeta con las piezas del diseño
};
const $=i=>document.getElementById(i),esc=$('introVideo'),cv=$('lazoLienzo'),avisa=n=>esc.dispatchEvent(new CustomEvent(n));
const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
const PX=1/836,KY=1-787*PX,ANI=.5628; // medidas de la imagen original (941 x 1672)
const RUI=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
/* tela: malla de cada mitad; al abrirse se frunce en pliegues de verdad */
const VT=`#version 300 es
precision highp float;layout(location=0) in vec2 a;uniform float uAsp,uS,uT,uN;out vec2 vM;out vec3 vN,vP;out float vPl,vAp;
float orilla(float y){float d=sqrt((y-${KY.toFixed(4)})*(y-${KY.toFixed(4)})+.03)-.17;float n=uN-d*.30-.05*(1.+sin(y*3.+uS));if(n<=0.||uN<=0.)return 0.;float k=clamp(n/2.35,0.,1.);k=k*k*(3.-2.*k)*.55+k*k*.45;
  return k*(uAsp+.52)+.020*sin(y*4.+n*3.2+uS)*sin(3.1416*k)*2.+.010*sin(n*9.-d*7.)*exp(-n*1.6)*min(n*6.,1.);}
vec3 tela(vec2 m,out float pl,out float ap){float y=m.y*1.06,o=orilla(y);float L=uAsp+.06;float r=max(1.-o/(L*1.28),.20);ap=clamp(1.-r,0.,1.);
  float ab=sqrt(max(1.-r*r,0.));float ph=m.x*31.+1.3*sin(m.x*6.+y*1.3+uS)+.7*sin(y*2.4-uT*.5+m.x*4.)+.5*sin(y*5.+uN*2.2);float f=sin(ph+.45*sin(ph));
  float z=f*.070*ab*(.75+.25*sin(m.x*17.+y*3.));z+=.012*sin(y*3.+m.x*5.-uT*.7);pl=f;
  float x=o+m.x*L*r-.014*ab*sin(2.*ph)*smoothstep(0.,.06,m.x);return vec3(uS*x,y+.005*ab*f,z);}
void main(){float p,q;vec2 m=vec2(a.x,a.y);vec3 P=tela(m,p,q);vPl=p;vAp=q;const float e=.004;float b,c;vec3 dx=tela(m+vec2(e,0),b,c)-P,dy=tela(m+vec2(0,e),b,c)-P;vN=normalize(cross(dx,dy))*uS;vP=P;vM=vec2(uS*a.x*(uAsp+.06),a.y*1.06);
  float w=(4.-P.z)/4.;gl_Position=vec4(P.x/uAsp,P.y,-P.z*w*.5,w);}`;
const FT=`#version 300 es
precision highp float;in vec2 vM;in vec3 vN,vP;in float vPl,vAp;out vec4 O;uniform sampler2D uTela,uTxt;uniform float uAsp,uT,uN,uIn,uS;uniform vec2 uLuz;uniform vec4 uTR;
`+RUI+`
void main(){vec2 u=vec2(.5+(vM.x*.5+.0009)/max(uAsp,${ANI}),.5-vM.y*.5);vec3 c=texture(uTela,u).rgb;vec3 lis=textureLod(uTela,u,5.5).rgb;
  float ap=smoothstep(0.,.55,vAp);vec3 gr=c-textureLod(uTela,u,1.6).rgb;vec3 N=normalize(vN);if(N.z<0.)N=-N;
  // en reposo es la imagen; una luz suave recorre los pliegues
  float lu=dot(c,vec3(.2,.3,.5));float pas=sin(vM.x*2.2+vM.y*1.5-uT*.55-uLuz.x*2.2)*.5+.5;c*=.90+.42*pas*pas*smoothstep(.02,.16,lu)+.05;
  // abierta: terciopelo, con brillo en el canto de cada pliegue
  vec3 L=normalize(vec3(-.55+uLuz.x*.4,.45,.75));float d=max(dot(N,L),0.);float ri=pow(1.-N.z,1.5);float ao=mix(1.,smoothstep(-1.25,.75,vPl),.80);
  vec3 b=vec3(.012,.030,.082)*(.30+1.5*d)+vec3(.085,.165,.40)*(ri*(.30+1.2*d)+pow(d,5.)*.30);b=b*ao+lis*.35*ao+gr*(.5+2.*d);
  c=mix(c,b*1.15,ap*.88);
  // iniciales en oro
  vec2 t=(vM-uTR.xy)/uTR.zw+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){t.y=1.-t.y;vec4 g=texture(uTxt,t);float so=textureLod(uTxt,t-vec2(.006,.016),3.).a;c*=1.-.62*so*(1.-g.a);
    float br=exp(-pow((vM.x*.9+vM.y*.6-1.1+mod(uT*.42,3.4)-.6)/.11,2.));vec3 o=g.rgb/max(g.a,.01)*(.94+.16*pas+.55*br)*mix(1.,(.45+.8*d)*ao,ap);c=mix(c,o,g.a);}
  float hx=abs(vM.x);c*=1.-.55*exp(-hx/.010)*step(.001,uN);c+=vec3(.20,.30,.60)*exp(-pow((hx-.012)/.006,2.))*.35*smoothstep(0.,.3,uN);
  c+=vec3(1.,.70,.34)*exp(-hx/.05)*.30*smoothstep(0.,.25,uN)*(1.-smoothstep(.6,1.6,uN));
  O=vec4(c*uIn,1.);}`;
/* sombra de la tela sobre la foto y luz que sale al abrir */
const VQ=`#version 300 es
layout(location=0) in vec2 q;out vec2 vP;uniform float uAsp;void main(){vP=vec2(q.x*uAsp,q.y);gl_Position=vec4(q,0,1);}`;
const FL=`#version 300 es
precision highp float;in vec2 vP;out vec4 O;uniform float uAsp,uN,uT;`+RUI+`
void main(){float y=vP.y,d=sqrt((y-${KY.toFixed(4)})*(y-${KY.toFixed(4)})+.03)-.17,n=uN-d*.30-.05*(1.+sin(y*3.+sign(vP.x)));float k=clamp(n/2.35,0.,1.);k=k*k*(3.-2.*k)*.55+k*k*.45;float o=k*(uAsp+.52);float X=abs(vP.x);float s=.60*exp(-max(o-X,0.)/.05);
  vec2 a=normalize(vP-vec2(0.,.06)+1e-4);float ra=rui(a*3.+uT*.3+9.)*.5+rui(a*8.-uT*.25+30.)*.5;float l=smoothstep(0.,.12,uN)*(1.-smoothstep(.40,1.35,uN+.35*ra-.25*exp(-X*5.)));vec3 c=mix(vec3(1.,.80,.46),vec3(1.,.97,.88),exp(-X*(3.+6.*ra)));O=vec4(c*l,max(s*(1.-l),l*.86));}`;
/* cintas: textura de la cinta real, con giro, sombra y brillo */
const VC=`#version 300 es
layout(location=0) in vec2 c;layout(location=1) in vec2 n;layout(location=2) in vec4 a;uniform float uAsp,uE;uniform vec2 uOff;out vec4 vA;out vec2 vN;out vec2 vP;
void main(){vA=vec4(a.x,a.y*uE,a.z,a.w);vN=n;vec2 p=c+n*a.y*uE+uOff;vP=p;gl_Position=vec4(p.x/uAsp,p.y,0,1);}`;
const FC=`#version 300 es
precision highp float;in vec4 vA;in vec2 vN,vP;out vec4 O;uniform sampler2D uCola,uBan;uniform float uSo,uK,uIn,uLc,uT,uTo;
void main(){float v=vA.y;if(uSo>0.){float e=smoothstep(1.55,.55,abs(v))*uSo*uK*smoothstep(-.02,.05,vA.x);O=vec4(0,0,.01*e,e);return;}
  // vA.x: distancia a la punta; la cola lleva su propia luz y luego sigue la cinta lisa
  float u=vA.x,w=v*.5+.5;w=(w+.06)/1.12;vec4 t=texture(uCola,vec2(w,1.-u/uLc));vec4 b=texture(uBan,vec2(w,u/.234));b.rgb*=mix(vec3(.96),vec3(1.0,.88,.70)*(.84+.24*sin(u*13.+v*.7+1.9)),uTo);float k=smoothstep(uLc*.60,uLc*.90,u);vec4 c=mix(t,b,k);if(u>uLc)c=b;
  float g=vA.z,re=vA.w;vec3 col=c.rgb;col*=mix(1.,.50+.62*abs(g),re);if(g<0.)col*=mix(vec3(1.),vec3(.66,.58,.50),re);
  float an=atan(vN.y,vN.x);float br=pow(.5+.5*sin(an*2.+vP.x*5.+vP.y*4.+g*2.),5.);col+=vec3(1.,.82,.48)*br*.24*re;
  col*=1.+.30*exp(-pow((vP.x*.9+vP.y*.5-2.+mod(uT*.55,4.)-.0)/.09,2.))*(1.-re);
  float a=c.a*uK;O=vec4(col*uIn*a,a);}`;
const VS=`#version 300 es
layout(location=0) in vec2 q;uniform float uAsp,uR;uniform vec2 uC,uH,uP;out vec2 vL,vP;void main(){vL=q*1.25;vec2 l=vL*uH-uP;float c=cos(uR),s=sin(uR);vec2 p=uC+mat2(c,s,-s,c)*l;vP=p;gl_Position=vec4(p.x/uAsp,p.y,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 vL,vP;out vec4 O;uniform sampler2D uTex;uniform float uSo,uIn,uK,uT;uniform vec2 uH;
float m(vec2 l){vec2 u=l*.4+.5;u.y=1.-u.y;return textureLod(uTex,u,3.6).a;}
void main(){vec2 u=vL*.4+.5;u.y=1.-u.y;vec4 t=texture(uTex,u);float s=0.;for(int i=0;i<4;i++){float g=float(i)*1.571+.4;s+=m(vL-(vec2(.006,-.022)+.008*vec2(cos(g),sin(g)))/uH)*.25;}s*=uSo;
  t.rgb*=1.+.30*exp(-pow((vP.x*.9+vP.y*.5-2.+mod(uT*.55,4.))/.09,2.));O=vec4(t.rgb*uIn,s*(1.-t.a)+t.a)*uK;}`;
const VPt=`#version 300 es
layout(location=0) in vec4 a;uniform float uN,uAsp,uDpr,uT;out float vA,vC;
void main(){float g=a.x*6.283,t;vec2 p;if(a.y<.34){t=(uN-.80-.10*a.w)/(.7+1.1*a.z);float l=(.12+.62*sqrt(a.w))*(1.-exp(-3.*max(t,0.)));p=vec2(cos(g)*l*min(uAsp*1.8,1.),${KY.toFixed(4)}+sin(g)*l*.8-.22*t*t);}
 else{t=(uN-1.0-a.y*1.6)/(1.3+1.6*a.w);p=vec2((a.z-.5)*(.10+1.7*max(t,0.)*uAsp)+.03*sin(g*3.+t*7.),a.x*2.2-1.1+.14*t-.24*t*t);}
 vA=(t>0.&&t<1.)?smoothstep(0.,.08,t)*pow(1.-t,1.2)*(.45+.55*sin(g*5.+uT*(5.+8.*a.w))):0.;vC=a.w;gl_Position=vA>0.?vec4(p.x/uAsp,p.y,0,1):vec4(2,2,2,1);gl_PointSize=uDpr*(2.+12.*a.w*a.w*a.w*a.w);}`;
const FPt=`#version 300 es
precision highp float;in float vA,vC;out vec4 O;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);float a=(exp(-r*6.)+.9*exp(-r*34.)+.4*exp(-abs(q.x*q.y)*80.)*(1.-r))*smoothstep(1.,.6,r)*max(vA,0.);O=vec4(mix(vec3(1.,.74,.38),vec3(1.,.92,.74),vC)*a,a*.3);}`;

const sat=x=>Math.min(1,Math.max(0,x)),mz=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
function respaldo(){esc.classList.add('sin-webgl','listo');window.lazo={};const n=document.createElement('div');n.className='lazo-respaldo';n.textContent=CONFIG.iniciales;esc.append(n);
  esc.addEventListener('click',()=>{esc.classList.add('abierto','ido');avisa('lazo:abre');avisa('lazo:portada');setTimeout(()=>avisa('lazo:fin'),1300)},{once:true})}
if(!gl)respaldo();else{
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const c={};return{p,u:n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n)}};
const PT=prog(VT,FT),PL=prog(VQ,FL),PC=prog(VC,FC),PS=prog(VS,FS),PP=prog(VPt,FPt);
const vao=(d,n)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,n,gl.FLOAT,false,0,0);return v};
const vQ=vao([-1,-1,1,-1,-1,1,1,1],2),NP=620,vP=vao(Array.from({length:NP*4},Math.random),4);
const GX=110,GY=44,ma=[];for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++)ma.push(i/GX,j/GY*2-1);const vM=vao(ma,2),ix=[];for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const q=j*(GX+1)+i;ix.push(q,q+1,q+GX+1,q+1,q+GX+2,q+GX+1)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
const vC=gl.createVertexArray(),bC=gl.createBuffer();gl.bindVertexArray(vC);gl.bindBuffer(gl.ARRAY_BUFFER,bC);[[0,2,0],[1,2,8],[2,4,16]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});gl.bindVertexArray(null);
const texDe=(s,wr,pre=true)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t};
const pon=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
const tx={};let asp,dpr,cal=1,armado='',TR=[0,.62,1,.5];
function pieza(k,im){const c=document.createElement('canvas');c.width=Math.round(im.width*1.25);c.height=Math.round(im.height*1.25);c.getContext('2d').drawImage(im,(c.width-im.width)/2,(c.height-im.height)/2);tx[k]={t:texDe(c),w:im.width*PX/2,h:im.height*PX/2}}
/* iniciales en oro, con relieve */
function letrero(){const an=Math.min(asp*2*.94,1.05),S=1100/an,c=document.createElement('canvas');c.width=1100;c.height=620;const g=c.getContext('2d');TR=[0,.60,an,620/S];g.textAlign='center';let z=360;const fu=()=>g.font=`700 ${z}px "Playfair Display",Georgia,serif`;fu();z*=Math.min(1,1100*.66/g.measureText(CONFIG.iniciales).width);fu();const y=390;
  const oro=(a,b)=>{const q=g.createLinearGradient(0,a,60,b);[[0,'#F3D08C'],[.22,'#C48A38'],[.42,'#FCE6B0'],[.58,'#B87A2B'],[.8,'#E9BE70'],[1,'#8E5A1C']].forEach(([p,k])=>q.addColorStop(p,k));return q};
  g.lineJoin='round';g.fillStyle='#5A3710';g.fillText(CONFIG.iniciales,550+3,y+4);g.fillStyle='#FFF0C8';g.fillText(CONFIG.iniciales,550-1.6,y-2);g.fillStyle=oro(y-z*.75,y+z*.2);g.fillText(CONFIG.iniciales,550,y);
  let f=50;const fn=()=>{g.font=`600 ${f}px Cinzel,Georgia,serif`;try{g.letterSpacing=f*.2+'px'}catch(e){}};fn();f*=Math.min(1,1100*.80/g.measureText(CONFIG.nombres).width);fn();g.fillStyle='#EBC27A';g.fillText(CONFIG.nombres,550+f*.1,530);
  if(tx.txt)gl.deleteTexture(tx.txt);tx.txt=texDe(c)}
function medir(){const w=esc.clientWidth,h=esc.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2.6e6/(w*h)))*cal;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);asp=w/h;const n=w+'';if(n!==armado){armado=n;letrero()}}

/* ---------- formas ---------- */
const REL=.80,W0=39*PX,LC=232*PX;
const CEN=[[[403,832],[383.8,855.5],[365,880.9],[348.4,907],[334.2,935.2],[323.3,964.2],[315.5,994.8],[311,1026]],[[537.5,832],[555.9,855.4],[574.1,880.5],[590.4,906.2],[604.5,933.8],[615.3,962.3],[623.3,992.3],[628,1023]]].map(l=>l.map(([x,y])=>[(x-471)*PX,1-y*PX]));
const reparte=(P,n)=>{const d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const o=[];let j=0;for(let i=0;i<n;i++){const s=d[d.length-1]*i/(n-1);while(j<d.length-2&&d[j+1]<s)j++;const t=(s-d[j])/((d[j+1]-d[j])||1);o.push([mix(P[j][0],P[j+1][0],t),mix(P[j][1],P[j+1][1],t)])}return o};
// cola: r=0 como en la imagen; r=1 ya creció con lo que tenía la lazada
function cola(k,r,v){const s=k?1:-1,e=1+1.05*r,P=[[s*.004,KY],[s*.030,KY-.030]].concat(CEN[k].map(([x,y],i)=>{const u=(i+1)/8;return[(x*mix(1,.62,r*u))*e+v*.02*u,KY+(y-KY)*e]}));if(r<=0)return reparte(P,34);const A=reparte(P,34),B=[];let L=0;for(let i=1;i<34;i++)L+=Math.hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]);for(let i=0;i<34;i++){const t=i/33;B.push([s*(.012+.165*Math.pow(t,.75)+.03*Math.sin(t*5.2))+v*.03*t,KY-.012-L*.965*t])}
  const q=mz(0,.85,r);return A.map((a,i)=>[mix(a[0],B[i][0],q),mix(a[1],B[i][1],q)])}
const suaviza=(P,n)=>{P=reparte(P,n);for(let k=0;k<14;k++)P=P.map((p,i)=>i&&i<n-1?[(P[i-1][0]+2*p[0]+P[i+1][0])/4,(P[i-1][1]+2*p[1]+P[i+1][1])/4]:p);return reparte(P,n)};
const banda=s=>[[s*(asp+.20),KY-.0110],[s*(asp*.6),KY-.0112],[s*.12,KY-.0112],[0,KY-.004]];
class Cadena{constructor(P,o){this.p=P.map(a=>a.slice());this.a=P.map(a=>a.slice());this.l=P.slice(1).map((a,i)=>Math.hypot(a[0]-P[i][0],a[1]-P[i][1]));Object.assign(this,o);this.t=0;this.o=P[0].slice()}
  paso(dt){this.t+=dt;const p=this.p,a=this.a,n=p.length,k=Math.pow(.30,dt);for(let i=0;i<n;i++){const u=i/n,x=p[i][0],y=p[i][1],vx=(x-a[i][0])*k,vy=(y-a[i][1])*k;a[i][0]=x;a[i][1]=y;p[i][0]=x+vx+this.s*1.1*Math.sin(this.t*7+u*8)*u*Math.exp(-this.t)*dt*dt;p[i][1]=y+vy+(-1.15+2.6*Math.sin(this.t*7.5+u*7+this.s)*u*Math.exp(-this.t*1.2))*dt*dt}
    for(let r=0;r<16;r++){p[0][0]=this.o[0]+this.s*2.9*this.t*this.t*.5;p[0][1]=this.o[1]+this.sube*this.t*this.t;for(let i=0;i<n-1;i++){const A=p[i],B=p[i+1];let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1e-6;const q=(d-this.l[i])/d*.5;dx*=q;dy*=q;A[0]+=dx;A[1]+=dy;B[0]-=dx;B[1]-=dy}
      if(r<8)for(let i=0;i<n-2;i++){const A=p[i],M=p[i+1],B=p[i+2];M[0]+=((A[0]+B[0])/2-M[0])*.16;M[1]+=((A[1]+B[1])/2-M[1])*.16}}}}
let T=0,t0=-1,portada=false,mx=0,sx=0,cad=null,resto=0;const FINZ=4.7,n_=()=>t0<0?-1:T-t0;
function paso(dt){T+=dt;sx+=(mx-sx)*Math.min(1,dt*3);const n=n_();if(n>=REL){if(!cad)cad=[-1,1].map((s,k)=>new Cadena(suaviza(reparte(banda(s),40).concat(cola(k,1,0).slice(1)),54),{s,sube:s<0?.16:.30,k}));cad.forEach(c=>c.paso(dt))}
  if(n>1.25&&!portada){portada=true;avisa('lazo:portada')}}
function avanza(dt){resto+=dt;while(resto>1e-6){const d=Math.min(1/120,resto);paso(d);resto-=d;if(resto<1e-4)resto=0}if(T>.7)esc.classList.add('listo')}

/* ---------- dibujo ---------- */
let bri=1,som=1;
function curva(P){const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<3;k++){const t=k/3,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(P[P.length-1]);return o}
// P va hacia la punta; giro(u) tuerce la cinta sobre sí misma; esc_ = ancho relativo
function cinta(P,k,o={}){const C=curva(P),n=C.length,D=new Float32Array(n*16);let L=o.sobra||0;const U=new Float32Array(n);U[n-1]=L;for(let i=n-2;i>=0;i--)U[i]=U[i+1]+Math.hypot(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1]);
  let A=new Float32Array(n),X=new Float32Array(n),Y=new Float32Array(n);const G=new Float32Array(n);
  for(let i=0;i<n;i++){const a=C[Math.max(0,i-3)],b=C[Math.min(n-1,i+3)],c=C[i];const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1e-6;X[i]=x/l;Y[i]=y/l;const p=c[0]-a[0],q=c[1]-a[1],u=b[0]-c[0],v=b[1]-c[1];const dob=Math.abs(p*v-q*u)/((Math.hypot(p,q)*Math.hypot(u,v))||1);G[i]=o.giro?Math.cos(o.giro(i/(n-1))):1;A[i]=(o.ancho?o.ancho(U[i]):W0)*(.16+.84*Math.abs(G[i]))*(cad?1-.70*Math.min(1,dob*1.5):1)}
  if(cad)for(let k=0;k<6;k++)for(const Z of[A,X,Y]){let an=Z[0];for(let i=1;i<n-1;i++){const m=(an+2*Z[i]+Z[i+1])/4;an=Z[i];Z[i]=m}}
  for(let i=0;i<n;i++){const l=Math.hypot(X[i],Y[i])||1,w=A[i]*(o.lado||1);for(const[j,v]of[[0,-1],[1,1]])D.set([C[i][0],C[i][1],-Y[i]/l*w,X[i]/l*w,U[i],v,G[i],o.giro?1:0],(i*2+j)*8)}
  gl.useProgram(PC.p);gl.bindVertexArray(vC);gl.bindBuffer(gl.ARRAY_BUFFER,bC);gl.bufferData(gl.ARRAY_BUFFER,D,gl.DYNAMIC_DRAW);const f=(a,b)=>gl.uniform1f(PC.u(a),b);f('uAsp',asp);f('uIn',bri);f('uK',o.k??1);f('uLc',LC);f('uTo',o.banda?0:1);f('uT',T);gl.uniform1i(PC.u('uCola'),0);gl.uniform1i(PC.u('uBan'),1);pon(0,k?tx.colaD:tx.colaI);pon(1,tx.banda);
  if(som>.01){f('uSo',.62*som);f('uE',1.5);gl.uniform2f(PC.u('uOff'),.004,-.020);gl.drawArrays(gl.TRIANGLE_STRIP,0,n*2)}f('uSo',0);f('uE',1.12);gl.uniform2f(PC.u('uOff'),0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,n*2)}
// pieza de la imagen, escalada desde el nudo (piv en píxeles de la imagen)
function sprite(k,x0,y0,piv,ex=1,ey=1,r=0,al=1,dy=0){const t=tx[k];if(ex<.02||al<=0)return;gl.useProgram(PS.p);const cx=(x0-471)*PX+t.w,cy=1-y0*PX-t.h,px=(piv[0]-471)*PX,py=1-piv[1]*PX;gl.uniform1f(PS.u('uAsp'),asp);gl.uniform2f(PS.u('uC'),px,py+dy);gl.uniform2f(PS.u('uH'),t.w*ex,t.h*ey);gl.uniform2f(PS.u('uP'),(px-cx)*ex,(py-cy)*ey);gl.uniform1f(PS.u('uR'),r);gl.uniform1f(PS.u('uSo'),.60*som);gl.uniform1f(PS.u('uIn'),bri);gl.uniform1f(PS.u('uK'),al);gl.uniform1f(PS.u('uT'),T);gl.uniform1i(PS.u('uTex'),0);pon(0,t.t);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function pintar(){const n=n_(),na=n-REL-.16;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);bri=mix(.55,1,mz(0,.9,T));som=1-mz(.5,1.4,na)*.75;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
  if(na>0&&na<3.2){gl.useProgram(PL.p);gl.uniform1f(PL.u('uAsp'),asp);gl.uniform1f(PL.u('uN'),na);gl.uniform1f(PL.u('uT'),T);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.enable(gl.DEPTH_TEST);gl.useProgram(PT.p);const f=(k,v)=>gl.uniform1f(PT.u(k),v);f('uAsp',asp);f('uT',T);f('uN',Math.max(na,0));f('uIn',bri);gl.uniform2f(PT.u('uLuz'),sx,0);gl.uniform4fv(PT.u('uTR'),TR);gl.uniform1i(PT.u('uTela'),0);gl.uniform1i(PT.u('uTxt'),1);pon(0,tx.tela);pon(1,tx.txt);gl.bindVertexArray(vM);for(const s of[-1,1]){f('uS',s);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)}gl.disable(gl.DEPTH_TEST);
  const ANCHO=[37,37.5,38.5,40,42,43,41.5,39].map(v=>v*PX),an=u=>{const x=sat(u/LC)*7,i=Math.min(6,x|0);return mix(ANCHO[i],ANCHO[i+1],x-i)};
  if(!cad){const u=n<0?0:sat(n/REL),r=u*u*(1.6-.6*u),q=1-Math.pow(u,1.5),v=n>0?Math.sin(n*17)*.25*(1-u):0,ap=1-.05*Math.exp(-T*4)*Math.cos(T*8);
    for(const s of[-1,1])cinta(reparte(banda(s),14),s<0?0:1,{sobra:LC*1.3+(s<0?.03:0),ancho:()=>31.6*PX,lado:s,banda:1});
    if(n>=0){cinta(cola(0,r,v),0,{ancho:an});cinta(cola(1,r,v),1,{ancho:an,lado:-1})}
    if(n<.14)sprite('reposo',0,750,[471,787],1,1,0,n<0?1:1-n/.14,0);
    const ti=n>0?Math.sin(n*30)*.02*(1-u):0,b=Math.sin(T*1.1)*.006+sx*.012;sprite('lazoI',216,652,[446,787],q*ap,Math.pow(q,.75)*ap,b*.6+ti-.10*r);sprite('lazoD',488,652,[497,787],q*ap,Math.pow(q,.75)*ap,b*.6-ti+.10*r);
    const ap2=n>0?1-.06*Math.sin(u*Math.PI):1;sprite('nudo',430,738,[471.5,786],ap2,1+(1-ap2),ti*.6)}
  else{const m=n-REL;cad.forEach((c,k)=>cinta(c.p,k,{ancho:u=>mix(31.6*PX,an(u),sat(1-(u-LC)/.1)),lado:c.s<0?-1:1,giro:u=>(1-Math.exp(-m*2.4))*(2.2*Math.sin(u*7+m*5+c.s)+m*1.6*u)*mz(0,.25,u+m*.4)}));
    sprite('nudo',430,738,[471.5,786],1+m*.5,1+m*.3,-m*2.6,1-mz(.10,.62,m),.16*m-2.1*m*m)}
  if(n>.7){gl.useProgram(PP.p);gl.uniform1f(PP.u('uN'),n);gl.uniform1f(PP.u('uT'),T);gl.uniform1f(PP.u('uAsp'),asp);gl.uniform1f(PP.u('uDpr'),dpr);gl.bindVertexArray(vP);gl.drawArrays(gl.POINTS,0,NP)}gl.bindVertexArray(null)}
let ant=0,len=0,cu=0;const prueba=location.hash==='#prueba';
function cuadro(k){if(prueba)return;const dt=Math.min(.05,(k-ant)/1000||.016);ant=k;avanza(dt);pintar();len+=dt;if(++cu===30){if(len/cu>.024&&cal>.55){cal*=.8;medir();pintar()}len=cu=0}
  if(t0>=0&&T-t0>FINZ){avisa('lazo:fin');return}requestAnimationFrame(cuadro)}
function abrir(){if(T<.5||t0>=0)return;t0=T;esc.classList.add('abierto');avisa('lazo:abre')}
function reinicio(){T=0;t0=-1;cad=null;portada=false;esc.classList.remove('abierto','ido')}
const foto=u=>new Promise((s,n)=>{const i=new Image;i.onload=()=>s(i);i.onerror=n;i.src=u}),NOM=['tela','banda','colaI','colaD','lazoI','lazoD','nudo','reposo'],ruta=n=>typeof CONFIG.piezas==='string'?CONFIG.piezas+n+'.webp':CONFIG.piezas[n];
Promise.all([Promise.race([Promise.all(NOM.map(n=>foto(ruta(n)))),new Promise((_,n)=>setTimeout(n,12000))]),Promise.race([Promise.all([document.fonts.load('700 80px "Playfair Display"',CONFIG.iniciales),document.fonts.load('600 40px Cinzel',CONFIG.nombres)]),new Promise(r=>setTimeout(r,3000))]).catch(()=>{})]).then(([l])=>{
  l.forEach((im,i)=>{const k=NOM[i];if(k==='tela')tx.tela=texDe(im,0,false);else if(k==='banda')tx.banda=texDe(im,gl.MIRRORED_REPEAT,false);else if(k.startsWith('cola'))tx[k]=texDe(im,0,false);else pieza(k,im)});
  medir();esc.addEventListener('click',abrir);esc.addEventListener('pointermove',v=>{mx=v.clientX/esc.clientWidth*2-1});addEventListener('resize',medir);
  cv.addEventListener('webglcontextlost',()=>{if(!cv.isConnected)return;avisa('lazo:portada');avisa('lazo:fin')});
  esc.classList.add('con-tela');window.lazo={avanza,pintar,abrir,reinicio,arranca:()=>requestAnimationFrame(cuadro)};requestAnimationFrame(cuadro)}).catch(x=>{console.error(x);esc.removeEventListener('click',abrir);respaldo()});
}
}
