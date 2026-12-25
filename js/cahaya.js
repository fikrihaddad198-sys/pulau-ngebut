// Cahaya: teknik gambar yang berlaku untuk seluruh dunia. ACES filmic, kabut volumetrik, cahaya tepi (fresnel), cahaya tembus (subsurface),
// kaustik air, noise prosedural, normal map dan roughness map tanah, dan bayangan lembut.
// Semuanya ditempelkan ke potongan shader bawaan three.js, jadi tiap bahan ikut tanpa diubah satu-satu.
// EF = tingkatnya: 0 mati, 1 ringan, 2 sedang, 3 bagus (ditambah bloom), 4 paling bagus (ditambah ambient occlusion, sinar kabut, dan pantulan air).
import * as T from 'three';
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,ss=T.MathUtils.smoothstep;
// angka yang dipakai bersama semua bahan. Isinya Float32Array supaya tidak ikut digandakan tiap bahan
// 0 arah matahari + waktu | 1 bayangan awan: geser x z, kuat, skala | 2 warna cahaya tepi + kuat ke arah matahari | 3 kabut: tinggi dasar, 1/tebal, pekat, gumpalan
// 4 warna kabut kena matahari + kuat | 5 kaustik, basah, malam, tembus cahaya | 6 lembut bayangan, normal tanah, cadangan, rincian tanah nyala/mati | 7 nyala, tanda nyala di alfa
export const PU=new Float32Array(32);PU.set([0,1,0,0, 0,0,0,.0012, 0,0,0,0, 0,.05,0,0, 1,.9,.7,0, 0,0,0,0, 1,1,0,1, 1,0,0,0]);
let EF=0,mati=false;try{mati=localStorage.getItem('pn-cahaya')=='0'}catch(e){}
export const tingkat=()=>EF,dimatikan=()=>mati;
// ---------- noise prosedural: satu gambar 256x256 yang bisa disambung. R awan, G garis kaustik, B A arah miring permukaan ----------
function buatNoise(){const N=256,sd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91),kisi=f=>{const g=Float32Array.from({length:f*f},sd);return(x,y)=>{x*=f;y*=f;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10),h=(p,q)=>g[((q%f+f)%f)*f+((p%f+f)%f)];return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b}},fbm=F=>{const L=F.map(kisi);return(x,y)=>{let v=0,a=.5,s=0;for(const f of L){v+=a*f(x,y);s+=a;a*=.52}return v/s}},A=fbm([4,8,16,32,64]),B=fbm([8,16,32,64,128]);
 const a=new Float32Array(N*N),b=new Float32Array(N*N);let a0=9,a1=-9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;a[i]=A(x/N,y/N);b[i]=B(x/N,y/N);a0=Math.min(a0,a[i]);a1=Math.max(a1,a[i])}
 const M=9,tk=Array.from({length:M*M},()=>[sd(),sd()]),d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N*M,v=y/N*M,p=Math.floor(u),q=Math.floor(v);let f1=9,f2=9;for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){const t=tk[((q+m+M)%M)*M+(p+n+M)%M],e=Math.hypot(p+n+t[0]-u,q+m+t[1]-v);if(e<f1){f2=f1;f1=e}else if(e<f2)f2=e}
  const X=b[y*N+(x+1)%N]-b[y*N+(x+N-1)%N],Z=b[((y+1)%N)*N+x]-b[((y+N-1)%N)*N+x];d[i*4]=(a[i]-a0)/(a1-a0)*255;d[i*4+1]=Math.exp(-(f2-f1)*9)*255;d[i*4+2]=clamp(128-X*1500,0,255);d[i*4+3]=clamp(128-Z*1500,0,255)}
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapNearestFilter;t.generateMipmaps=true;t.needsUpdate=true;/* supaya tidak digandakan tiap bahan */t.isTexture=false;return t}
export const NOISE=buatNoise();
for(const k in T.ShaderLib){const u=T.ShaderLib[k].uniforms;if(u){u.pnU={value:PU};u.pnT={value:NOISE}}}
export const pasangUniform=u=>{u.pnU={value:PU};u.pnT={value:NOISE};return u};
// ---------- potongan shader ----------
const C=T.ShaderChunk,ASLI={};
const ubah=(k,L,g)=>{const a=ASLI[k]??=C[k];let s=a;if(g!==undefined)s=g;else for(const[p,q]of L){if(!s.includes(p))throw new Error('potongan shader berubah: '+k);s=s.replace(p,()=>q)}C[k]=s};
const DEK=`#ifndef PN_DEK
#define PN_DEK
uniform vec4 pnU[8];
uniform sampler2D pnT;
float pnE=0.;
float pnKaus(vec2 p,float t){return min(texture2D(pnT,p*.082+vec2(t*.019,t*.011)).g,texture2D(pnT,p.yx*.071-vec2(t*.015,-t*.02)).g);}
#endif
`;
// di mutu Ringan dan Sedang kabutnya dihitung per titik (jauh lebih ringan). Laut tetap per piksel karena segitiganya raksasa
const KBV=`#ifdef USE_FOG
#ifdef PN_KBT
{float L=length(mvPosition.xyz);vec3 w=mvPosition.xyz*mat3(viewMatrix);float q=clamp(w.y*pnU[3].y,-30.,30.),e=abs(q)>.002?(1.-exp(-q))/q:1.,u=pnU[3].z*exp(-max(cameraPosition.y-pnU[3].x,-12.)*pnU[3].y)*e*L,m=max(dot(w/max(L,.01),pnU[0].xyz),0.);m*=m;vFogP=vec3(-mvPosition.z,.9*(1.-exp(-u)),m*m*m*pnU[4].w);}
#else
vFogP=mvPosition.xyz;
#endif
#endif`,KBD=`#if PN_EF<3&&!defined(PN_LAUT)
#define PN_KBT
#endif
`;
const KBT=`#ifdef USE_FOG
{
#ifdef PN_KBT
float pnD=vFogP.x;
#else
float pnD=-vFogP.z;
#endif
#ifdef FOG_EXP2
float fogFactor=1.-exp(-fogDensity*fogDensity*pnD*pnD);
#else
float fogFactor=smoothstep(fogNear,fogFar,pnD);
#endif
vec3 pnC=fogColor;
// kabut volumetrik: makin rendah makin pekat, dijumlah sepanjang garis pandang, dan menyala ke arah matahari
#ifdef PN_KBT
fogFactor=1.-(1.-fogFactor)*(1.-vFogP.y);pnC=mix(pnC,pnU[4].rgb,vFogP.z);
#else
if(pnU[3].z>0.){float L=length(vFogP);vec3 w=vFogP*mat3(viewMatrix);float q=clamp(w.y*pnU[3].y,-30.,30.),e=abs(q)>.002?(1.-exp(-q))/q:1.,u=pnU[3].z*exp(-max(cameraPosition.y-pnU[3].x,-12.)*pnU[3].y)*e*L;
#if PN_EF>2
vec2 pq=cameraPosition.xz+w.xz*min(1.,90./L);u*=mix(1.,texture2D(pnT,pq*.0052+pnU[0].w*vec2(.0045,.0021)).r*2.1,pnU[3].w);
#endif
fogFactor=1.-(1.-fogFactor)*(1.-.9*(1.-exp(-u)));float m=max(dot(w/L,pnU[0].xyz),0.);m*=m;pnC=mix(pnC,pnU[4].rgb,m*m*m*pnU[4].w);}
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,pnC,fogFactor);
#if PN_EF>1&&defined(OPAQUE)
gl_FragColor.a=mix(gl_FragColor.a,1.,fogFactor);
#endif
}
#endif`;
const BYG=n=>`
// bayangan lembut: titik contohnya melingkar dan diputar tiap piksel, pinggirnya makin kabur kalau bendanya makin jauh dari lantainya
float pnByg(sampler2D m,vec2 z,vec3 c){float a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),b=0.,n=0.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 k=vec2(1./116.);
for(int i=0;i<4;i++){float t=float(i)*1.5708;float d=unpackRGBAToDepth(texture2D(m,c.xy+r*vec2(cos(t),sin(t))*(i<2?.55:.28)*k));if(d<c.z){b+=d;n+=1.;}}
float j=clamp(n>0.?(c.z-b/n)*400.*.06:0.,.07,.62)*pnU[6].x;float s=0.;for(int i=0;i<${n};i++){float f=float(i),q=sqrt((f+.5)/${n}.),t=f*2.39996;s+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+r*vec2(cos(t),sin(t))*q*j*k)));}
vec2 e=min(c.xy,1.-c.xy);return mix(1.,s/${n}.,smoothstep(0.,.045,min(e.x,e.y)));}
`;
function susun(){const e='#define PN_EF '+EF+'\n';ubah('common',0,e+ASLI_('common'));if(!EF){for(const k of['dithering_pars_fragment','fog_pars_vertex','fog_vertex','fog_pars_fragment','fog_fragment','lights_fragment_begin','lights_fragment_end','opaque_fragment','emissivemap_fragment','normal_fragment_begin','normal_fragment_maps','roughnessmap_fragment','shadowmap_pars_fragment'])C[k]=ASLI_(k);return}
 ubah('dithering_pars_fragment',0,DEK+ASLI_('dithering_pars_fragment'));
 ubah('fog_pars_vertex',0,KBD+'#ifdef USE_FOG\nvarying vec3 vFogP;\n#ifdef PN_KBT\nuniform vec4 pnU[8];\n#endif\n#endif\n');ubah('fog_vertex',0,KBV);
 ubah('fog_pars_fragment',0,DEK+KBD+ASLI_('fog_pars_fragment').replace('varying float vFogDepth;','varying vec3 vFogP;'));ubah('fog_fragment',0,KBT);
 // posisi dunia tiap piksel, lalu normal dan warna tanah atau aspal
 ubah('normal_fragment_begin',0,'#define PN_W\nvec3 pnW=cameraPosition-vViewPosition*mat3(viewMatrix);\n'+ASLI_('normal_fragment_begin'));
 ubah('normal_fragment_maps',0,ASLI_('normal_fragment_maps')+`
#if PN_EF>1&&defined(PN_TANAH)
if(pnU[6].w>.5){float d=vViewPosition.z,j=1.-smoothstep(18.,120.,d),h=1.-smoothstep(90.,420.,d);vec4 a=texture2D(pnT,pnW.xz*.093),b=texture2D(pnT,pnW.zx*.017+.31);vec2 g=((a.ba-.5)*1.5*j+(b.ba-.5)*1.3*h)*pnU[6].y;normal=normalize(normal+viewMatrix[0].xyz*g.x+viewMatrix[2].xyz*g.y);
#if PN_EF>2
diffuseColor.rgb*=mix(1.,.72+.56*texture2D(pnT,pnW.xz*.0031+.17).r,.75);
#else
diffuseColor.rgb*=.84+.32*b.r;
#endif
diffuseColor.rgb*=1.+(.40*a.r-.20)*j*.8;}
#endif
#if PN_EF>1&&defined(PN_ASPAL)
if(pnU[6].w>.5){float d=vViewPosition.z,j=1.-smoothstep(9.,60.,d);vec4 a=texture2D(pnT,pnW.xz*.47),b=texture2D(pnT,pnW.zx*.041+.2);float r=pnU[5].y;/* genangan air waktu hujan */float gn=r*smoothstep(.60,.70,b.r+.12*a.r-.06)*smoothstep(.97,.995,dot(normal,viewMatrix[1].xyz));
vec2 g=(a.ba-.5)*.62*j*(1.-gn)*(1.-.75*r)*pnU[6].y;if(gn>.01){float t=pnU[0].w;vec2 q=(texture2D(pnT,pnW.xz*.21+vec2(t*.05,-t*.04)).ba+texture2D(pnT,pnW.zx*.17-vec2(t*.045,t*.03)).ba-1.)*.03*j;g+=q*gn;}
normal=normalize(normal+viewMatrix[0].xyz*g.x+viewMatrix[2].xyz*g.y);roughnessFactor=clamp(roughnessFactor*mix(1.,.74+.5*b.r+.2*(a.r-.5)*j,.9),.05,1.);roughnessFactor=mix(roughnessFactor,.045,gn);diffuseColor.rgb*=vec3(1.07,1.,.90)*mix(1.,.80+.40*b.r,.7)*mix(1.,.5,gn);}
#endif`);
 ubah('emissivemap_fragment',0,ASLI_('emissivemap_fragment')+'\npnE=min(1.,dot(totalEmissiveRadiance,vec3(.34))*pnU[7].x);\n');
 ubah('lights_fragment_begin',[['vec3 geometryPosition = - vViewPosition;',`#ifndef PN_W
vec3 pnW=cameraPosition-vViewPosition*mat3(viewMatrix);
#endif
float pnS=1.,pnA=1.;
#if PN_EF>1
if(pnU[1].z>0.)pnA=1.-pnU[1].z*smoothstep(.45,.68,texture2D(pnT,(pnW.xz-pnU[0].xz/max(.2,pnU[0].y)*pnW.y)*pnU[1].w+pnU[1].xy).r);
if(pnW.y<-.03&&pnU[5].x>0.)pnA*=.8+pnU[5].x*3.4*pnKaus(pnW.xz,pnU[0].w)*exp(pnW.y*.22);
#endif
vec3 geometryPosition = - vViewPosition;`],['getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=pnA;'],
  ['directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;','pnS=(directLight.visible&&receiveShadow)?getShadow(directionalShadowMap[ i ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[ i ]):1.;directLight.color*=pnS;']]);
 ubah('lights_fragment_end',0,ASLI_('lights_fragment_end')+`
#ifdef PN_RIM
{vec3 v=geometryViewDir*mat3(viewMatrix),n=geometryNormal*mat3(viewMatrix);float f=1.-saturate(dot(n,v)),b=saturate(dot(v,-pnU[0].xyz));f*=f*f;reflectedLight.indirectDiffuse+=pnU[2].rgb*f*(.3+.7*saturate(n.y*.7+.45))*(1.+pnU[2].w*b*b)*mix(vec3(.55),material.diffuseColor,.6)*float(PN_RIM);}
#endif
#if defined(PN_LAUT)&&NUM_DIR_LIGHTS>0&&PN_EF>1
{vec3 l=directionalLights[0].direction,v=geometryViewDir*mat3(viewMatrix),n=geometryNormal*mat3(viewMatrix);float b=saturate(dot(v,-normalize(vec3(pnU[0].x,.12,pnU[0].z)))),k=saturate((1.-n.y)*9.);reflectedLight.directDiffuse+=directionalLights[0].color*pnA*pnU[5].w*vec3(.02,.34,.30)*(b*b*b*k*.9+k*.10);}
#endif
#if defined(PN_SSS)&&NUM_DIR_LIGHTS>0
{vec3 l=directionalLights[0].direction;float b=saturate(dot(geometryViewDir,-normalize(l+geometryNormal*.4))),w=saturate(dot(geometryNormal,l)*-.6+.4);reflectedLight.directDiffuse+=directionalLights[0].color*pnA*pnU[5].w*float(PN_SSS)*(b*b*b*1.5+w*.35)*mix(.35,1.,pnS)*RECIPROCAL_PI*material.diffuseColor*min(vec3(1.),material.diffuseColor*1.9+.12)*vec3(PN_SSSW);}
#endif`);
 // tanda benda yang menyala ditaruh di saluran alfa: 1 = biasa, makin kecil makin menyala. Dipakai bloom
 ubah('opaque_fragment',0,ASLI_('opaque_fragment')+`
#ifdef PN_NYALA
pnE=float(PN_NYALA)*mix(.35,1.,pnU[5].z)*pnU[7].x;
#endif
#if defined(OPAQUE)&&PN_EF>1
gl_FragColor.a=1.-min(1.,pnE)*pnU[7].y;
#endif`);
 {const a=ASLI_('shadowmap_pars_fragment'),i=a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),j=a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'),g=a.indexOf('float getShadow(');if(i<0||j<0||g<0)throw new Error('potongan shader berubah: bayangan');ubah('shadowmap_pars_fragment',0,EF<3?a:a.slice(0,g)+BYG(11)+'\n\t'+a.slice(g,i)+'#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n\t\t\tshadow=pnByg(shadowMap,shadowMapSize,shadowCoord.xyz);\n\t\t'+a.slice(j))}}
const ASLI_=k=>ASLI[k]??=C[k];
// ACES filmic bawaan menggeser kuning jadi kehijauan dan memudarkan warna. Hasilnya dicampur dengan versi yang menjaga warna aslinya, supaya tetap ceria
ubah('tonemapping_pars_fragment',[['color *= toneMappingExposure / 0.6;','color=max(vec3(0.),mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,1.22))*toneMappingExposure/.6;float pnl=max(1e-4,dot(color,vec3(.2126,.7152,.0722)));vec3 pnb=color*(RRTAndODTFit(vec3(pnl)).x/pnl);'],['color = ACESOutputMat * color;\n\treturn saturate( color );','color = ACESOutputMat * color;\n\treturn saturate(mix(color,pnb,.5));']]);
// tingkatnya ikut jadi kunci program, supaya bahan disusun ulang waktu tingkatnya diganti
T.Material.prototype.customProgramCacheKey=function(){return EF+this.onBeforeCompile.toString()};
export const kunci=k=>k+'e'+EF;
export function aturTingkat(n){n=mati?0:clamp(n|0,0,4);if(n===EF&&susun.sudah)return false;EF=n;susun.sudah=1;susun();return true}
export function matikan(){mati=true;try{localStorage.setItem('pn-cahaya','0')}catch(e){}return aturTingkat(0)}
// ---------- penanda bahan ----------
export const def=(m,o)=>{m.defines={...(m.defines||{}),...o};m.needsUpdate=true;return m},f2=v=>v.toFixed(2);
export const tepi=(m,k=1)=>def(m,{PN_RIM:f2(k)}),tembus=(m,k=1,w='1.,1.,1.')=>def(m,{PN_SSS:f2(k),PN_SSSW:w}),tanahkan=m=>def(m,{PN_TANAH:''}),aspalkan=m=>def(m,{PN_ASPAL:''}),nyalakan=(m,k=1)=>def(m,{PN_NYALA:f2(k)}),samakan=(k,m)=>{if(m.defines)k.defines={...(k.defines||{}),...m.defines};return k};
// ---------- nilai per bingkai ----------
const c1=new T.Color,c2=new T.Color,SKY1=new T.Color('#a9d4ff'),SKY2=new T.Color('#ffb48a'),SKY3=new T.Color('#7f9dff'),K1=new T.Color('#fff4da'),K2=new T.Color('#ffb36e'),K3=new T.Color('#93a9e6');
// o = keadaan langit dari dunia.js: arah matahari, malam, senja, hujan, salju, jam
export function perbarui(t,o){const P=PU,m=o.malam,s=o.senja,h=o.hujan,pagi=ss(o.jam,.13,.2)*(1-ss(o.jam,.27,.36)),dg=ss(o.surya.y,.05,.3);P[0]=o.surya.x;P[1]=o.surya.y;P[2]=o.surya.z;P[3]=t%4096;
 P[4]=t*.0011%1;P[5]=t*.0005%1;P[6]=.40*(1-m)*(1-h)*(1-.5*s);P[7]=.00135;if(!rinci)P[6]=0;
 c1.copy(SKY1).lerp(SKY2,s).lerp(SKY3,m);const rk=lerp(.62,.40,m)*(1-.35*h);P[8]=c1.r*rk;P[9]=c1.g*rk;P[10]=c1.b*rk;P[11]=2.2*(1-m)*(1-h)*dg;
 // tebal kabut: pagi paling tebal dan menempel di tanah, siang tipis
 P[12]+=(o.y-P[12])*Math.min(1,o.dt*.8);P[13]=1/lerp(lerp(24,8,pagi),30,h);P[14]=(.0006+.0085*pagi*(1-h)+.0011*s*(1-pagi)+.0010*m+.0015*h+.0005*o.salju);P[15]=.55*(1-h);
 c2.copy(K1).lerp(K2,Math.max(s,pagi*.55)).lerp(K3,m);c2.getRGB(TMP,T.SRGBColorSpace);P[16]=TMP.r;P[17]=TMP.g;P[18]=TMP.b;P[19]=(.45+.35*Math.max(s,pagi))*(1-.7*m)*(1-.85*h);
 P[20]=(1-m*.75)*(1-h*.6);P[21]=h;P[22]=m;P[23]=.95;P[24]=1;P[25]=1;P[27]=rinci?1:0;P[28]=1}
const TMP={r:0,g:0,b:0};
// rincian tanah, kaustik, dan bayangan awan bisa dimatikan tanpa menyusun ulang bahan. Dipakai mutu Otomatis waktu turun ke Ringan
let rinci=true;export const aturRinci=b=>{rinci=b};
// ruangan lain (garasi, Jalan Pelangi, kokpit): tanpa awan, kabut, kaustik, dan basah
export function polos(rim=.5){const P=PU;P[6]=0;P[14]=0;P[20]=P[21]=0;P[8]=P[9]=P[10]=rim;P[11]=0;P[23]=0}
