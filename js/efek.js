// Efek layar penuh, cuma di mutu Bagus dan Paling bagus. Dunianya digambar dulu ke kertas sementara, lalu diolah sebelum ke layar:
// bloom dari benda yang menyala, ambient occlusion (sudut dan celah lebih gelap), sinar kabut yang menembus sela-sela benda, dan pantulan di air.
// Warnanya sudah jadi di kertas itu, sama persis dengan yang ke layar langsung, jadi tidak ada bahan yang disusun ulang dan HP lama tidak butuh warna HDR.
import * as T from 'three';
import * as CB from './cipratan.js';
import * as CH from './cahaya.js';
const clamp=T.MathUtils.clamp;let R=null,gagal=false,uk=new T.Vector2,W0=0,H0=0,E0=-1,rt=null,L={},laut=null,rtL=null;
try{gagal=localStorage.getItem('pn-efek')=='0'}catch(e){}
/* buat tes HP: bagian yang sedang dilewati */export const lewat={};const V2=()=>new T.Vector2,kam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene,kv=new T.Mesh(new T.BufferGeometry,null);kv.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));kv.frustumCulled=false;sc.add(kv);sc.matrixWorldAutoUpdate=false;
const VS='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',bh=(f,un,df={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;\n'+f,uniforms:un,defines:df,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:false,fog:false});
const kertas=(w,h,o={})=>{const r=new T.WebGLRenderTarget(Math.max(2,Math.round(w)),Math.max(2,Math.round(h)),{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});return r};
// ---------- langkah-langkah ----------
const JB=3/* kotak benda bergerak buat blur per benda */,M={
 // yang menyala diambil dari saluran alfa, ditambah kilau yang sudah mentok putih
 ambil:bh(`uniform sampler2D m;uniform vec2 px;uniform float kl;vec4 a(vec2 p){vec4 c=texture2D(m,p);vec3 l=c.rgb*c.rgb;float y=max(l.r,max(l.g,l.b));l*=(1.-c.a)*1.5+smoothstep(.94,1.,y)*kl;return vec4(l,1.)/(1.+max(l.r,max(l.g,l.b))*1.5);}
void main(){vec4 s=a(u+px*vec2(-1.,-1.))+a(u+px*vec2(1.,-1.))+a(u+px*vec2(-1.,1.))+a(u+px)+a(u)*2.;gl_FragColor=vec4(sqrt(s.rgb/s.a),1.);}`,{m:{value:null},px:{value:V2()},kl:{value:.12}}),
 turun:bh('uniform sampler2D m;uniform vec2 px;vec3 a(vec2 p){vec3 c=texture2D(m,p).rgb;return c*c;}void main(){vec3 s=a(u)*.25+(a(u+px*vec2(-1.,-1.))+a(u+px*vec2(1.,-1.))+a(u+px*vec2(-1.,1.))+a(u+px))*.125+(a(u+px*vec2(-1.8,0.))+a(u+px*vec2(1.8,0.))+a(u+px*vec2(0.,-1.8))+a(u+px*vec2(0.,1.8)))*.0625;gl_FragColor=vec4(sqrt(s),1.);}',{m:{value:null},px:{value:V2()}}),
 naik:bh('uniform sampler2D m,n;uniform vec2 px;uniform float k;vec3 a(vec2 p){vec3 c=texture2D(m,p).rgb;return c*c;}void main(){vec3 s=a(u)*.25+(a(u+px*vec2(-1.,0.))+a(u+px*vec2(1.,0.))+a(u+px*vec2(0.,-1.))+a(u+px*vec2(0.,1.)))*.125+(a(u+px*vec2(-1.,-1.))+a(u+px*vec2(1.,-1.))+a(u+px*vec2(-1.,1.))+a(u+px))*.0625;vec3 c=texture2D(n,u).rgb;gl_FragColor=vec4(sqrt(mix(c*c,s,k)),1.);}',{m:{value:null},n:{value:null},px:{value:V2()},k:{value:.6}}),
 // ambient occlusion dari kedalaman, dan sinar matahari di dalam kabut dari peta bayangan
 // jarak dihitung langsung dari kedalamannya (pa), posisi layar dikali jarak (pb), jadi tidak perlu perkalian matriks tiap contoh
 celah:bh(`#include <packing>
uniform sampler2D dt,sm;uniform mat4 cw,smx;uniform vec4 pa,pb;uniform vec2 pj,px;uniform vec4 kb;uniform float ao;
/* titiknya dipaskan ke tengah piksel, supaya bidang miring tidak menggelapkan dirinya sendiri. Ditambah seperempat piksel: tanpa itu titiknya persis di batas dua piksel, dan sebagian GPU memilih kiri atau kanan bergantian, jadi garis-garis */vec3 P(vec2 q){q=(floor(q/px+.25)+.5)*px;float z=pa.x/(texture2D(dt,q).r+pa.y);return vec3((q*2.-1.+pb.zw)*pb.xy*z,-z);}
void main(){vec3 p=P(u);float z=-p.z,/* putarannya berpola 4 x 4, sama dengan lebar perataannya, jadi bekas polanya hilang */n1=fract(dot(mod(floor(gl_FragCoord.xy),4.),vec2(.25,.0625))+.03),a=6.2832*n1,o=1.;
if(ao>0.&&z<120.){vec3 a1=P(u+vec2(px.x,0.))-p,a2=p-P(u-vec2(px.x,0.)),b1=P(u+vec2(0.,px.y))-p,b2=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2));
float r=.55+min(z*.055,2.2),rs=min(r*pj.x/z*.5,.12),s=0.;for(int i=0;i<6;i++){float f=(float(i)+.6)/6.,t=float(i)*2.39996+a;vec3 v=P(u+vec2(cos(t),sin(t)*pj.y)*rs*f)-p;float l=dot(v,v);s+=max(0.,dot(v,n)-.018-z*.0012)/(l+.012*r)*max(0.,1.-l/(r*r));}
o=1.-(1.-smoothstep(60.,120.,z))*clamp(s*r*.40,0.,.88);}
float w=0.;if(kb.w>0.){vec3 e=(cw*vec4(p,1.)).xyz-cw[3].xyz;float l=length(e),q=min(1.,95./l);vec3 h=(smx*vec4(cw[3].xyz,1.)).xyz,dh=(smx*vec4(cw[3].xyz+e*q,1.)).xyz-h;for(int i=0;i<7;i++){float t=(float(i)+n1)/7.;vec3 g=h+dh*t;float v=1.;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.)v=step(g.z-.0006,unpackRGBAToDepth(texture2D(sm,g.xy)));w+=v*exp(-max(cw[3].y+e.y*q*t-kb.x,0.)*kb.y);}w*=l*q/95./7.;}
float zn=clamp(z/300.,0.,1.)*255.;gl_FragColor=vec4(o,floor(zn)/255.,fract(zn),w);}`,{dt:{value:null},sm:{value:null},cw:{value:null},smx:{value:null},pa:{value:new T.Vector4},pb:{value:new T.Vector4},pj:{value:V2()},px:{value:V2()},kb:{value:new T.Vector4},ao:{value:1}}),
 // diratakan, tapi tidak melewati tepi benda. Yang dibaca tepat di tengah piksel tetangganya
 rata:bh('uniform sampler2D m;uniform vec2 px;void main(){vec4 c=texture2D(m,u);float z=c.g+c.b/255.,s=0.,b=0.,v=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec4 e=texture2D(m,u+vec2(float(x),float(y))*px);float k=max(.0004,1.-abs(e.g+e.b/255.-z)*(90./(.25+z*7.)));s+=e.r*k;b+=k;v+=e.a;}gl_FragColor=vec4(s/b,c.g,c.b,v*.0625);}',{m:{value:null},px:{value:V2()}}),
 // langkah terakhir, ke layar: tepi dihaluskan (FXAA) dan sisanya ditajamkan sedikit. Jadi dunianya boleh digambar lebih kecil dari layar, dan tidak butuh MSAA yang boros memori di HP
 gabung:bh(`varying float vf;uniform vec4 fl;uniform vec3 fw;uniform sampler2D m,b,c,nz;uniform float kb,tw,as,tj,wm;uniform vec4 sn,hz;uniform vec3 pz[2];uniform vec2 px;
#ifdef CELAH
uniform sampler2D dt;uniform mat4 pw,ip,vl,oi[JB],om[JB];uniform vec4 gk,kt;
#ifdef PANTUL
uniform sampler2D gi;
#endif
#else
uniform float rk;
#endif
float pola(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}
float tr(vec3 c){return dot(c,vec3(.3,.6,.1));}
/* udara panas: gambar di belakangnya digoyang pelan oleh noise yang naik */
vec2 panas(vec2 v){if(hz.y<=0.&&hz.z<=0.)return v;float k=0.;if(hz.z>0.){for(int i=0;i<2;i++){vec2 d=(v-pz[i].xy)*vec2(as,1.);d.y*=d.y>0.?.42:1.5;if(pz[i].z>0.)k+=exp(-dot(d,d)/(pz[i].z*pz[i].z));}k*=hz.z;}
if(hz.y>0.){float e=(v.y-hz.x-.004)/.040;if(abs(e)<2.2){float h=hz.y*exp(-e*e);
#ifdef CELAH
vec4 zc=texture2D(c,v);h*=smoothstep(45.,150.,(zc.g+zc.b/255.)*300.);
#else
vec2 mb=(v-vec2(.5,hz.x-.12))*vec2(as,1.);h*=smoothstep(.10,.24,length(mb*vec2(.8,1.)));
#endif
k+=h;}}
if(k<.02)return v;vec2 q=v*vec2(as,1.);vec2 n=(textureLod(nz,q*1.1+vec2(0.,-tw*.17),2.).ba+textureLod(nz,q*2.1+vec2(.37,-tw*.29),2.).ba-1.);return clamp(v+n*min(k,1.3)*vec2(.020/as,.022),0.,1.);}
void main(){vec2 v=panas(u);vec3 c0=texture2D(m,v).rgb,w=c0*c0;float bl=0.;
#ifdef CELAH
/* blur gerak per benda: tiap piksel dicari dulu posisinya di bingkai sebelumnya. Piksel mobil memakai gerak mobil itu sendiri, jadi mobil sendiri tetap tajam sementara jalannya kabur */
if(gk.x>0.){float d0=texture2D(dt,v).r;vec4 nd=vec4(v*2.-1.,d0*2.-1.,1.),q=pw*nd;if(d0<1.){vec4 h=ip*nd;h/=h.w;for(int i=0;i<JB;i++){vec3 lo=abs((oi[i]*h).xyz);if(max(lo.x,max(lo.y,lo.z))<1.){q=vl*(om[i]*h);break;}}}
vec2 vg=(v-(q.xy/q.w*.5+.5))*gk.x;float pj=length(vg*vec2(as,1.));if(q.w>0.&&pj>.0022){bl=1.;vg*=min(1.,gk.y/pj);vec4 zc=texture2D(c,v);float z0=(zc.g+zc.b/255.)*300.,j=pola(gl_FragCoord.xy),n=1.;for(int i=0;i<5;i++){vec2 s=clamp(v+vg*((float(i)+j)/5.-.5),.001,.999);float b1=1.;/* cuma di sekitar mobil sendiri yang perlu dicek jaraknya, supaya warna mobil tidak ikut terseret */if(s.x>kt.x&&s.y>kt.y&&s.x<kt.z&&s.y<kt.w){vec4 e=texture2D(c,s);b1=smoothstep(-z0*.10-.5,-z0*.04,(e.g+e.b/255.)*300.-z0);}vec3 t=texture2D(m,s).rgb;w+=t*t*b1;n+=b1;}w/=n;}}
#else
/* tepi layar kabur waktu ngebut */if(rk>.05){vec2 d=v-vec2(.5,.55);float s=smoothstep(.22,.66,length(d*vec2(min(as,2.)*.62,1.)))*min(1.,rk*1.7);if(s>.03){vec2 e=d*rk*.30*s;float j=pola(gl_FragCoord.xy),n=1.;for(int i=0;i<5;i++){float f=(float(i)+j)/5.,q=1.-f*.45;vec3 t=texture2D(m,v-e*f).rgb;w+=t*t*q;n+=q;}w/=n;bl=smoothstep(.03,.30,s);}}
#endif
if(bl<.99){vec3 a1=texture2D(m,v+px*vec2(-.5,-.5)).rgb,a2=texture2D(m,v+px*vec2(.5,-.5)).rgb,a3=texture2D(m,v+px*vec2(-.5,.5)).rgb,a4=texture2D(m,v+px*.5).rgb;float l0=tr(c0),l1=tr(a1),l2=tr(a2),l3=tr(a3),l4=tr(a4),mn=min(l0,min(min(l1,l2),min(l3,l4))),mx=max(l0,max(max(l1,l2),max(l3,l4)));vec3 r;
if(mx-mn>max(.045,mx*.12)){vec2 d=vec2((l3+l4)-(l1+l2),(l1+l3)-(l2+l4));d*=1./(min(abs(d.x),abs(d.y))+max((l1+l2+l3+l4)*.03125,.0078));d=clamp(d,-7.,7.)*px;vec3 A=.5*(texture2D(m,v-d/6.).rgb+texture2D(m,v+d/6.).rgb),B=A*.5+.25*(texture2D(m,v-d*.5).rgb+texture2D(m,v+d*.5).rgb);float lb=tr(B);r=lb<mn||lb>mx?A:B;}
else{vec3 e=(a1+a2+a3+a4)*.25;r=clamp(c0+(c0-e)*tj,min(min(a1,a2),min(a3,a4))-.02,max(max(a1,a2),max(a3,a4))+.02);}
w=mix(r*r,w,bl);}
#ifdef CELAH
vec4 k=texture2D(c,v);w*=mix(vec3(k.r),vec3(1.),w*w*.35);
#ifdef PANTUL
vec3 gc=texture2D(gi,v).rgb;w+=gc*gc*(w+.004)/(max(w.r,max(w.g,w.b))+.050)*1.15;
#endif
w+=sn.rgb*k.a*sn.w*(1.-w*.7);
#endif
vec3 g=texture2D(b,v).rgb;g*=g;w+=g*kb*(1.-w*.55);
/* silau lensa: cahaya matahari yang memantul di dalam lensa kamera. Bintang di mataharinya, lalu bulatan-bulatan di garis yang lewat tengah layar */if(vf>.01){vec2 A=vec2(as,1.),p=(u-fl.xy)*A,q=(u-.5)*A,s=(fl.xy-.5)*A;float l=length(p),t=atan(p.y,p.x);vec3 F=fw*(.30*exp(-l*4.5)+.62*exp(-l*9.)*pow(abs(sin(t*3.+.6)*sin(t*5.+2.)),2.)+.30*exp(-l*13.));
for(int i=0;i<5;i++){float f=float(i),k=i<1?-.32:i<2?-.58:i<3?-.95:i<4?-1.35:.42,r=i<1?.045:i<2?.085:i<3?.055:i<4?.19:.028,d=length(q-s*k)/r;if(d<1.)F+=(i<1?vec3(.35,1.,.55):i<2?vec3(.75,.45,1.):i<3?vec3(1.,.72,.35):i<4?vec3(.35,.65,1.):vec3(1.,.55,.45))*(i>2&&i<4?.075:.145)*(.35+.65*d*d)*(1.-smoothstep(.86,1.,d));}
float h=(l-.46)/.05;if(abs(h)<1.)F+=(vec3(1.)-abs(vec3(h+.55,h,h-.55)))*.060*(1.-h*h);w+=max(F,0.)*vf*(1.-w*.7);}vec3 o=sqrt(min(w,1.));
/* warna malam ala film (colour grade): warna dipudarkan, yang gelap condong ke teal dan sedikit terangkat, pinggir layar meredup. Lampu merah, neon, dan jendela yang warnanya kuat dibiarkan */
if(wm>0.){float l=dot(o,vec3(.3,.59,.11)),hi=max(o.r,max(o.g,o.b)),jr=hi-min(o.r,min(o.g,o.b)),hg=smoothstep(.0,.25,o.r-o.b),kp=smoothstep(.22,.55,jr)*smoothstep(.35,.75,hi)*mix(.35,1.,hg);
vec3 d=mix(vec3(l),o,.52)*mix(vec3(.70,.99,1.),vec3(1.03,1.,.95),smoothstep(.12,.75,l));d=mix(d,o*vec3(1.04,.98,.96),kp);d=vec3(.022,.046,.054)+d*vec3(.978,.954,.946);vec2 q=u-.5;d*=1.-.38*smoothstep(.12,.62,dot(q,q)*1.3);o=mix(o,d,wm);}
gl_FragColor=vec4(o+(pola(gl_FragCoord.xy+7.)-.5)/255.,1.);}`,{wm:{value:0},m:{value:null},b:{value:null},c:{value:null},kb:{value:.9},sn:{value:new T.Vector4},px:{value:V2()},tj:{value:.8},nz:{value:CH.NOISE},tw:{value:0},as:{value:2},hz:{value:new T.Vector4},fl:{value:new T.Vector4},fw:{value:new T.Vector3},pz:{value:[new T.Vector3,new T.Vector3]},dt:{value:null},gi:{value:null},pw:{value:new T.Matrix4},ip:{value:new T.Matrix4},vl:{value:new T.Matrix4},oi:{value:Array.from({length:JB},()=>new T.Matrix4)},om:{value:Array.from({length:JB},()=>new T.Matrix4)},gk:{value:new T.Vector4},kt:{value:new T.Vector4},rk:{value:0}},{JB}),
 // latar kabur seperti lensa kamera (depth of field): titik contohnya melingkar, yang terang melebar jadi bulatan
 bokeh:bh(`uniform sampler2D m,dt;uniform vec4 pa,fk;uniform float as;float Z(vec2 p){return pa.x/(texture2D(dt,p).r+pa.y);}float K(float z){return clamp((abs(z-fk.x)-fk.y)/z*fk.z,0.,1.);}
void main(){float z0=Z(u),k0=K(z0);vec3 c=texture2D(m,u).rgb,s=c*c;float b=1.;for(int i=0;i<44;i++){float f=float(i)+.5,r=sqrt(f/44.),a=f*2.39996;vec2 q=u+vec2(cos(a)/as,sin(a))*r*fk.w;float z=Z(q),k=K(z);if(z>z0)k=min(k,k0*1.6);float w=smoothstep(r-.14,r+.04,k);vec3 t=texture2D(m,q).rgb;t*=t;w*=1.+6.*smoothstep(.72,1.,max(t.r,max(t.g,t.b)));s+=t*w;b+=w;}gl_FragColor=vec4(sqrt(s/b),1.);}`,{m:{value:null},dt:{value:null},pa:{value:new T.Vector4},fk:{value:new T.Vector4},as:{value:2}}),
 fokus:bh(`uniform sampler2D m,b,dt;uniform vec4 pa,fk;void main(){float z=pa.x/(texture2D(dt,u).r+pa.y),k=clamp((abs(z-fk.x)-fk.y)/z*fk.z,0.,1.);gl_FragColor=vec4(mix(texture2D(m,u).rgb,texture2D(b,u).rgb,smoothstep(.03,.26,k)),1.);}`,{m:{value:null},b:{value:null},dt:{value:null},pa:{value:new T.Vector4},fk:{value:new T.Vector4}}),
 // cahaya pantul (global illumination): tiap titik mengumpulkan warna dari permukaan lain di sekitarnya, jadi tembok merah memerahkan trotoar di depannya dan jendela malam menerangi jalan
 pantul:bh(`uniform sampler2D m,dt;uniform vec4 pa,pb;uniform vec2 pj,px;vec3 P(vec2 q){q=(floor(q/px+.25)+.5)*px;float z=pa.x/(texture2D(dt,q).r+pa.y);return vec3((q*2.-1.+pb.zw)*pb.xy*z,-z);}
void main(){vec3 p=P(u),s=vec3(0.);float z=-p.z;if(z<95.){vec3 a1=P(u+vec2(px.x,0.))-p,a2=p-P(u-vec2(px.x,0.)),b1=P(u+vec2(0.,px.y))-p,b2=p-P(u-vec2(0.,px.y)),n=normalize(cross(abs(a1.z)<abs(a2.z)?a1:a2,abs(b1.z)<abs(b2.z)?b1:b2));float n1=fract(dot(mod(floor(gl_FragCoord.xy),4.),vec2(.25,.0625))+.03),a=6.2832*n1,r=3.2+min(z*.20,8.),rs=min(r*pj.x/z*.5,.30);
for(int i=0;i<12;i++){float f=(float(i)+.35+.6*n1)/12.,t=float(i)*2.39996+a;f*=.35+.65*f;vec2 q=u+vec2(cos(t),sin(t)*pj.y)*rs*f;vec3 v=P(q)-p;float l=dot(v,v);if(l>r*r||l<.0004)continue;vec4 c=texture2D(m,q);c.rgb*=c.rgb*(1.+5.*(1.-c.a));s+=c.rgb*max(0.,dot(v,n)/sqrt(l)-.06)*(1.-l/(r*r));}
s*=(1.-smoothstep(60.,95.,z))/12.*3.6;}gl_FragColor=vec4(sqrt(min(s,1.)),1.);}`,{m:{value:null},dt:{value:null},pa:{value:new T.Vector4},pb:{value:new T.Vector4},pj:{value:V2()},px:{value:V2()}}),
 rataP:bh('uniform sampler2D m,c;uniform vec2 px;void main(){vec4 q=texture2D(c,u);float z=q.g+q.b/255.,b=0.;vec3 s=vec3(0.);for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 p=u+vec2(float(x),float(y))*px;vec4 e=texture2D(c,p);float k=max(.0004,1.-abs(e.g+e.b/255.-z)*(90./(.25+z*7.)));vec3 t=texture2D(m,p).rgb;s+=t*t*k;b+=k;}gl_FragColor=vec4(sqrt(s/b),1.);}',{m:{value:null},c:{value:null},px:{value:V2()}})};
// seberapa banyak matahari yang kelihatan: dilihat dari 12 titik di sekitar mataharinya, jadi silaunya hilang pelan waktu lewat di belakang pohon atau gedung
M.gabung.vertexShader='uniform sampler2D m;uniform vec4 fl;uniform float as;varying vec2 u;varying float vf;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);vf=0.;if(fl.z>.01){vec2 o=abs(fl.xy-.5);float lu=step(.5,max(o.x,o.y));for(int i=0;i<12;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.)*fl.w;vec3 c=textureLod(m,clamp(fl.xy+vec2(cos(a)/as,sin(a))*r,.004,.996),0.).rgb;vf+=smoothstep(.86-.32*lu,.97-.27*lu,dot(c,vec3(.4,.5,.1)));}vf*=fl.z/12.;}}';
// ---------- pengukur GPU ----------
// cuma jalan kalau 'Angka kelancaran' dinyalakan. Tiap bagian gambar diukur langsung di GPU, supaya ketahuan mana yang berat di HP itu
let qx=null,qA=null,qL=[],qR=new Map,qF=0,qN=false;export const ukurGpu=b=>{qN=b;if(!b){qR.clear();qF=0}};
export function seg(n){if(!qN&&!qA)return;const g=R.getContext();if(qx===null)qx=g.getExtension('EXT_disjoint_timer_query_webgl2')||false;if(!qx){if(!n)qF++;return}if(qA){g.endQuery(qx.TIME_ELAPSED_EXT);qL.push(qA);qA=null}if(n&&qN&&qL.length<90){const q=g.createQuery();g.beginQuery(qx.TIME_ELAPSED_EXT,q);qA={n,q}}if(!n){qF++;while(qL.length){const a=qL[0];if(!g.getQueryParameter(a.q,g.QUERY_RESULT_AVAILABLE))break;if(!g.getParameter(qx.GPU_DISJOINT_EXT))qR.set(a.n,(qR.get(a.n)||0)+g.getQueryParameter(a.q,g.QUERY_RESULT)/1e6);g.deleteQuery(a.q);qL.shift()}}}
export function laporGpu(){if(!qF)return'';const f=qF,L=[...qR].map(([n,v])=>[n,v/f]).filter(q=>q[1]>.05).sort((a,b)=>b[1]-a[1]),s=L.reduce((a,b)=>a+b[1],0);qR.clear();qF=0;return qx===false?'GPU-nya tidak bisa diukur':s?`GPU ${s.toFixed(0)} ms: `+L.map(([n,v])=>n+' '+v.toFixed(1)).join(', '):''}
let gbK=null;
// ---------- riak air (ripple simulation) ----------
// permukaan air di sekeliling mobil dihitung sungguhan di petak 160 x 160 (tiap petak 25 cm). Tingginya disimpan 16 bit di dua saluran, jadi jalan di semua HP
const RN=160,RL=40,PK='vec2 bk(float h){h=clamp(h*.5+.5,0.,1.)*255.;return vec2(floor(h)/255.,fract(h));}float bu(vec2 v){return (v.x+v.y/255.)*2.-1.;}';
const RK={a:null,b:null,n:null,cx:0,cz:0,ada:false,t:-1,px:0,pz:0,sisa:0,
 hitung:bh('uniform sampler2D m;uniform vec4 g,o,oa;uniform vec3 td[5];'+PK+`vec4 S(vec2 p){return p.x<0.||p.y<0.||p.x>1.||p.y>1.?vec4(bk(0.),bk(0.)):texture2D(m,p);}
float elip(vec2 p,vec2 c){vec2 d=p-c,e=vec2(dot(d,oa.xy)/oa.z,dot(d,vec2(-oa.y,oa.x))/oa.w);return exp(-dot(e,e)*1.6);}
void main(){vec2 p=u+g.xy;const float q=1./${RN}.;vec4 c=S(p);float h=bu(c.rg),hp=bu(c.ba),l=bu(S(p+vec2(q,0.)).rg)+bu(S(p-vec2(q,0.)).rg)+bu(S(p+vec2(0.,q)).rg)+bu(S(p-vec2(0.,q)).rg)-4.*h;float n=h+(h-hp)*.991+l*.085;n*=.9965;
/* badan mobil mendorong air ke samping: yang ditinggalkan naik, yang ditempati turun */n+=(elip(u,o.xy)-elip(u,o.zw))*g.z;for(int i=0;i<5;i++){vec2 d=(u-td[i].xy)*${RL}.;n+=td[i].z*exp(-dot(d,d)*7.);}
vec2 e=min(u,1.-u);n*=smoothstep(0.,.06,min(e.x,e.y));if(abs(n)<.0006)n=0.;gl_FragColor=vec4(bk(n),bk(h));}`,{m:{value:null},g:{value:new T.Vector4},o:{value:new T.Vector4},oa:{value:new T.Vector4(0,1,.05,.03)},td:{value:Array.from({length:5},()=>new T.Vector3)}}),
 arah:bh('uniform sampler2D m;'+PK+`float H(vec2 p){return bu(texture2D(m,p).rg);}void main(){const float q=1./${RN}.;float h=H(u),x=H(u+vec2(q,0.))-H(u-vec2(q,0.)),z=H(u+vec2(0.,q))-H(u-vec2(0.,q));gl_FragColor=vec4(clamp(vec2(x,z)*3.4+.5,0.,1.),smoothstep(.055,.17,length(vec2(x,z))*.8+max(0.,h)*.30),clamp(h*.5+.5,0.,1.));}`,{m:{value:null}})};
export const riakT={value:null};
function riak(o){const P=CH.PU,r=o.riak,t=P[3];if(CH.MATI.riak||!r||!r.ada()){if(P[51]>0)P[51]=Math.max(0,P[51]-.04);RK.ada=false;return}
 if(!RK.a){const n={minFilter:T.NearestFilter,magFilter:T.NearestFilter};RK.a=kertas(RN,RN,n);RK.b=kertas(RN,RN,n);RK.n=kertas(RN,RN);riakT.value=RK.n.texture}
 const p=r.p(),dx=RL/RN,cx=Math.round(p.x/dx)*dx,cz=Math.round(p.z/dx)*dx,H=RK.hitung.uniforms;let baru=false;if(!RK.ada||Math.abs(cx-RK.cx)>RL*.5||Math.abs(cz-RK.cz)>RL*.5){baru=true;RK.cx=cx;RK.cz=cz;RK.px=p.x;RK.pz=p.z;RK.t=t;RK.ada=true;kosong(RK.a);kosong(RK.b)}
 let d=Math.min(.05,Math.max(0,t-RK.t));RK.t=t;RK.sisa+=d;let n=Math.min(3,Math.floor(RK.sisa*60+.001));RK.sisa=Math.min(RK.sisa-n/60,1/60);const x0=RK.cx-RL/2,z0=RK.cz-RL/2,gx=(cx-RK.cx)/RL,gz=(cz-RK.cz)/RL;
 if(n>0){RK.cx=cx;RK.cz=cz;const X=cx-RL/2,Z=cz-RL/2,f=r.arah(),di=r.basah(),v=r.v(),hj=P[21];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,mx=(q=>(RK.px+(p.x-RK.px)*q-X)/RL),mz=(q=>(RK.pz+(p.z-RK.pz)*q-Z)/RL);H.m.value=RK.a.texture;H.g.value.set(i?0:gx,i?0:gz,di?.085:0,0);H.o.value.set(mx(a),mz(a),mx(b),mz(b));H.oa.value.set(f.x,f.z,2.1/RL,1.15/RL);
   for(let k=0;k<5;k++){const q=H.td.value[k];if(di&&k<2&&v>3){const s=1.4+Math.random()*1.4,e=(Math.random()-.5)*1.7;q.set(mx(b)-(f.x*s-f.z*e)/RL,mz(b)-(f.z*s+f.x*e)/RL,(Math.random()-.5)*Math.min(.13,v*.007))}else if(di&&k==0)q.set(mx(b),mz(b),Math.sin(t*2.4)*.0032);else if(k>1&&hj>.1&&Math.random()<hj*.8)q.set(Math.random(),Math.random(),-.07-.06*Math.random());else q.set(0,0,0)}
   langkah(RK.hitung,RK.b);const s=RK.a;RK.a=RK.b;RK.b=s}RK.px=p.x;RK.pz=p.z;RK.arah.uniforms.m.value=RK.a.texture;langkah(RK.arah,RK.n)}
 P[48]=RK.cx-RL/2;P[49]=RK.cz-RL/2;P[50]=1/RL;if(!baru)P[51]=Math.min(1,P[51]+.08)}
const isi0=bh('void main(){gl_FragColor=vec4(127./255.,.5,127./255.,.5);}',{});function kosong(k){langkah(isi0,k)}
function langkah(m,ke){kv.material=m;R.setRenderTarget(ke);const a=R.autoClear;R.autoClear=true;R.render(sc,kam);R.autoClear=a}
function buang(){for(const k in L)L[k].dispose();L={};for(const q of[rt,rtL])if(q){q.depthTexture?.dispose();q.dispose()}rt=rtL=null;CH.LAYAR.n.value.z=0;CH.LAYAR.w.value=CH.LAYAR.d.value=null;W0=0}
export function siap(r){R=r}
// program efeknya disusun waktu memuat, supaya tidak tersendat waktu pertama kali nyala
export function hangat(){try{for(const k in M){kv.material=M[k];R.compile(sc,kam)}}catch(e){console.warn(e)}}
// n: 0 mati, 1 bloom saja, 2 semuanya
let pilih=0,skl=1;export const atur=n=>{pilih=n};
// dunia boleh digambar lebih kecil dari layar, lalu dibesarkan dan ditajamkan di langkah terakhir. Diatur sendiri oleh lancar.js menurut kelancaran HP
export const skala=v=>{if(v!==undefined)skl=v;return skl};export const aktif=()=>!!R&&!gagal&&pilih>0&&CH.tingkat()>1;
let D0=false;function siapkan(w,h,e,dl=e>3){if(rt&&w==W0&&h==H0&&e==E0&&dl==D0)return;buang();W0=w;H0=h;E0=e;D0=dl;const dalam=e>3,bikin=()=>{const rt=kertas(w,h,{depthBuffer:true});rt.texture.colorSpace=T.SRGBColorSpace;rt.texture.internalFormat='RGBA8';/* diperlakukan seperti layar: warna diolah di bahan, sama persis */rt.isXRRenderTarget=true;if(dl){rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter}return rt};rt=bikin();if(e>4)rtL=bikin();
 for(let i=0,k=4;i<4;i++,k*=2){L['b'+i]=kertas(w/k,h/k);if(i<3)L['n'+i]=kertas(w/k,h/k)}if(dalam){const n={minFilter:T.NearestFilter,magFilter:T.NearestFilter};L.c0=kertas(w/2,h/2,n);L.c1=kertas(w/2,h/2)}if(e>4){L.g0=kertas(w/2,h/2);L.g1=kertas(w/2,h/2)}
 M.gabung.defines=dalam?{CELAH:'',JB,...(e>4?{PANTUL:''}:{})}:{JB};M.gabung.needsUpdate=true}
const pxl=(m,r)=>m.uniforms.px.value.set(1/r.width,1/r.height);
const hitam=bh('void main(){gl_FragColor=vec4(0.,0.,0.,1.);}',{});let giN=1;
// gambar satu bingkai. Hasilnya di layar
export function gambar(S,cam,o={}){const fk=!gagal&&R?o.fokus:null;if(!fk&&BK){BK.f.dispose();BK.h.dispose();BK=null}if(!aktif()&&!fk){seg('dunia');R.render(S,cam);seg();return}
 const e=pilih>1&&CH.tingkat()>3?CH.tingkat():3,ac=R.autoClear,P=CH.PU,X=CH.MATI;R.getDrawingBufferSize(uk);siapkan(Math.round(uk.x*skl),Math.round(uk.y*skl),e,e>3||!!fk);seg('riak');riak(o);if(e>3){if(!lewat.pantul){if(X.air)PT.pnK.value=0;else{seg('cermin');pantulLaut(S,cam,o)}if(X.kubus)P[46]=0;else{seg('kubus');pantulKubus(S,cam,o)}}}else P[46]=0;if(e>4&&!X.aspal)layarLama(cam,o);else{CH.LAYAR.n.value.z=0;ltV=0}seg('dunia');R.setRenderTarget(rt);R.autoClear=true;const bt=e>3&&CB.tahan();P[29]=1;if(!lewat.dunia)R.render(S,cam);P[29]=0;R.autoClear=false;const sa=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
 // bloom: diperkecil bertahap, lalu dibesarkan lagi sambil dicampur, jadi cahayanya menyebar halus
 let m;if(!X.bloom){seg('bloom');m=M.ambil;m.uniforms.m.value=rt.texture;pxl(m,rt);m.uniforms.kl.value=.10+.05*P[22];langkah(m,L.b0);for(let i=0;i<3;i++){m=M.turun;m.uniforms.m.value=L['b'+i].texture;pxl(m,L['b'+i]);langkah(m,L['b'+(i+1)])}
 for(let i=2;i>=0;i--){m=M.naik;const s=i==2?L.b3:L['n'+(i+1)];m.uniforms.m.value=s.texture;m.uniforms.n.value=L['b'+i].texture;pxl(m,s);m.uniforms.k.value=.62;langkah(m,L['n'+i])}}
 const g=M.gabung.uniforms;if(e>3){seg('celah');m=M.celah;const q=m.uniforms,s=o.surya?.shadow;q.dt.value=rt.depthTexture;q.cw.value=cam.matrixWorld;const pe=cam.projectionMatrix.elements;q.pa.value.set(pe[14]*.5,(pe[10]-1)*.5,0,0);q.pb.value.set(1/pe[0],1/pe[5],pe[8],pe[9]);q.pj.value.set(pe[0],pe[5]/pe[0]);pxl(m,rt);const ad=!!s?.map&&o.surya.castShadow&&sa&&P[14]>0;q.sm.value=ad?s.map.texture:null;if(ad)q.smx.value=s.matrix;else q.smx.value=cam.matrixWorld;/* dua-duanya dimatikan: langkah ini cuma mencatat jaraknya, yang masih dipakai blur gerak dan cahaya pantul */const sr=ad&&!X.sinar,rt2=!X.celah||sr;q.ao.value=X.celah?0:1;q.kb.value.set(P[12]+1,P[13]*.6,0,sr?1:0);if(!lewat.celah){langkah(m,L.c0);if(rt2){m=M.rata;m.uniforms.m.value=L.c0.texture;pxl(m,L.c0);langkah(m,L.c1)}}g.c.value=(rt2?L.c1:L.c0).texture;
  // sinarnya paling kelihatan kalau menghadap matahari, pagi, dan sore
  v3.set(0,0,-1).transformDirection(cam.matrixWorld);const d=clamp(v3.x*P[0]+v3.y*P[1]+v3.z*P[2],0,1);g.sn.value.set(P[16]*P[16],P[17]*P[17],P[18]*P[18],sr?(.05+.30*d*d)*clamp(P[14]*260,.25,1.25)*(1-.6*P[22]):0)}
 if(e>4&&X.gi){if(giN){giN=0;langkah(hitam,L.g1)}g.gi.value=L.g1.texture}else if(e>4&&!lewat.celah){giN=1;seg('pantul');m=M.pantul;const q=m.uniforms,p=M.celah.uniforms;q.m.value=rt.texture;q.dt.value=rt.depthTexture;q.pa.value.copy(p.pa.value);q.pb.value.copy(p.pb.value);q.pj.value.copy(p.pj.value);pxl(m,rt);langkah(m,L.g0);m=M.rataP;m.uniforms.m.value=L.g0.texture;m.uniforms.c.value=g.c.value;pxl(m,L.g0);langkah(m,L.g1);g.gi.value=L.g1.texture}
 udaraPanas(g,cam,o);silau(g,cam);if(e>3)gerak(g,cam,o);
 g.rk.value=rkN;pxl(M.gabung,rt);g.tj.value=.75+1.5*(1-skl);g.m.value=rt.texture;g.b.value=L.n0.texture;g.kb.value=X.bloom?0:.55+.25*P[22];g.wm.value=X.warna?0:P[22];seg('akhir');if(fk)kabur(cam,fk);else langkah(M.gabung,null);if(bt){R.setRenderTarget(null);CB.lapis(R,cam,rt.depthTexture)}seg();R.setRenderTarget(null);R.autoClear=ac;R.shadowMap.autoUpdate=sa;if(!teruji){teruji=1;uji1(S,cam)}else if(teruji<120&&++teruji==120){/* setelah semua efek sempat jalan: kalau GPU-nya mengeluh, balik ke gambar biasa */const e=R.getContext().getError();if(e)matiEfek()}}
// mutu Ultra: gambar bingkai sebelumnya disimpan, supaya aspal bisa memantulkannya
let ltV=0;const mvp=new T.Matrix4,pkL=new T.Vector3;function layarLama(cam,o){cam.updateMatrixWorld();const a=rt;rt=rtL;rtL=a;const Y=CH.LAYAR,q=Y.n.value;Y.w.value=rtL.texture;Y.d.value=rtL.depthTexture;Y.m.value.copy(mvp);q.z=ltV&&o.mobil&&pkL.distanceTo(cam.position)<12?1:0;const pe=cam.projectionMatrix.elements;q.x=pe[14]*.5;q.y=(pe[10]-1)*.5;mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);pkL.copy(cam.position);ltV=1}
// fk: z = jarak titik fokus, dz = panjang benda yang harus tetap tajam, k = kuatnya
let BK=null;function kabur(cam,fk){const w=uk.x,h=uk.y;if(!BK||BK.f.width!=w||BK.f.height!=h){BK?.f.dispose();BK?.h.dispose();BK={f:kertas(w,h),h:kertas(w/2,h/2)}}langkah(M.gabung,BK.f);const pe=cam.projectionMatrix.elements;for(const m of[M.bokeh,M.fokus]){const q=m.uniforms;q.m.value=BK.f.texture;q.dt.value=rt.depthTexture;q.pa.value.set(pe[14]*.5,(pe[10]-1)*.5,0,0);q.fk.value.set(fk.z,fk.dz,fk.k,.024)}M.bokeh.uniforms.as.value=w/h;langkah(M.bokeh,BK.h);M.fokus.uniforms.b.value=BK.h.texture;langkah(M.fokus,null)}
const v3=new T.Vector3;let teruji=0;
// posisi matahari di layar, dan kuatnya silau lensa: siang cerah saja, hilang waktu hujan dan malam
let siL=1;export const lensa=v=>{siL=v};function silau(g,cam){const P=CH.PU,f=g.fl.value;f.z=0;if(CH.MATI.silau)return;const k=siL*(1-P[22])*(1-Math.min(1,P[21]*1.6))*Math.min(1,Math.max(0,P[1]+.02)*12);if(k<.02)return;v3.set(P[0],P[1],P[2]).multiplyScalar(5e3).add(cam.position).project(cam);/* matahari sedikit di luar layar masih menyilaukan */const t=1.42-Math.max(Math.abs(v3.x),Math.abs(v3.y));if(v3.z>=1||t<=0)return;f.set(v3.x*.5+.5,v3.y*.5+.5,k*Math.min(1,t*2.4),.022);g.fw.value.set(1,.62+.32*Math.min(1,P[1]*2.2),.30+.50*Math.min(1,P[1]*2.2))}
const pL=[new T.Vector3,new T.Vector3];
function udaraPanas(g,cam,o){g.tw.value=CH.PU[3]%64;g.as.value=uk.x/uk.y;const h=g.hz.value;h.set(0,0,0,0);for(const p of g.pz.value)p.z=0;const a=o.panas;if(!a||CH.MATI.panas)return;const k=a.sumber(pL);if(k>.03){h.z=k;const e=cam.projectionMatrix.elements[5];pL.forEach((p,i)=>{const d=p.distanceTo(cam.position);v3.copy(p).project(cam);if(v3.z<1&&d>.6)g.pz.value[i].set(v3.x*.5+.5,v3.y*.5+.5,Math.min(.2,(.42+i*.22)*e*.5/d))})}
 const q=a.gurun();if(q>.02){/* tinggi kaki langit di layar */v3.set(0,0,-1).transformDirection(cam.matrixWorld);v3.y=0;v3.normalize().multiplyScalar(4e3).add(cam.position).project(cam);if(v3.z<1&&Math.abs(v3.y)<1.1){h.x=v3.y*.5+.5;h.y=q*.6}}}
// posisi kamera dan benda di bingkai sebelumnya
const kl=new T.Matrix4,ks=new T.Matrix4,kiv=new T.Matrix4,mt1=new T.Matrix4,mt2=new T.Matrix4,sk=new T.Vector3,pk0=new T.Vector3;let adaL=false,gerakMati=false,gAktif=false;const lama=new WeakMap;
try{gerakMati=localStorage.getItem('pn-gerak')=='0'}catch(e){}
let rkN=0;export const tepi=v=>{rkN=v};
export const gerakNyala=()=>gAktif&&aktif()&&pilih>1&&CH.tingkat()>3;
function gerak(g,cam,o){ks.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);kiv.copy(ks).invert();const lompat=pk0.distanceTo(cam.position)>9||!adaL,dt=o.dt||1/60;gAktif=!gerakMati&&!CH.MATI.gerak;g.dt.value=rt.depthTexture;
 if(lompat||!gAktif||!(dt>.0005))g.gk.value.x=0;else{g.vl.value.copy(kl);g.pw.value.multiplyMatrices(kl,kiv);g.ip.value.copy(kiv);/* rana terbuka 55% dari satu bingkai, paling lama setara 1/75 detik */g.gk.value.set(Math.min(.55,.0133/dt),.045,0,0)}
 const Lb=o.gerak?.dekat(JB)||[];for(let i=0;i<JB;i++){const b=Lb[i],I=g.oi.value[i],Q=g.om.value[i];if(!b){I.makeScale(0,0,0);I.elements[12]=9;continue}const m=b[0].matrixWorld;let w=lama.get(b[0]);mt1.copy(m).invert();mt2.makeScale(1/b[1],1/b[2],1/b[3]);I.multiplyMatrices(mt2,mt1);I.elements[13]-=.55;if(!w)lama.set(b[0],w=m.clone());const e=w.elements,f=m.elements;if((e[12]-f[12])**2+(e[13]-f[13])**2+(e[14]-f[14])**2>30)w.copy(m);Q.multiplyMatrices(w,mt1);w.copy(m)}
 // kotak mobil sendiri di layar: cuma di situ contoh blurnya perlu dicek jaraknya
 {const b=Lb[0],q=g.kt.value;q.set(2,2,-1,-1);if(b&&b[0]===o.mobil){let lu=false;for(let i=0;i<8;i++){sk.set(i&1?b[1]:-b[1],(i&2?1:-1)*b[2]+.55*b[2],i&4?b[3]:-b[3]).applyMatrix4(b[0].matrixWorld).applyMatrix4(cam.matrixWorldInverse);if(sk.z>-.3){lu=true;break}sk.applyMatrix4(cam.projectionMatrix);const x=sk.x*.5+.5,y=sk.y*.5+.5;q.x=Math.min(q.x,x);q.y=Math.min(q.y,y);q.z=Math.max(q.z,x);q.w=Math.max(q.w,y)}if(lu)q.set(-1,-1,2,2)}}
 kl.copy(ks);pk0.copy(cam.position);adaL=true}
// sekali saja: hasilnya dibandingkan dengan gambar biasa. Kalau jauh beda, berarti HP ini tidak sanggup, dan efeknya dimatikan selamanya
function uji1(S,cam){try{const g=R.getContext(),w=uk.x,h=uk.y,n=16,a=new Uint8Array(n*n*4),b=new Uint8Array(n*n*4),T4=[[.25,.3],[.5,.45],[.75,.3],[.5,.8]],rt2=c=>{let s=0;for(let i=0;i<c.length;i+=4)s+=c[i]+c[i+1]+c[i+2];return s/(n*n*3)},A=T4.map(([x,y])=>{g.readPixels(x*w|0,y*h|0,n,n,g.RGBA,g.UNSIGNED_BYTE,a);return rt2(a)});R.render(S,cam);let bd=0;T4.forEach(([x,y],i)=>{g.readPixels(x*w|0,y*h|0,n,n,g.RGBA,g.UNSIGNED_BYTE,b);bd=Math.max(bd,Math.abs(rt2(b)-A[i]))});selisih=bd;const er=g.getError();if(bd>95||er&&er!=g.NO_ERROR)matiEfek()}catch(e){console.warn(e)}}
let selisih=0;function matiEfek(){gagal=true;gAktif=false;CH.PU[46]=CH.PU[51]=0;buang();try{localStorage.setItem('pn-efek','0')}catch(e){}}
// ---------- pantulan bidang (planar reflection) ----------
// dunianya digambar sekali lagi dari kamera yang dicerminkan ke permukaan air, lebih kecil, tanpa benda-benda kecil
export const PT={pnR:{value:null},pnM:{value:new T.Matrix4},pnK:{value:0}};
const kc=new T.PerspectiveCamera,BS=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),pl=new T.Plane,cl=new T.Vector4,qv=new T.Vector4,rw=new T.Vector3,ar=new T.Vector3;
export function cermin(S,cam,y,kr,sembunyi=[]){cam.updateMatrixWorld();rw.setFromMatrixPosition(cam.matrixWorld);if(rw.y<y+.02)return false;ar.set(0,0,-1).transformDirection(cam.matrixWorld);const t=v3.copy(rw).add(ar);kc.position.set(rw.x,2*y-rw.y,rw.z);ar.set(0,1,0).transformDirection(cam.matrixWorld);kc.up.set(ar.x,-ar.y,ar.z).negate();kc.lookAt(t.x,2*y-t.y,t.z);kc.far=cam.far;kc.layers.mask=1;kc.updateMatrixWorld();kc.projectionMatrix.copy(cam.projectionMatrix);kr.pnM.value.copy(BS).multiply(kc.projectionMatrix).multiply(kc.matrixWorldInverse);
 // yang di bawah permukaan dipotong
 pl.set(ATAS,-y+.02);pl.applyMatrix4(kc.matrixWorldInverse);cl.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const p=kc.projectionMatrix,e=p.elements;qv.x=(Math.sign(cl.x)+e[8])/e[0];qv.y=(Math.sign(cl.y)+e[9])/e[5];qv.z=-1;qv.w=(1+e[10])/e[14];cl.multiplyScalar(2/cl.dot(qv));e[2]=cl.x;e[6]=cl.y;e[10]=cl.z+1;e[14]=cl.w;kc.projectionMatrixInverse.copy(p).invert();
 const v=sembunyi.map(o=>o.visible),a=R.autoClear,sa=R.shadowMap.autoUpdate,wu=S.matrixWorldAutoUpdate;for(const o of sembunyi)o.visible=false;R.shadowMap.autoUpdate=false;R.autoClear=true;const r=kr.rt;R.setRenderTarget(r);R.render(S,kc);R.setRenderTarget(null);R.autoClear=a;R.shadowMap.autoUpdate=sa;sembunyi.forEach((o,i)=>{o.visible=v[i]});kr.pnR.value=r.texture;return true}
const ATAS=new T.Vector3(0,1,0);
export const kertasCermin=(w,h)=>{const r=kertas(w,h,{depthBuffer:true});r.texture.colorSpace=T.SRGBColorSpace;r.texture.internalFormat='RGBA8';r.isXRRenderTarget=true;return r};
// lantai garasi mengilap: mobilnya kelihatan terbalik di lantai, makin samar ke pinggir
export const PG={pnR:{value:null},pnM:{value:new T.Matrix4},pnK:{value:0},rt:null};
export function lantaiKaca(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{gR:PG.pnR,gM:PG.pnM,gK:PG.pnK});s.vertexShader='varying vec3 vGw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGw=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vGw;uniform sampler2D gR;uniform mat4 gM;uniform float gK;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`#if PN_EF>1
if(gK>0.){vec4 q=gM*vec4(vGw,1.);vec2 p=q.xy/q.w;vec3 c=vec3(0.);for(int i=0;i<5;i++){vec2 o=i<1?vec2(0.):vec2(i<3?float(i)*2.-3.:0.,i<3?0.:float(i)*2.-7.)*.0032;vec3 t=texture2D(gR,p+o).rgb;c+=t*t;}c*=.27;float f=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight=mix(outgoingLight,c,gK*(.20+.55*f*f*f)*smoothstep(4.7,2.2,length(vGw.xz)));}
#endif
#include <opaque_fragment>`)};return m}
export function garasi(GS,cam,lantai){if(CH.tingkat()<2){PG.pnK.value=0;return}R.getDrawingBufferSize(uk);const w=Math.round(uk.x*.5),h=Math.round(uk.y*.5);if(!PG.rt||PG.rt.width!=w||PG.rt.height!=h){PG.rt?.dispose();PG.rt=kertasCermin(w,h)}PG.pnK.value=cermin(GS,cam,0,PG,lantai)?1:0}
// ---------- pantulan bergerak di cat dan kaca mobil ----------
// dunia di sekeliling mobil digambar ke kubus kecil. Satu sisi tiap bingkai, jadi enam bingkai sekali semuanya baru
const kQ=new T.CubeCamera(.4,250,CH.KUBUS[0]);let kQn=0,kQs=0,kQj=3,kQp=0,kL=0,kB=1,kG=2,kQa=false;
function pantulKubus(S,cam,o){const m=o.mobil,P=CH.PU,K=CH.KUBUS;if(!m){P[46]=0;return}if(!m.visible&&P[21]<.05){P[46]=Math.max(0,P[46]-.1);return}if(!kQa){kQa=true;kQ.coordinateSystem=R.coordinateSystem;kQ.updateCoordinateSystem()}
 if(!kQs){if(!kQn){/* satu putaran penuh diambil dari satu tempat */kQj=skl<.8?4:3;kQ.position.copy(m.position);kQ.position.y+=1.15;kQ.updateMatrixWorld()}
  const L=[m,...(o.air?.sembunyi()||[]),...(o.kecil||[])],v=L.map(q=>q.visible),a=R.autoClear,sa=R.shadowMap.autoUpdate;for(const q of L)q.visible=false;R.shadowMap.autoUpdate=false;R.autoClear=true;
  /* langitnya bola raksasa. Dikecilkan sebentar supaya masuk jarak pandang kubus, dan yang jauh di belakangnya tidak ikut digambar */const lg=o.air?.langit?.(),k0=lg?.scale.x,lp=lg?.position.clone();if(lg){lg.scale.setScalar(k0*.026);lg.position.copy(kQ.position)}
  R.setRenderTarget(K[kG],kQn);R.render(S,kQ.children[kQn]);R.setRenderTarget(null);if(lg){lg.scale.setScalar(k0);lg.position.copy(lp)}R.autoClear=a;R.shadowMap.autoUpdate=sa;L.forEach((q,i)=>{q.visible=v[i]})}
 // enam sisi selesai: yang baru jadi tujuan, yang paling lama dipakai ulang buat putaran berikutnya
 if(++kQs>=kQj){kQs=0;if(++kQn==6){kQn=0;kQp++;[kL,kB,kG]=[kB,kG,kL];const g=i=>R.properties.get(K[i].texture).__webglTexture;R.properties.get(CH.LIHATQ).__webglTexture=g(kQp>1?kL:kB);R.properties.get(CH.LIHATQ2).__webglTexture=g(kB)}}
 P[52]=(kQn*kQj+kQs)/(6*kQj);if(kQp)P[46]=Math.min(1,P[46]+.05)}
let pk=0,dekatT=0;
function pantulLaut(S,cam,o){const a=o.air;if(!a)return;if(--dekatT<0){dekatT=20;a.dekat=a.cek(cam.position)}if(!a.dekat){PT.pnK.value=Math.max(0,PT.pnK.value-.1);return}const w=Math.round(W0*.4),h=Math.round(H0*.4);if(!PT.rt||PT.rt.width!=w||PT.rt.height!=h){PT.rt?.dispose();PT.rt=kertasCermin(w,h);pk=0}
 if(pk++%2==1&&cermin(S,cam,.02,PT,a.sembunyi()))PT.pnK.value=Math.min(1,PT.pnK.value+.2)}
export const uji={get rt(){return rt},get L(){return L},get gagal(){return gagal},get selisih(){return selisih},ulang(){teruji=0;gagal=false},M,PT,RK};
