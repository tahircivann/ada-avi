import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const PI=Math.PI,TAU=2*PI;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const color=c=>new T.Color(c);
const geoCache=new Map();
const geo=(key,fn)=>{if(!geoCache.has(key))geoCache.set(key,fn());return geoCache.get(key)};
const make=(g,m)=>new T.Mesh(g,m);
const group=(par,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);par.add(a);return a};
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
const rndSeed=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const litMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,flatShading:true});
const matte=new T.MeshBasicMaterial({vertexColors:true});
function batch(parent,material=litMat,shadow=true){
 let list=[];
 function put(g,c,x,y,z,sx=1,sy=1,sz=1,rot=null){
  let a=g.index?g.toNonIndexed():g.clone();
  if(!a.attributes.normal)a.computeVertexNormals();
  for(let key in a.attributes)if(key!=='position'&&key!=='normal')a.deleteAttribute(key);
  a.scale(sx,sy,sz);
  if(rot){if(rot.isQuaternion)a.applyQuaternion(rot);else a.rotateX(rot[0]).rotateZ(rot[2]).rotateY(rot[1])}
  a.translate(x,y,z);
  const c0=color(c),t=new Float32Array(a.attributes.position.count*3);
  for(let i=0;i<t.length;i+=3){t[i]=c0.r;t[i+1]=c0.g;t[i+2]=c0.b}
  a.setAttribute('color',new T.BufferAttribute(t,3));list.push(a);
 }
 const box=(x,y,z,w,h,d,c,rot=null,r=0)=>r?put(geo([w,h,d,r].join('|'),()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z,1,1,1,rot):put(geo('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,rot);
 const ball=(x,y,z,rx,ry,rz,c,rot=null,detail=0)=>put(geo('ball'+detail,()=>new T.DodecahedronGeometry(1,detail)),c,x,y,z,rx,ry,rz,rot);
 const cone=(x,y,z,hi,lo,h,c,k=10,rot=null)=>put(geo('c'+[hi,lo,k],()=>new T.CylinderGeometry(hi,lo,1,k)),c,x,y,z,1,h,1,rot);
 const rod=(a,b,w,c,k=7,w1=w)=>{const d=b.clone().sub(a);cone((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w1,w,d.length(),c,k,new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()))};
 const tris=(vertices,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(t=>t.toArray()),3));put(g,c,0,0,0)};
 const finish=()=>{if(!list.length)return null;const item=make(mergeGeometries(list),material);item.castShadow=item.receiveShadow=shadow;parent.add(item);list.forEach(g=>g.dispose());list=[];return item};
 return {box,ball,rod,cone,tris,put,finish};
}
function blobTexture(){
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'rgba(9,53,55,0.65)');g.addColorStop(.4,'rgba(12,66,54,0.43)');g.addColorStop(1,'rgba(8,76,45,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
let shadowmap;
function shadow(group,x,y,z,rx,rz,opacity=.56){
 const mesh=make(geo('plane',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map:shadowmap??=blobTexture(),transparent:true,opacity,depthWrite:false}));
 mesh.rotation.x=-PI/2;mesh.position.set(x,y,z);mesh.scale.set(2*rx,2*rz,1);group.add(mesh);return mesh;
}
function pine(b,x,z,h,index=0){
 b.cone(x,h*.22,z,h*.054,h*.077,h*.44,'#945533',7);
 const colors=[['#095745','#0d8061','#39aa70'],['#226532','#439635','#81bf3b'],['#195848','#24835a','#52b375']][index%3];
 for(let k=0;k<3;k++)b.cone(x,(.44+k*.182)*h,z,.002,(.31-k*.047)*h,.475*h,colors[k],8,[0,k*.425,0]);
}
function crate(b,x,y,z,w,h,d){
 b.box(x,y+h/2,z,w,h,d,'#cb7e42',null,.032);
 b.box(x,y+h*.51,z,w+.01,h*.104,d+.01,'#e5a464');
 b.box(x,y+h+.006,z,w*.23,.013,d,'#ffe0a2');
 b.box(x,y+h*.775,z+d*.503,w*.23,h*.45,.011,'#f3c078');
 b.box(x+w*.501,y+h*.686,z-.095,.011,h*.285,d*.36,'#fffae5');
 for(let k=0;k<4;k++)b.box(x+w*.514,y+h*.69,z-.166+k*.045,.015,h*.15,k%2?.012:.02,'#543b2b');
}
function scenarioBase(b,root,m,n,mode,seed){
 const W=n+.55,H=m+.55;
 if(mode<3){
  b.box(0,-.055,0,W,.19,H,mode===1?'#152d46':'#425d75',null,.082);
  b.box(0,.024,0,W-.08,.085,H-.08,mode===1?'#325578':'#9db2bc',null,.039);
  b.box(0,.068,0,n+.05,.028,m+.05,mode===1?'#11223e':'#415674');
  for(const s of [-1,1]){
   const h=m*.5+.132,w=n*.5+.138;
   b.box(0,.068,s*h,n,.018,.112,mode===1?'#38bace':'#2e4454');
   b.box(s*w,.068,0,.112,.018,m,mode===1?'#52cff0':'#2e4454');
   for(let z=0;z<m*4;z++)b.box(s*w,.082,(z+.5)/4-m*.5,.165,.011,.078,mode===1?'#7ce4ea':'#ffc63d',[0,-.6,0]);
   for(let x=0;x<n*4;x++)b.box((x+.5)/4-n*.5,.082,s*h,.078,.011,.165,mode===1?'#7ce4ea':'#ffc63d',[0,.6,0]);
   for(let q of [-1,1])b.cone(s*w,.09,q*h,.044,.052,.044,mode===1?'#b4d7e4':'#485768',7);
  }
  if(mode===1){
   for(let i=0;i<6;i++)b.box(-n*.5+.26+i*.17,.118,m*.5+.133,.11,.08,.096,i<3?'#3cecb8':'#0a3649',null,.017);
  }else if(n>4){
   for(let s of [-1,1]){
    let x=s*(n*.5+.94),z=-s*.12;
    for(let k=-2;k<=2;k++)b.box(x,.065,z+k*.17,.87,.093,.119,'#b67b50');
    crate(b,x,.12,z,.69,.34,.75);
    if(s===1)crate(b,x+.05,.47,z-.12,.55,.49,.48);
   }
  }
 }else{
  b.box(0,-.05,0,n+.14,.12,m+.14,'#916843',null,.05);
  b.box(0,.011,0,n+.05,.03,m+.05,'#b99558');
  for(let i=0;i<40;i++){
   const k=i%2===0?1:-1,r=seed()*.11+.049;
   const x=i<20?k*(n/2+.63+seed()*1.36):(seed()-.5)*(n+2),z=i>=20?k*(m/2+.62+seed()):m*(seed()-.5);
   b.ball(x,.006,z,r,r*.75,r*.79,i%3?'#c2af83':'#a38b73');
   if(i%4===0)for(let j=0;j<3;j++)b.cone(x+.19+.07*j,.062,z+.06*j,.001,.038,.16,'#c7aa56',4,[.15,0,.15*(j-1)]);
  }
 }
}
function scenarioTile(b,scene,mode,on,x,z,i,seed,decor){
 if(mode===1){
  const c=on?'#fbffff':'#274665';
  b.box(x,on?.183:.116,z,.96,on?.279:.105,.96,on?'#69cdd7':'#162f50',null,.045);
  b.box(x,on?.309:.167,z,.922,.041,.922,c,null,.018);
  if(!on)for(let a of [-1,1])for(let s of [-1,1])b.box(x+a*.35,.193,z+s*.35,.031,.009,.031,'#5b7f95');
 }else if(mode===2){
  b.box(x,.203,z,.98,.249,.98,on?'#65bfd8':'#7a8485',null,.022);
  if(on){
   for(let a of [-1,1])for(let s of [-1,1])b.cone(x+a*.401,.329,z+s*.401,.018,.021,.01,'#348fad',6);
  }else{
   const block=group(scene,x,.332,z),u=batch(block);
   for(let a=-2;a<=2;a++)u.box(0,.038,a*.164,.86,.075,.132,'#87512e');
   if(i%4===2){crate(u,.002,.081,-.17,.77,.353,.349);crate(u,.002,.081,.217,.782,.318,.362)}
   else crate(u,0,.081,0,.79,.38+.115*(i%3),.766);
   u.finish();decor[i]=block;
  }
 }else{
  if(!on){
   b.box(x,.04,z,.985,.074,.985,seed()>.5?'#e7c084':'#eec584',null,.029);
   for(let j=0;j<7;j++){
    const a=seed()*.795-.398,d=seed()*.795-.398;
    b.box(x+a,.081,z+d,.051,.011,.028,'#c79f6a');
   }
  }else{
   b.box(x,.162,z,.99,.31,.99,'#8e6531',null,.048);
   b.box(x,.265,z,.992,.13,.992,seed()>.42?'#89b649':'#a1c653',null,.055);
   const land=group(scene,x,ground,z),u=batch(land);
   pine(u,.135,-.128,.65+.529*seed(),i);
   if(i%3!==0)pine(u,-.201,.14,.53+seed()*.168,i+1);
   shadow(land,.035,.01,0,.443,.39,.79);
   u.finish();decor[i]=land;
   for(let j=0;j<4;j++)b.ball(x-.277+seed()*.15,ground+.046,z-.258+seed()*.083,.071,.089,.073,j%2?'#629b41':'#428132');
  }
 }
}

function waterMaterial(){
 return new T.ShaderMaterial({uniforms:{theme:{value:0},time:{value:0},dims:{value:new T.Vector2()},coast:{value:null},grid:{value:1}},
 vertexShader:`varying vec3 wp;
 void main(){vec4 world=modelMatrix*vec4(position,1.);wp=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`
 uniform float time;
 uniform int theme;
 uniform vec2 dims;
 uniform float grid;
 uniform sampler2D coast;
 varying vec3 wp;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
 void main(){
 vec2 p=wp.xz;
 if(theme==1||theme==2){
  vec2 dotGrid=abs(fract(p)-.5);
  float mask=1.-smoothstep(.002,.016,min(dotGrid.x,dotGrid.y));
  float radial=smoothstep(1.,9.,length(p));
  vec3 bg=theme==1?mix(vec3(.12,.38,.53),vec3(.044,.109,.213),radial):mix(vec3(.49,.659,.73),vec3(.27,.44,.535),radial);
  bg+=vec3(.12,.14,.16)*mask*.32;
  bg+=(1.-smoothstep(.015,.044,length(dotGrid)))*.12;
  float edge=max(abs(p.x-.079)-dims.x*.5,abs(p.y+.036)-dims.y*.5);
  bg*=.65+.35*smoothstep(.15,.55,edge);
  gl_FragColor=vec4(bg,1.);return;
 }
 if(theme==3){
  float t=noise(p*.87)+.46*noise(p*2.7)+.21*noise(p*5.8);
  vec3 dry=mix(vec3(.70,.545,.33),vec3(.975,.817,.55),.66*t);
  float edge=max(abs(p.x)-dims.x*.5,abs(p.y)-dims.y*.5);
  dry*=.85+.15*smoothstep(.00,.3,edge);
  gl_FragColor=vec4(dry,1.);return;
 }
 vec2 k=p+dims*.5;
 float shore=texture2D(coast,(k+2.5)/(dims+5.)).r*2.5;
 float t=time;
 float swell=noise(vec2(p.x*1.1,p.y*1.5)+vec2(.21,-.12)*t);
 float light=noise(p*.43-t*.04);
 float shimmer=noise(p*vec2(3.1,5.6)+vec2(.18,.37)*t);
 vec2 z=abs(p)-dims*.5;
 float edge=max(z.x,z.y);
 float farSea=smoothstep(-1.6,4.0,edge+.72*swell);
 vec3 c=mix(vec3(.035,.555,.79),vec3(.025,.769,.842),.35+.47*light+.20*swell-.37*farSea);
 c+=vec3(.08,.063,.034)*(light+swell-.5);
 c=mix(c,vec3(.20,.863,.84),.81*(1.-smoothstep(.0,1.6,shore+.2*swell)));
 vec2 pc=p*vec2(3.4,4.1);
 pc+=vec2(noise(pc*.79+t*.18),noise(.86*pc-t*.12))*.95;
 float ripple=noise(pc+vec2(.1*t,.07*t))+.24*noise(pc*1.5-t*.14);
 float curve=(1.-smoothstep(.015,.083,abs(ripple-.65)))*(.3+swell);
 c+=vec3(.12,.076,.067)*curve*(1.-.77*farSea)*(.25+.75*light);
 c+=.038*(shimmer-.32);
 float d=shore+(shimmer-.43)*.078+(swell-.5)*.084;
 c=mix(c,vec3(.025,.59,.63),.65*(1.-smoothstep(.02,.17,shore)));
 float line=abs(d-.108-.026*sin(t*2.+4.*p.y));
 float foam=(1.-smoothstep(.008,.045,line))*.86;
 foam+=.6*(1.-smoothstep(.006,.026,abs(d-.20-.028*sin(t*2.+3.*p.x))))*smoothstep(.3,.57,shimmer);
 c=mix(c,vec3(.836,1.,.98),foam);
 vec2 gd=abs(fract(k+.5)-.5);
 float l=min(gd.x,gd.y);
 float w=fwidth(l);
 float lines=1.-smoothstep(.003,.006+w*.65,l);
 float boundary=1.-smoothstep(.003,.021,abs(edge));
 float dots=1.-smoothstep(.011,.026,length(gd));
 float on=(1.-smoothstep(.0,.02,edge))*grid;
 c=mix(c,vec3(.88,1.,1.),on*max(max(lines*.53,dots*.69),boundary*.68));
 gl_FragColor=vec4(c,1.);
 }`});
}
function coast(grid,m,n){
 const w=(n+5)*32,h=(m+5)*32;
 const buf=new Uint8Array(w*h).fill(255);
 grid.forEach((row,r)=>Array.from(row,(s,c)=>{
  if(s!=='1')return;
  const X=(c+3)*32,Y=(r+3)*32;
  for(let y=Math.max(0,Y-97);y<Math.min(h,Y+97);y++)for(let x=Math.max(0,X-97);x<Math.min(w,X+97);x++){
    const dx=Math.max(0,Math.abs(x+.5-X)-11.15),dz=Math.max(0,Math.abs(y+.5-Y)-11.15);
    const d=Math.max(0,Math.sqrt(dx*dx+dz*dz)-5.2)*255/80;
    const i=y*w+x;if(d<buf[i])buf[i]=d;
  }
 }));
 const tex=new T.DataTexture(buf,w,h,T.RedFormat);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
function loop(x,z,adj,inset,r){
 const xl=x-.5+(adj[2]?.001:inset),xr=x+.5-(adj[0]?.001:inset),zt=z-.5+(adj[3]?.001:inset),zb=z+.5-(adj[1]?.001:inset);
 const res=[];
 for(let j=0;j<4;j++){
  const radius=adj[j]||adj[(j+1)%4]?Math.min(.025,r):r;
  const X=(j===0||j===3)?xr-radius:xl+radius,Z=j<2?zb-radius:zt+radius;
  for(let p=0;p<=3;p++){let angle=(j+p/3)*PI*.5;res.push([X+Math.cos(angle)*radius,Z+Math.sin(angle)*radius])}
 }
 return res;
}
function platform(b,x,z,adj,layers,top){
 let prev=null;
 layers.forEach(([height,inset,r,col])=>{
  const pts=loop(x,z,adj,inset,r).map(([a,d])=>v(a,height,d));
  if(prev){
    const ts=[];
    for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;ts.push(prev[i],pts[i],pts[j],prev[i],pts[j],prev[j])}
    b.tris(ts,col);
  }
  prev=pts;
 });
 const ts=[];
 for(let j=0;j<prev.length;j++)ts.push(v(x,prev[0].y,z),prev[(j+1)%prev.length],prev[j]);
 b.tris(ts,top);
}
const ground=.33;
function palm(b,root,x,y,z,sz,phase,rnd){
 const at=(a,h,c)=>v(x+a*sz,y+h*sz,z+c*sz);
 shadow(root,x,y+.012,z,.29*sz,.24*sz);
 let prev=at(0,-.015,0);
 const lean=.135*Math.cos(phase),lz=.11*Math.sin(phase);
 for(let k=1;k<=7;k++){
  const pt=at(lean*Math.sin(k*.24),k*.112,lz*k/7);
  b.rod(prev,pt,.081-.004*k,k%2?'#aa572f':'#c77d3d',7,.077-.005*k);prev=pt;
 }
 const tip=prev;
 for(let j=0;j<10;j++){
  const a=phase+2.4*j,dx=Math.cos(a),dz=Math.sin(a),s=sz*(.90+rnd()*.24);
  const f=(dist,height,side=0)=>tip.clone().add(v(dx*dist-dz*side,height,dz*dist+dx*side).multiplyScalar(s));
  const up=j>5?.19:0;
  let C=[f(-.03,0),f(.17,.14+up*.4),f(.34,.119+up*.8),f(.48,.04+up),f(.60,-.12+up*1.55)];
  const green=['#129540','#34b536','#058952','#56bc21','#1aaf37','#65cc30','#a7d934','#87d227','#41c12c','#9ad629'][j];
  for(let sign of [1,-1]){
   const E=[C[0],f(.17,.08+up*.4,sign*.096),f(.34,.05+up*.8,sign*.114),f(.48,-.02+up,sign*.08),C[4]];
   const ts=[];
   for(let k=0;k<4;k++){
    const mid=E[k].clone().lerp(E[k+1],.82);
    const slit=C[k].clone().lerp(C[k+1],.72).lerp(mid,.44);
    ts.push(C[k],E[k],mid,C[k],mid,slit,slit,E[k+1],C[k+1],slit,C[k+1],C[k]);
   }
   if(sign<0)ts.reverse();
   b.tris(ts,green);
   b.tris(ts.slice().reverse(),color(green).multiplyScalar(.69));
  }
 }
 for(let j=0;j<3;j++){const a=j*2.094+1;b.ball(tip.x+.077*sz*Math.cos(a),tip.y-.046,tip.z+.077*sz*Math.sin(a),sz*.074,sz*.087,sz*.074,'#a85220')}
}
function lightHouse(b,par,x,z){
 const y=ground+.005;
 shadow(par,x,y,z,.49,.43,.84);
 const cyl=(h,bottom,top,height,c,sides=12)=>b.cone(x,y+h+height/2,z,top,bottom,height,c,sides);
 const blue='#284760',white='#fffbec',red='#f34e35';
 cyl(0,.325,.31,.095,'#947c66');cyl(.095,.29,.27,.12,blue);
 cyl(.215,.259,.234,.21,white);cyl(.425,.234,.211,.207,red);
 cyl(.632,.211,.185,.21,white);cyl(.842,.185,.16,.20,red);
 cyl(1.04,.195,.276,.066,blue);cyl(1.106,.28,.28,.043,'#354f5c');
 cyl(1.15,.155,.158,.225,'#ffc347');cyl(1.37,.20,.2,.035,blue);
 cyl(1.405,.243,.055,.15,red);cyl(1.556,.046,.026,.057,blue);
 b.rod(v(x,y+1.6,z),v(x,y+1.84,z),.014,blue);
 b.tris([v(x,y+1.84,z),v(x+.31,y+1.775,z),v(x,y+1.706,z),v(x,y+1.706,z),v(x+.31,y+1.775,z),v(x,y+1.84,z)],'#ff4a24');
 for(let i=0;i<10;i++){
  const at=(j,r,h)=>v(x+Math.cos(j*TAU/10)*r,y+h,z+Math.sin(j*TAU/10)*r);
  b.rod(at(i,.25,1.13),at(i,.25,1.27),.009,blue,4);
  b.rod(at(i,.25,1.27),at(i+1,.25,1.27),.01,blue,4);
  if(i%2===0)b.rod(at(i,.156,1.15),at(i,.156,1.4),.012,blue);
 }
 b.box(x,y+.245,z+.245,.109,.21,.036,blue,null,.012);
 b.box(x,y+.751,z+.199,.076,.103,.025,blue);
 b.box(x+.199,y+.74,z,.025,.089,.073,blue);
}
function makeBot(parent){
 const root=group(parent),b=batch(root);
 const dark='#13354c',yellow='#ffb817',white='#fcfcf5';
 b.box(0,.09,0,.535,.409,.4,white,null,.14);
 b.box(0,.105,.112,.453,.26,.226,dark,null,.107);
 b.box(0,.239,-.005,.54,.174,.413,yellow,null,.084);
 b.rod(v(0,.298,0),v(0,.432,0),.017,dark);
 b.ball(0,.458,0,.056,.055,.056,'#ff5532',null,1);
 b.cone(0,-.133,0,.124,.092,.103,yellow);
 b.cone(0,-.18,0,.092,.087,.033,dark);
 for(let i of [-1,1]){
  b.box(.28*i,.072,0,.104,.206,.205,yellow,null,.045);
  b.rod(v(.27*i,.12,0),v(.34*i,.22,0),.018,dark);
  b.cone(.34*i,.22,0,.038,.045,.04,'#e48d13');
 }
 b.finish();
 const e=batch(root,matte,false);
 e.box(0,-.20,0,.1,.029,.08,'#67fffa');
 for(let i of [-1,1])e.box(.11*i,.109,.228,.041,.087,.022,'#7cffff',null,.016);
 e.rod(v(-.035,.069,.228),v(0,.054,.23),.009,'#8ffaf6');e.rod(v(.035,.069,.228),v(0,.054,.23),.009,'#8ffaf6');e.finish();
 const props=[];
 for(let i of [-1,1]){
  const grp=group(root,.34*i,.248,0),u=batch(grp);
  u.box(0,0,0,.228,.015,.045,dark,null,.007);u.finish();props.push(grp);
 }
 root.userData.props=props;return root;
}
function boat(par){
 const obj=group(par);const b=batch(obj);
 const wood='#974025';
 const points=[[0,-.55],[.163,-.29],[.18,.19],[.121,.434],[-.121,.434],[-.18,.19],[-.163,-.29]];
 let prev;
 for(const [d,h,c] of [[.64,-.05,wood],[1,.09,'#ca4e26'],[1,.142,'#fff6db'],[1.04,.16,wood]]){
  const next=points.map(([x,z])=>v(x*d,h,z*d));
  if(prev){
   const ts=[];
   next.forEach((a,i)=>{const j=(i+1)%next.length;ts.push(prev[i],a,next[j],prev[i],next[j],prev[j])});b.tris(ts,c);
  }
  prev=next;
 }
 const ts=[];prev.forEach((a,i)=>ts.push(v(0,.15,0),prev[(i+1)%prev.length],a));b.tris(ts,'#cd904d');
 b.rod(v(0,.15,0),v(0,1,0),.015,'#683b21');
 b.box(0,.17,.28,.28,.032,.066,'#ffedbd');
 const sail=(a,f,g,c)=>b.tris([a,f,g,g,f,a],c);
 const p1=v(.015,.939,0),p2=v(.11,.29,.031),p3=v(.013,.29,.388),p4=v(.114,.545,.23);
 sail(p1,p2,p4,'#fff8df');sail(p4,p2,p3,'#fffbef');
 sail(v(-.013,.844,-.04),v(-.026,.251,-.039),v(.052,.251,-.433),'#ff6547');
 sail(v(0,1.016,0),v(.014,.955,.238),v(0,.9,0),'#ffc125');b.finish();
 shadow(obj,0,.002,0,.32,.7,.41);
 return obj;
}
function seaBird(par){
 const root=group(par),b=batch(root);
 b.ball(0,0,0,.038,.037,.13,'#fffdf7');
 b.ball(0,.036,.089,.037,.038,.046,'#fffdf7');
 b.rod(v(0,.032,.12),v(0,.028,.165),.018,'#ffb631',5,.002);
 for(let k of [-1,1]){
  b.rod(v(0,0,0),v(.12*k,.084,0),.052,'#fffef2',4,.026);
  b.rod(v(.12*k,.084,0),v(.227*k,.036,-.02),.035,'#ffffff',4,.017);
  b.rod(v(.219*k,.039,-.019),v(.285*k,-.004,-.043),.02,'#334956',4,.001);
 }
 b.finish();return root;
}
function flag(par,x,z,index){
 const root=group(par,x,ground,z),b=batch(root);
 b.rod(v(0,0,0),v(0,.76,0),.019,'#744225');
 b.ball(0,.768,0,.035,.035,.035,'#ffdb42');
 b.box(.154,.611,0,.307,.208,.027,['#ff423a','#ff8027','#ae65ec','#ff498b'][index%4]);
 b.box(.307,.57,0,.104,.18,.025,'#e44239',[0,.36,0]);
 b.finish();return root;
}
function outline(par,col,width=.05,scale=1){
 const points=loop(0,0,[false,false,false,false],.02,.105).map(([x,z])=>v(x*scale,0,z*scale));
 const shape=new T.CatmullRomCurve3(points,true);
 const mesh=make(new T.TubeGeometry(shape,48,width,6,true),new T.MeshBasicMaterial({color:col}));par.add(mesh);return mesh;
}
function freeTree(tree){
 tree.traverse(it=>{if(it.geometry&&![...geoCache.values()].includes(it.geometry))it.geometry.dispose();if(it.material&&it.material!==litMat&&it.material!==matte)it.material.dispose()});
 tree.removeFromParent();
}
export function createWorld(stage,onPick){
 const el=document.getElementById('view'),lbl=document.getElementById('labels'),tip=document.getElementById('tip');
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const cv=renderer.domElement;el.prepend(cv);cv.setAttribute('aria-label','3 boyutlu harita. Döndürmek için sürükle, hücreyi incelemek için tıkla.');
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.05,110);
 const sun=new T.DirectionalLight('#fff0d5',2.45);sun.position.set(-5.4,10,5.6);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:28});sun.shadow.normalBias=.009;sun.shadow.bias=-.0002;sun.shadow.radius=3;
 scene.add(sun,new T.HemisphereLight('#fffefd','#e4cbbf',1.91));
 const sky=new T.DirectionalLight('#b7eaff',.43);sky.position.set(1,2,-3);scene.add(sky);
 const water=waterMaterial(),surface=make(new T.PlaneGeometry(90,90),water);
 surface.rotation.x=-PI/2;scene.add(surface);
 const unit=group(scene),bot=makeBot(unit),botShade=shadow(unit,0,0,0,.39,.31,.81);
 bot.scale.setScalar(1.09);
 const ring=outline(unit,'#ffb512',.046,.943);
 const white=outline(unit,'#fff8c6',.018,.988);
 const hover=outline(scene,'#ffffff',.024,.984);
 const checkRing=outline(scene,'#fffce2',.028,.989);
 const beam=make(new T.ConeGeometry(.079,.105,4),new T.MeshBasicMaterial({color:'#fff491'}));
 beam.rotation.x=PI;beam.position.y=.137;unit.add(beam);
 const boat1=boat(scene),birds=Array.from({length:3},()=>seaBird(scene));
 const shine=group(scene),rnd=rndSeed(798);
 const sparkle=geo('sparkle',()=>{
  let vertices=[];
  for(let j=0;j<8;j++){
   const k=(i)=>{const a=i*PI/4,s=i%2?.24:1;return [Math.cos(a)*s,Math.sin(a)*s,0]};
   vertices.push(0,0,0,...k(j),...k(j+1));
  }const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));return g;
 });
 const whiteMat=new T.MeshBasicMaterial({color:'#e4ffff'});
 for(let k=0;k<95;k++){
  const star=make(sparkle,whiteMat);star.position.set((rnd()-.5)*17,.027,(rnd()-.5)*14);
  star.userData={offset:rnd()*TAU,s:rnd()*.058+.021};shine.add(star);
 }
 const bubble=document.createElement('div');bubble.id='robotSay';bubble.hidden=true;
 const axis=[],rulers=[],overlay=[],roots=[],markers=[],pos=[],decor=[];
 let world,info,ev,sz=1,yaw=.44,tilt=.756,w=0,h=0,ratio=1,selected=-1,drag=null,mat=false,dirty=true,last=0;
 let from=v(0,0,0),to=v(0,0,0),moving=0,centerY=0,focusID=-1,spotKey='',shaking=0,measure='',target=null;
 // Piko'dan baktığı kareye uzanan ışık.
 const ray3=new T.Mesh(new T.BoxGeometry(.075,.03,1),new T.MeshBasicMaterial({transparent:true,opacity:.85,depthWrite:false}));ray3.visible=false;scene.add(ray3);
 const rayColors={land:'#ffef60',water:'#5fb0ff',good:'#3df0b8',edge:'#e3eef4',out:'#ff9a3c',bad:'#ff5a3c'};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const needle=document.getElementById('needle');
 function configure(){
  if(!info||!w||!h)return;
  const {m,n}=info;
  const si=Math.sin(yaw),co=Math.cos(yaw);
  const sx=Math.max(3,Math.abs(n*co)+Math.abs(m*si));
  const sy=Math.max(2.4,(Math.abs(n*si)+Math.abs(m*co))*Math.sin(tilt));
  const top=document.getElementById('hud').offsetTop+document.getElementById('hud').offsetHeight;
  const bottom=document.getElementById('deck').offsetTop;
  const space=bottom-top;
  ratio=Math.min(w/(sx+.93),Math.max(145,space-5)/(sy+1.22),w<620?85:148)*sz;
  centerY=top+space*.505+.16*ratio;
  camera.left=-w/2/ratio;camera.right=-camera.left;camera.top=centerY/ratio;camera.bottom=-(h-centerY)/ratio;
  camera.position.set(si*Math.cos(tilt),Math.sin(tilt),co*Math.cos(tilt)).multiplyScalar(23);camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  needle.style.transform='rotate('+(-yaw)+'rad)';
  const spots=placeAxis();
  // Etiket, numaraları örtmesin diye haritanın ortasından dışarı doğru itilir.
  const [cx,cy]=screen(v(0,.02,0));
  rulers.forEach(({el,p})=>{
   const [x,y]=screen(p),d=Math.hypot(x-cx,y-cy)||1,dx=(x-cx)/d,dy=(y-cy)/d,hw=el.offsetWidth/2,hh=el.offsetHeight/2,push=Math.abs(dx)*hw+Math.abs(dy)*hh+11;
   const ry=clamp(y+dy*push,top+hh+4,bottom-hh-4),tools=document.getElementById('viewtools'),low=!tools.hidden&&ry+hh>tools.offsetTop-4;
   // Alt köşelerdeki pusula ve yakınlaştırma düğmelerinin arasında kalır.
   const left=low?tools.offsetLeft+tools.firstElementChild.offsetWidth+6:8,right=low?tools.offsetLeft+tools.querySelector('.zooms').offsetLeft-6:w-8;
   // Dar alanda numaraya denk gelirse en yakın boş yere kadar yana kayar.
   const place=o=>clamp(x+dx*push+o,left+hw,Math.max(left+hw,right-hw)),free=px=>!spots.some(([a,b])=>Math.abs(a-px)<hw+10&&Math.abs(b-ry)<hh+12);
   let rx=place(0);
   for(let o=10;o<=w&&!free(rx);o+=10)rx=free(place(-o))?place(-o):place(o);
   el.style.transform='translate('+rx.toFixed(2)+'px,'+ry.toFixed(2)+'px) translate(-50%,-50%)';
  });
  dirty=true;
 }
 const screen=p=>{const a=p.clone().project(camera);return [(a.x+1)*w/2,(1-a.y)*h/2]};
 // Numaralar yerinde durur. Değişken adı yazan etiketler numaraları, düğmeleri ve birbirini örtmeyen en yakın boş yere itilir.
 function placeAxis(){
  // Harita küçükken etiketler de küçülür.
  lbl.classList.toggle('small',ratio<62);
  const spots=axis.map(o=>screen(o.p)),put=(o,x,y)=>o.el.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate(-50%,-50%)';
  const size=axis.map(o=>[o.el.offsetWidth/2,o.el.offsetHeight/2]),named=o=>o.el.classList.contains('named'),taken=[];
  const hud=document.getElementById('hud'),tools=document.getElementById('viewtools'),deck=document.getElementById('deck').offsetTop;
  for(const box of [hud,tools])if(!box.hidden)for(const c of box.children)if(c.offsetWidth)taken.push([box.offsetLeft+c.offsetLeft+c.offsetWidth/2,box.offsetTop+c.offsetTop+c.offsetHeight/2,c.offsetWidth/2,c.offsetHeight/2]);
  axis.forEach((o,i)=>{if(!named(o)){put(o,...spots[i]);taken.push([...spots[i],...size[i]])}});
  axis.forEach((o,i)=>{
   if(!named(o))return;
   const [x,y]=spots[i],[hw,hh]=size[i],q=screen(o.p.clone().add(o.kind==='c'?v(0,0,1):v(-1,0,0))),d=Math.hypot(q[0]-x,q[1]-y)||1,dx=(q[0]-x)/d,dy=(q[1]-y)/d;
   let best=[x,y],cost=Infinity;
   for(let out=-60;out<=150;out+=5)for(let side=-120;side<=120;side+=10){
    const c=(out<0?-2*out:out)+Math.abs(side)*1.3,a=x+dx*out-dy*side,b=y+dy*out+dx*side;
    if(c>=cost||a-hw<4||a+hw>w-4||b-hh<4||b+hh>deck-4||taken.some(([s,t,p,r])=>Math.abs(a-s)<hw+p+2&&Math.abs(b-t)<hh+r+2))continue;
    best=[a,b];cost=c;
   }
   put(o,...best);taken.push([...best,hw,hh]);
  });
  return spots;
 }
 function resize(){
  w=el.clientWidth;h=el.clientHeight;
  renderer.setSize(Math.max(1,w),Math.max(1,h),false);configure();
 }
 function label(text,x,z,kind){
  const node=document.createElement('span');node.className='axis';node.textContent=text;lbl.append(node);axis.push({el:node,p:v(x,.02,z),kind,text});
 }
 // Satır ve sütun sayısı, kodda len(...) geçen satırdayken haritanın kenarında görünür.
 function ruler(count,name,code,x,z,kind){
  const node=document.createElement('span');node.className='ruler';node.hidden=true;
  node.innerHTML='<b>'+count+' '+name+'</b><code>'+code+'</code>';lbl.append(node);rulers.push({el:node,p:v(x,.02,z),kind});
 }
 function setMeasure(kinds){
  if(kinds===measure)return;
  measure=kinds;showMeasure();configure();
 }
 function showMeasure(){
  rulers.forEach(o=>o.el.hidden=!measure.includes(o.kind));
  axis.forEach(o=>o.el.classList.toggle('measured',measure.includes(o.kind)));
 }
 function build(data,grid){
  info=data;ev=null;focusID=-1;spotKey='';selected=-1;
  if(world)freeTree(world);
  overlay.length=axis.length=rulers.length=markers.length=roots.length=pos.length=decor.length=0;bubble.hidden=true;lbl.replaceChildren(bubble);
  world=group(scene);
  let seed=rndSeed(2436),{m,n,base}=data;
  const mode=data.theme||0;
  water.uniforms.theme.value=mode;
  boat1.visible=shine.visible=!mode;birds.forEach(a=>a.visible=!mode||mode===3);
  water.uniforms.coast.value?.dispose();water.uniforms.coast.value=coast(grid,m,n);
  water.uniforms.dims.value.set(n,m);water.uniforms.grid.value=+!!m;
  const b=batch(world),shallow=batch(world),grasses=['#8cce41','#91d242','#84cf44','#a0d947','#94d438'];
  const has=(r,c)=>grid[r]?.[c]==='1';
  const land=[...base].flatMap((a,i)=>a==='1'?[i]:[]);
  let tower=land.filter(i=>i%n>n*.54&&Math.floor(i/n)<m*.54).sort((a,b)=>Math.abs(a%n-n*.73)+Math.floor(a/n)-Math.abs(b%n-n*.73)-Math.floor(b/n))[0]??land.at(-1);
  if(land.length<4)tower=-1;
  const palms=[];
  if(mode&&m&&n)scenarioBase(b,world,m,n,mode,seed);
  for(let c=0;c<n;c++)label(c,c-(n-1)/2,m/2+.24,'c');
  for(let r=0;r<m;r++)label(r,-n/2-.27,r-(m-1)/2,'r');
  if(m&&n){ruler(m,'satır','len(grid)',-n/2-.27,-m/2-.1,'r');ruler(n,'sütun','len(grid[0])',0,m/2+.24,'c');showMeasure()}
  for(let i=0;i<base.length;i++){
   const r=Math.floor(i/n),c=i%n,x=c-(n-1)/2,z=r-(m-1)/2;
   pos[i]=v(x,(base[i]==='1'||mode===2?ground:mode===1?.193:mode===3?.08:.01)+.032,z);
   if(mode)scenarioTile(b,world,mode,base[i]==='1',x,z,i,seed,decor);
   if(base[i]==='0')continue;
   if(!mode){
   const adj=[has(r,c+1),has(r+1,c),has(r,c-1),has(r-1,c)];
   platform(b,x,z,adj,[[-.055,-.015,.145], [.048,-.008,.144,'#edb75c'],[.122,.023,.163,'#ffd583'],[.153,.086,.14,'#ffe09a'],[.21,.109,.115,'#b57637'],[.257,.104,.09,'#af7330'],[.281,.078,.084,'#508e2d'],[.307,.072,.088,'#65ae2c'],[ground,.094,.084,'#93d640']],grasses[Math.floor(seed()*grasses.length)]);
   for(let side of [0,1]){
    if(adj[side])b.box(x+(side?0:.5),ground+.002,z+(side?.5:0),side?.871:.018,.006,side?.018:.871,'#6bab32');
   }
   for(let j=0;j<29;j++){
    const xx=x+(seed()-.5)*.8,zz=z+(seed()-.5)*.78,s=seed()*.035+.012;
    b.box(xx,ground+.002,zz,s*1.6,.005,s,seed()>.5?'#b3df54':'#7ec13c',[0,seed()*.3,0]);
   }
   for(let k=0;k<4;k++){
    if(adj[k])continue;
    const dx=[1,0,-1,0][k],dz=[0,1,0,-1][k];
    for(let j=0;j<4;j++){
     let u=seed()*.8-.4;
     const xx=x+dx*.433+dz*u,zz=z+dz*.433+dx*u;
     const s=.014+seed()*.03;
     b.ball(xx,.14,zz,s,s*.66,s*.85,seed()>.35?'#fff0bd':'#f9b753');
    }
    if(seed()>.64)for(let j=0;j<3;j++){
     const off=.53+seed()*.148,u=seed()*.44-.22,xx=x+dx*off+dz*u,zz=z+dz*off+dx*u;
     const s=.059+seed()*.075;
     b.ball(xx,.011,zz,s,s*(.55+seed()*.78),s*.9,['#819b99','#a1b7ae','#668b91'][j],[0,seed()*4,.16]);shadow(world,xx,.009,zz,s*1.45,s*1.42,.49);
    }
   }
   if(i===tower){
    const towerGroup=group(world,x+.058,ground,z-.105),tb=batch(towerGroup);
    lightHouse(tb,towerGroup,0,0);tb.finish();
    towerGroup.children.forEach(o=>o.position.y-=ground);decor[i]=towerGroup;
   }
   else{
    const first=data.base==='11100111100111010000100011000011100';
    const tree=first?[2,15,11,24,32].includes(i):(i!==land[0]&&palms.every(k=>Math.hypot(pos[k].x-x,pos[k].z-z)>1.24)&&seed()>.44&&(!pos[tower]||i!==tower));
    if(tree){
     const u=(i%2?.17:-.13),sz=.69+seed()*.29;
     const foliage=group(world,x+u,ground,z-.125),fb=batch(foliage);
     palm(fb,foliage,0,0,0,sz,i*.87,seed);fb.finish();decor[i]=foliage;
     palms.push(i);
    }
    const bx=x+(seed()>.5?1:-1)*.243,bz=z+(tree?.24:-.21);
    shadow(world,bx,ground+.009,bz,.21,.159);
    for(let j=0;j<3;j++){
     let s=.074+seed()*.078;
     b.ball(bx+.086*Math.cos(j*2.1),ground+.045,bz+.067*Math.sin(j*2.1),s*.9,s*.94,s,['#218e3d','#41a936','#69ba31'][j],[.1,seed()*2,0]);
    }
   }
   for(let j=0;j<4;j++){
    const a=seed()*TAU;const xx=x+.319*Math.cos(a),zz=z+.325*Math.sin(a);
    for(let k=-1;k<=1;k++)b.rod(v(xx,ground,zz),v(xx+k*.035,ground+.048+seed()*.048,zz+.015),.018,'#5eac26',4,.002);
    if(seed()>.50){
     b.ball(xx,ground+.092,zz,.037,.036,.038,seed()>.46?'#fff9e0':'#ffb326');
     b.ball(xx+.065,ground+.066,zz-.034,.026,.031,.026,seed()>.5?'#ff6339':'#fff4cd');
    }
   }
   }
   const patch=make(geo('patch',()=>new RoundedBoxGeometry(.784,.026,.784,1,.04)),new T.MeshBasicMaterial({color:'#ffd25d',opacity:.86,transparent:true}));
   patch.position.set(x,ground+.018,z);world.add(patch);
   const pin=group(world,x+.24,ground+.145,z+.218);
   const pb=batch(pin,matte,false);pb.cone(0,0,0,.148,.148,.032,'#12685b',18);pb.rod(v(-.067,.023,0),v(-.015,.023,.056),.022,'#fff',6);pb.rod(v(-.015,.023,.056),v(.071,.023,-.057),.022,'#fff',6);pb.finish();
   markers[i]=pin;overlay[i]=patch;
  }
  b.finish();
  for(let j=0;j<11&&!mode;j++){
    const s=seed()*.28+.08;const a=j*2.4;
    const xx=(n/2+1.46+seed())*Math.cos(a),zz=(m/2+1.26+seed())*Math.sin(a);
    if(Math.abs(xx)<n*.5+.85&&Math.abs(zz)<m*.5+.85||zz< -m*.5&&xx>1.5||zz>m*.5&&xx>0.5)continue;
    for(let k=0;k<3;k++){
     const t=s*(.4+seed()*.68),x=xx+(seed()-.5)*s*2,z=zz+(seed()-.5)*s*1.5;
     shallow.ball(x,.002,z,t,t*.78,t*.9,['#63868f','#94aca9','#6e999a'][k],[seed(),seed(),.23]);
     shadow(world,x,.009,z,2*t,1.56*t,.44);
    }
  }
  shallow.finish();
  boat1.position.set(-n/2-.95,.01,m*.084);
  boat1.rotation.y=-.83;
  hover.visible=checkRing.visible=false;
  resize();
 }
 function setEvent(e,jump=false){
  ev=e;target=null;const {base,n}=info;
  const t=e.robot>=0?e.robot:e.current>=0?e.current:e.focus>=0?e.focus:e.type==='setup'?Math.max(0,base.indexOf('1')):-1;
  unit.visible=t>=0&&!!pos[t];
  if(unit.visible){
   // Komşuya bakarken robot o yöne eğilir. Hedef harita dışında da olabilir.
   const look=e.peek&&(pos[e.peek.cell]||v(clamp(e.peek.c,-1,n)-(n-1)/2,ground+.032,clamp(e.peek.r,-1,info.m)-(info.m-1)/2));
   target=look||null;
   const key=t+(look?':'+look.x+','+look.z:'');
   if(key!==spotKey){
    spotKey=key;from.copy(unit.position);to.copy(pos[t]);if(look)to.lerp(look,.14);moving=performance.now();
    if(jump||focusID<0||reduce){unit.position.copy(to);from.copy(to);moving=0}
   }
   ring.scale.setScalar(base[t]==='1'?.936:1);
   white.scale.setScalar(base[t]==='1'?.936:1);
  }
  focusID=t;
  decor.forEach((g,i)=>{g.userData.target=(i===t&&(e.type!=='setup'||info.theme===3))?.13:e.q.includes(i)?.48:1;});
  const outside=e.peek&&e.peek.cell<0;
  bubble.hidden=!e.say||!unit.visible;
  if(e.say){bubble.textContent=e.say.text;bubble.className=e.say.kind}
  shaking=e.say?.kind==='bad'?performance.now():0;
  ring.material.color.set(e.say?.kind==='bad'?'#ff3d2e':'#ffb512');
  checkRing.visible=!outside&&e.focus>=0&&e.focus!==t;
  if(checkRing.visible){checkRing.position.copy(pos[e.focus]);checkRing.material.color.set(base[e.focus]==='1'&&!e.seen.includes(e.focus)?'#ffef60':base[e.focus]==='0'?'#1d7dff':'#f8fffe')}
  if(outside&&unit.visible){checkRing.visible=true;checkRing.position.set(clamp(e.peek.c,-1,n)-(n-1)/2,.05,clamp(e.peek.r,-1,info.m)-(info.m-1)/2);checkRing.material.color.set(e.say?.kind==='edge'?'#d5e6ee':'#ff5a3c')}
  // Eksen numarasının yanında o anda bu satırı veya sütunu tutan değişkenlerin adı görünür.
  axis.forEach(o=>{
   const col=o.kind==='c',on=t>=0&&e.type!=='setup'&&o.text===(col?t%n:Math.floor(t/n)),names=[];
   if(on&&e.who)names.push(e.who[+col]);
   if(e.peek&&e.peek.cell>=0&&o.text===(col?e.peek.c:e.peek.r)&&!names.includes(e.peek.names[+col]))names.push(e.peek.names[+col]);
   o.el.classList.toggle('current',on);o.el.classList.toggle('named',names.length>0);
   o.el.textContent=names.length?names.join(', ')+' = '+o.text:o.text;
  });
  placeAxis();
  overlay.forEach((plane,i)=>{
   const visited=e.seen.includes(i),wait=!e.order.includes(i);
   plane.visible=visited;
   plane.material.color.set(wait?'#ffcd44':'#13b8a1');plane.material.opacity=wait?.93:.79;
   markers[i].visible=visited&&!wait;
  });
  e.roots.forEach((i,j)=>{
    if(!roots[j])roots[j]=flag(world,pos[i].x-.21,pos[i].z+.19,j);
    roots[j].position.set(pos[i].x-.21,ground,pos[i].z+.19);
  });
  roots.forEach((a,i)=>a.visible=i<e.roots.length);
  dirty=true;
 }
 function draw(now){
  requestAnimationFrame(draw);
  if(document.hidden||mat||!info||!ev||(!dirty&&now-last<(reduce?900:32)))return;
  last=now;dirty=false;
  const t=reduce?2.54:now*.001;
  decor.forEach((g,i)=>{
   const target=(selected===i?.24:g.userData.target??1);
   const next=reduce||Math.abs(g.scale.x-target)<.002?target:g.scale.x+(target-g.scale.x)*.42;
   g.scale.setScalar(next);
  });
  water.uniforms.time.value=t;
  let f=clamp((now-moving)/260,0,1);
  unit.position.lerpVectors(from,to,1-Math.pow(1-f,3));
  bot.position.y=.538+.034*Math.sin(t*3.1)+Math.sin(f*PI)*.255;
  bot.rotation.y=yaw+.17*Math.sin(t*1.69);bot.rotation.x=-.38;bot.rotation.z=.048*Math.sin(t*2.1)+(shaking&&!reduce?.3*Math.sin((now-shaking)*.035)*Math.max(0,1-(now-shaking)/900):0);
  bot.userData.props.forEach(p=>p.rotation.y=t*27);
  beam.position.y=.147+.026*Math.sin(t*3.1);
  botShade.position.y=.006;
  roots.forEach((a,i)=>{a.rotation.y=yaw+.055*Math.sin(t*4);a.scale.setScalar(ev.roots[i]===focusID?.52:1)});
  markers.forEach(a=>a.rotation.y=yaw);
  boat1.position.y=.015+.013*Math.sin(t*1.77);boat1.rotation.z=.073*Math.sin(t*1.2);
  boat1.rotation.x=.064*Math.cos(t*1.91);
  birds.forEach((obj,i)=>{
   const a=t*.103+i*.126+1.52;
   obj.position.set((info.n*.5+1.57)*Math.sin(a)+i*.44,1.37+.077*Math.sin(2*t+i*3)+i*.26,(info.m*.5+1.52)*Math.cos(a)-i*.23);
   obj.rotation.y=PI/2+a;obj.rotation.z=.17*Math.cos(t*1.66+i*2);obj.scale.setScalar(.79-i*.07);
  });
  shine.children.forEach(s=>{
   let a=Math.sin(t*1.6+s.userData.offset),z=s.userData.s*Math.max(0,(a-.46)*2);
   s.visible=z>0;s.quaternion.copy(camera.quaternion);s.scale.set(z*.75,z,1);
  });
  ray3.visible=!!target&&unit.visible;
  if(ray3.visible){
   const a=unit.position.clone();a.y+=.5;const b=target.clone();b.y+=.08;
   ray3.position.lerpVectors(a,b,.5);ray3.lookAt(b);ray3.scale.z=a.distanceTo(b);ray3.material.color.set(rayColors[ev.say?.kind]||'#ffffff');
  }
  renderer.render(scene,camera);
  if(!bubble.hidden){
   // Balon, olayın geçtiği karede durur. Alttaki kareye bakarken Piko'yu örtmesin diye karenin altına iner.
   const low=!!target&&target.clone().project(camera).y<unit.position.clone().project(camera).y-.01;
   const p=(target||unit.position).clone();p.y+=target?low?-.05:.45:1.2;p.project(camera);
   const half=bubble.offsetWidth/2+6;
   let bx=clamp((p.x+1)*w/2,half,Math.max(half,w-half));let by=Math.max(34,(1-p.y)*h/2);
   if(low)by=Math.min(by+bubble.offsetHeight+20,document.getElementById('deck').offsetTop-6);
   // Üstteki panellerin altında kalacaksa balon yana kayar.
   const hud=document.getElementById('hud'),left=hud.offsetLeft+hud.firstElementChild.offsetWidth,right=hud.offsetLeft+hud.lastElementChild.offsetLeft;
   if(by-bubble.offsetHeight<hud.offsetTop+hud.offsetHeight){
    // Panellerin arasına sığmıyorsa balon Piko'nun altına iner.
    if(right-left<2*half){if(bx-half<left||bx+half>right)by=Math.max(hud.offsetTop+hud.offsetHeight+8,(1-unit.position.clone().project(camera).y)*h/2+16)+bubble.offsetHeight}
    else bx=clamp(bx,left+half,right-half);
   }
   bubble.style.transform='translate('+bx.toFixed(1)+'px,'+by.toFixed(1)+'px) translate(-50%,-100%)';
  }
 }
 const ray=new T.Raycaster(),plane=new T.Plane(v(0,1,0),0),pt=v(),ptr=new T.Vector2();
 function hit(e){
  const rec=cv.getBoundingClientRect();ptr.set((e.clientX-rec.left)/w*2-1,-((e.clientY-rec.top)/h)*2+1);
  ray.setFromCamera(ptr,camera);
  const {m,n,base}=info;
  for(let h of [ground,info.theme===2?ground:info.theme===1?.194:info.theme===3?.08:0]){
   plane.constant=-h;ray.ray.intersectPlane(plane,pt);
   const r=Math.floor(pt.z+m*.5),c=Math.floor(pt.x+n*.5);
   if(c>=0&&c<n&&r>=0&&r<m&&(info.theme===2||base[r*n+c]===(h===ground?'1':'0')))return r*n+c;
  }
  return -1;
 }
 function show(i,e){
  selected=i;dirty=true;hover.visible=i>=0;tip.hidden=!e||i<0;
  if(i<0)return;
  hover.position.copy(pos[i]);hover.position.y+=.023;
  if(e){
    tip.textContent='('+Math.floor(i/info.n)+', '+i%info.n+') · '+(ev.seen.includes(i)?'İşaretli 0':info.terms?info.terms[+info.base[i]]+' '+info.base[i]:info.base[i]==='1'?'Kara 1':'Su 0');
    const rect=cv.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    tip.style.transform='translate('+Math.max(4,Math.min(w-tip.offsetWidth-5,x+15))+'px,'+(y-38)+'px)';
  }
 }
 cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,tilt,move:false};cv.setPointerCapture(e.pointerId);show(-1)};
 cv.onpointermove=e=>{
  if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(drag.move||Math.hypot(dx,dy)>5){
    drag.move=true;yaw=drag.yaw-dx*.008;tilt=clamp(drag.tilt+dy*.006,.46,1.42);configure();
   }
   return;
  }
  if(e.pointerType==='mouse')show(hit(e),e);
 };
 cv.onpointerup=e=>{
   if(drag&&!drag.move){let i=hit(e);if(i>=0)onPick(i)}
   drag=null;show(-1);
 };
 cv.onpointercancel=()=>{drag=null;show(-1)};
 cv.onpointerleave=()=>show(-1);
 const zoom=factor=>{sz=clamp(sz*factor,.65,1.86);configure()};
 cv.onwheel=e=>{if(e.ctrlKey||w>600){e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))}};
 function reset(){yaw=.44;tilt=.756;sz=1;configure()}
 const hide=flag=>{mat=flag;el.style.visibility=flag?'hidden':'visible';dirty=true};
 requestAnimationFrame(draw);
 return {build,setEvent,setMeasure,resize,zoom,reset,show,hide};
}
