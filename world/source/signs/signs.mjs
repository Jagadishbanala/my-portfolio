// Makes the 3D letters, signs and boards: files/areas/areas.glb. Run: npm run signs, then npm run build
import fs from 'fs'; import { createRequire } from 'module'; import sharp from 'sharp'
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { NodeIO, VertexLayout } from '@gltf-transform/core'; import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions'; import { prune } from '@gltf-transform/functions'
const fontkit=await import('fontkit')
const FONT='../../assets/fonts/figtree.woff2'
const io=new NodeIO().setVertexLayout(VertexLayout.SEPARATE).registerExtensions(KHRONOS_EXTENSIONS); const doc=await io.read('signs/areas-original.glb'); const root=doc.getRoot(), scene=root.listScenes()[0], buffer=root.listBuffers()[0]
const nodes=()=>root.listNodes(), find=re=>nodes().filter(n=>re.test(n.getName())), group=n=>scene.listChildren().find(c=>c.getName()===n)
const kill=n=>{n.listChildren().forEach(kill);n.dispose()}
const killIn=(g,re)=>{const l=group(g).listChildren().filter(n=>re.test(n.getName()));if(!l.length)throw Error('nothing for '+re);l.forEach(kill)}
const mat=n=>root.listMaterials().find(m=>m.getName()===n)

/* out */
for(const g of ['altar','cookie','toilet','achievements','timeMachine'])kill(group(g))
killIn('landing',/^refLetters/)
killIn('social',/^(baguira|boy|sudo|x|bluesky|discord|gitHub|twitch|youtube|onlyfans)Physical|^ref(Fan|OnlyFans|Statue)/)
killIn('career',/^Plane\.(018|022|035|049)$/)
killIn('projects',/^(refDistinctions|medal|cube\.024|refel\.003)$/)

/* race track: no daily reset, so no reset sign and clock */
{const c=group('circuit');killIn('circuit',/^(refLeaderboardReset|Text\.002)$/);const n=c.listChildren().find(n=>n.getName()==='Cube.088'),m=n.getWorldMatrix(),p=n.getMesh().listPrimitives()[0],a=p.getAttribute('POSITION'),ix=p.getIndices().getArray(),out=[];const w=i=>{const q=a.getElement(i,[]);return [0,1,2].map(k=>m[k]*q[0]+m[4+k]*q[1]+m[8+k]*q[2]+m[12+k])}
 for(let i=0;i<ix.length;i+=3){const q=[0,1,2].map(k=>w(ix[i+k])),mid=[0,1,2].map(k=>(q[0][k]+q[1][k]+q[2][k])/3);if(!(mid[0]>-19.52&&mid[0]<-18.4&&mid[2]>17.6&&mid[2]<21.95&&mid[1]<1.8))out.push(ix[i],ix[i+1],ix[i+2])}
 p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new ix.constructor(out)).setBuffer(buffer));console.log('race sign',ix.length/3,'->',out.length/3)}

/* helpers: geometry with one palette colour */
const cell=c=>(c*4+2)/128
const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=cell(c);u[i*2+1]=.5}g.setAttribute('uv',new THREE.BufferAttribute(u,2));for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g}
const at=(g,x=0,y=0,z=0)=>g.translate(x,y,z)
const box=(w,h,d,c,x=0,y=0,z=0)=>paint(at(new THREE.BoxGeometry(w,h,d),x,y,z),c)
const mesh=(name,parts,material='palette')=>{const g=Array.isArray(parts)?mergeGeometries(parts):parts;const p=doc.createPrimitive().setMaterial(mat(material));
 for(const [s,a,t] of [['POSITION','position','VEC3'],['NORMAL','normal','VEC3'],['TEXCOORD_0','uv','VEC2']])p.setAttribute(s,doc.createAccessor().setType(t).setArray(new Float32Array(g.attributes[a].array)).setBuffer(buffer));
 return doc.createMesh(name).addPrimitive(p)}
const node=(parent,name,{p=[0,0,0],ry=0,s=[1,1,1],m,extras}={})=>{const n=doc.createNode(name).setTranslation(p).setRotation([0,Math.sin(ry/2),0,Math.cos(ry/2)]).setScale(s);if(m)n.setMesh(m);if(extras)n.setExtras(extras);parent.addChild(n);return n}
const slab=(shape,depth,bevel=.03)=>new THREE.ExtrudeGeometry(shape,{depth:depth-bevel*2,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:5}).translate(0,0,-(depth-bevel*2)/2)
const round=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
const poly=pts=>new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)))

/* letters from Figtree Black */
const font=fontkit.openSync(FONT).getVariation({wght:900}), em=font.unitsPerEm, cap=font.capHeight/em
const letter=(ch,size,depth,bevel)=>{const g=font.glyphForCodePoint(ch.codePointAt(0)),path=new THREE.ShapePath();
 for(const c of g.path.commands){const a=c.args.map(v=>v/em*size);if(c.command==='moveTo')path.moveTo(...a);else if(c.command==='lineTo')path.lineTo(...a);else if(c.command==='quadraticCurveTo')path.quadraticCurveTo(...a);else if(c.command==='bezierCurveTo')path.bezierCurveTo(...a)}
 // TrueType outlines: outer rings and holes turn opposite ways
 const rings=path.subPaths.filter(s=>s.curves.length).map(s=>({s,pts:s.getPoints(6)})).map(o=>({...o,area:THREE.ShapeUtils.area(o.pts)}));const big=rings.reduce((a,b)=>Math.abs(a.area)>Math.abs(b.area)?a:b);const outer=rings.filter(r=>Math.sign(r.area)===Math.sign(big.area)),holes=rings.filter(r=>Math.sign(r.area)!==Math.sign(big.area))
 const shapes=outer.map(o=>{const s=new THREE.Shape(o.pts);const b=new THREE.Box2().setFromPoints(o.pts);s.holes=holes.filter(h=>b.containsPoint(h.pts[0])).map(h=>new THREE.Path(h.pts));return s})
 return {geo:mergeGeometries(shapes.map(s=>{const x=slab(s,depth,bevel);return x.index?x.toNonIndexed():x})),advance:g.advanceWidth/em*size}}
/** A row of solid letters. start = left foot of the row on the ground, in the group */
const row=(parent,text,{x,z,ry,ground,h,depth,color=23,mass=.2,name='refLettersPhysicalFixed',gap=.02})=>{const size=h/cap,dx=Math.cos(ry),dz=-Math.sin(ry);let pen=0;[...text].forEach((ch,i)=>{const {geo,advance}=letter(ch,size,depth,.02);geo.computeBoundingBox();const b=geo.boundingBox,w=b.max.x-b.min.x,hh=b.max.y-b.min.y,cx=(b.max.x+b.min.x)/2,cy=(b.max.y+b.min.y)/2;geo.translate(-cx,-cy,0)
  const n=node(parent,`${name}.${text.length}${String(i).padStart(2,'0')}`,{p:[x+dx*(pen+cx),ground+Math.max(hh/2,ch==='+'?cy:0)+.02,z+dz*(pen+cx)],ry,m:mesh('letter'+ch,[paint(geo,color)]),extras:{mass}});node(n,'cuboid.letter'+i,{s:[w*.94,hh,depth]});pen+=advance+gap*size});return pen}

/* landing: the name */
const landing=group('landing'),lt=landing.getTranslation();const total=row(landing,'JAGADISH',{x:36.9-lt[0],z:45.1-lt[2],ry:.45,ground:-lt[1],h:1.85,depth:.55});console.log('name length',total.toFixed(1))

/* career: the lines on the ground. Same numbers as data/career.js */
const {lines,length}=await import('./career.js');const career=group('career');const ground=-career.getTranslation()[1]+.0
{const plates=[],Y=ground+.045,Z0=7.44;const colour={blue:'emissiveBlueRadialGradient',orange:'emissiveOrangeRadialGradient',purple:'emissivePurpleRadialGradient',green:'emissiveGreenRadialGradient'}
 const flat=(w,d,x,y,z)=>{const g=new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2).toNonIndexed();return g.translate(x,y,z)}
 const strip=(x,a,b,w,y)=>flat(w,a-b,x,y,(a+b)/2)
 // the year's own rail
 plates.push(paint(strip(-2.79,Z0-.3,Z0-length-1.1,.28,Y),5))
 for(const m of new Set(lines.map(l=>l.color)))if(!mat(colour[m]))doc.createMaterial(colour[m])
 lines.forEach((l,i)=>{const x=l.x+.255,a=Z0+l.z-.66,b=Z0+l.z-l.size-(l.hasEnd?.4:.9);plates.push(paint(strip(x,a+.05,b-.1,.3,Y),5));const g=[strip(x,a,b,.13,Y+.012)]
  if(l.hasEnd){plates.push(paint(flat(.62,.62,x,Y,b-.26),5));const r=.23,t=.09;g.push(flat(r*2,t,x,Y+.012,b-.26-r+t/2),flat(r*2,t,x,Y+.012,b-.26+r-t/2),flat(t,r*2,x-r+t/2,Y+.012,b-.26),flat(t,r*2,x+r-t/2,Y+.012,b-.26))}
  node(career,'rail.'+i,{m:mesh('rail'+i,g,colour[l.color])})})
 node(career,'railPlates',{m:mesh('railPlates',plates)})}

/* race track: the board's title */
{let pen=0;const g=[];for(const ch of 'BEST LAPS'){if(ch===' '){pen+=.3;continue}const {geo,advance}=letter(ch,.82,.02,0);g.push(paint(geo.translate(pen,0,0),23));pen+=advance+.03}
 const t=mergeGeometries(g).translate(-pen/2,0,0).rotateY(Math.PI/2);node(group('circuit'),'lapsTitle',{p:[-2.06,3.07,9.346],m:mesh('lapsTitle',t,'emissiveOrangeRadialGradient')})}

/* contact: four stands instead of eight, their signs, and a designer's cursor in the middle */
const social=group('social'),C=[-2.95,3.73],keep=[2,3,4,5],stand=i=>{const a=i*Math.PI/7;return [C[0]+Math.cos(a)*7.85,C[1]-Math.sin(a)*7.85,a]}
{const base=social.listChildren().find(n=>n.getName()==='Cube.133'),bt=base.getTranslation();
 for(const p of base.getMesh().listPrimitives()){const pos=p.getAttribute('POSITION'),ind=p.getIndices().getArray(),out=[];for(let i=0;i<ind.length;i+=3){let x=0,z=0;for(let k=0;k<3;k++){const e=pos.getElement(ind[i+k],[]);x+=e[0]/3;z+=e[2]/3}x+=bt[0];z+=bt[2];let best=99,slot=-1;for(let s=0;s<8;s++){const q=stand(s),d=Math.hypot(q[0]-x,q[1]-z);if(d<best){best=d;slot=s}}const centre=Math.hypot(x-C[0],z-C[1])<3;if(centre||(best<2&&keep.includes(slot)))out.push(ind[i],ind[i+1],ind[i+2])}
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(out)).setBuffer(buffer));console.log('stand triangles',ind.length/3,'->',out.length/3)}
 const solid=social.listChildren().find(n=>n.getName()==='physicalFixed.002');solid.listChildren().filter(n=>/^cuboid/.test(n.getName())).forEach((n,i)=>{if(!keep.includes(i))kill(n)})
 const child=re=>social.listChildren().find(n=>re.test(n.getName()))
 const place=(n,i,y,r=7.85)=>{const s=stand(i);n.setTranslation([s[0],y,s[1]]);return n}
 place(child(/^mail/),3,-2.21).setTranslation([stand(3)[0]-.0,-2.21,stand(3)[1]+.55]);place(child(/^linkedIn/),4,-1.74)
 const S=13, tablet=paint(slab(round(.92,1.62,.16),.2),S), screen=box(.72,1.12,.03,5,0,.05,.105), ear=box(.24,.05,.03,5,0,.7,.105), home=box(.2,.09,.03,5,0,-.66,.105)
 const ph=place(node(social,'phonePhysicalDynamic.100',{m:mesh('phoneSign',[tablet,screen,ear,home])}),2,-1.62);node(ph,'cuboid.p',{s:[.92,1.62,.2]})
 const sheet=paint(slab(poly([[-.6,-.8],[.6,-.8],[.6,.38],[.18,.8],[-.6,.8]]),.18),S), fold=paint(slab(poly([[.18,.8],[.6,.38],[.18,.38]]),.24,.01),6), ln=(y,w,x)=>box(w,.09,.03,5,x,y,.1)
 const pdf=place(node(social,'resumePhysicalDynamic.101',{m:mesh('resumeSign',[sheet,fold,ln(.34,.5,-.15),ln(.1,.8,0),ln(-.12,.8,0),ln(-.34,.8,0),ln(-.56,.5,-.15)])}),5,-1.66);node(pdf,'cuboid.r',{s:[1.2,1.6,.2]})
 // the cursor
 const arrow=paint(slab(poly([[-1.25,1.75],[1.45,.62],[.28,.2],[-.16,-1.0]]),.62,.07),16)
 const tag=paint(at(slab(round(3.1,.86,.3),.62,.06),1.15,-1.38,0),16)
 let pen=0;const word=[];for(const ch of 'Jagadish'){const {geo,advance}=letter(ch,.62,.12,.0);word.push(paint(geo.translate(pen,0,0),23));pen+=advance}
 const text=mergeGeometries(word).translate(1.15-pen/2,-1.38-.2,.33)
 const st=node(social,'refStatuePhysicalFixed.100',{p:[C[0],-3.27+.85+1.86,C[1]],ry:Math.PI/4,m:mesh('cursor',[arrow,tag,text])});node(st,'cuboid.a',{p:[1.15,-1.38,0],s:[3.1,.86,.62]});node(st,'cuboid.b',{p:[-.2,.5,0],s:[1.5,2.2,.6]})}

/* projects: three colour swatches on the side table */
{const p=group('projects');[[16,0],[3,.42],[8,.84]].forEach(([c,o],i)=>{const n=node(p,`swatchPhysicalDynamic.${i}`,{p:[.95+o*.98,-2.29+.17,-3.62-o*.2],ry:.2,m:mesh('swatch'+i,[box(.3,.3,.3,c)]),extras:{mass:.02}});node(n,'cuboid.s'+i,{s:[.3,.3,.3]})})}

/* highlights: numbers to knock over, and a signpost with the client countries */
{const g=node(scene,'highlights',{p:[12.3,3.27,35.3]});scene.addChild(g);const G=-3.27,ry=Math.PI/4,dx=Math.cos(ry),dz=-Math.sin(ry)
 const a=row(g,'45+',{x:-5.23,z:-.28,ry,ground:G,h:1.7,depth:.55});const b=row(g,'3.5+',{x:-5.23+dx*(a+.9),z:-.28+dz*(a+.9),ry,ground:G,h:1.7,depth:.55});console.log('numbers',a.toFixed(1),b.toFixed(1))
 node(g,'refCaption.001',{p:[-5.23+dx*a/2+1.1*dx,G+.06,-.28+dz*a/2+1.1*dx]});node(g,'refCaption.002',{p:[-5.23+dx*(a+.9+b/2)+1.1*dx,G+.06,-.28+dz*(a+.9+b/2)+1.1*dx]})
 node(g,'refInteractivePoint.100',{p:[-.1,-1.8,-2.6]});node(g,'refZoneBounding.100',{s:[9,9,9]});node(g,'refZoneFrustum.100',{p:[0,0,-1],s:[9,9,9]})
 const SX=-2.2,SZ=-5.1;const post=node(g,'signpostPhysicalFixed',{p:[SX,G,SZ],ry,m:mesh('post',[box(.24,4.7,.24,14,0,2.35,0),box(.4,.14,.4,2,0,4.75,0)])});node(post,'cuboid.post',{p:[0,2.35,0],s:[.3,4.7,.3]})
 for(let i=0;i<7;i++){const right=i%2===0,w=1.9,s=right?1:-1,shape=poly(right?[[-.25,-.22],[w-.25,-.22],[w,0],[w-.25,.22],[-.25,.22]]:[[.25,.22],[.25-w,.22],[-w,0],[.25-w,-.22],[.25,-.22]]);node(g,`refPlank.${100+i}`,{p:[SX+.17*dx,G+4.4-i*.53,SZ+.17*dx],ry:ry+s*.1,m:mesh('plank'+i,[paint(slab(shape,.1,.015),i%2?18:10)]),extras:{side:s}})}}

/* pictures on the race boards and tags */
const svg=async(name,w,h,body,k=2)=>{const t=root.listTextures().find(t=>t.getName()===name);if(!t)throw Error(name);t.setImage(await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*k}" height="${h*k}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer()).setMimeType('image/png')}
const outline=(text,size,x,y,fill)=>{let pen=x,o='';for(const ch of text){const g=font.glyphForCodePoint(ch.codePointAt(0)),k=size/em;o+=`<path transform="translate(${pen},${y}) scale(${k},${-k})" fill="${fill}" d="${g.path.toSVG()}"/>`;pen+=g.advanceWidth*k}return {o,w:pen-x}}
const mid=(text,size,w,y,fill)=>outline(text,size,(w-outline(text,size,0,0,'').w)/2,y,fill).o
const bg=(w,h)=>`<rect width="${w}" height="${h}" fill="#463f35"/>`
const dash=(x,y,w)=>`<path d="M${x} ${y}h${w}l-8 6h${-w}z" fill="#d17dff"/>`
await svg('circuitBrand',512,128,bg(512,128)+dash(60,8,250)+dash(400,8,90)+mid('JAGADISH',76,512,90,'#fff')+dash(20,112,170)+dash(300,112,130)+dash(464,60,40)+dash(10,60,36))
await svg('circuitLogoWebgl',256,128,bg(256,128)+mid('UI / UX',62,256,86,'#ff7a63'))
await svg('circuitLogoWebgpu',128,128,bg(128,128)+`<g transform="translate(64 62)" fill="none" stroke="#7fe6ff" stroke-width="8" stroke-linejoin="round"><path d="M0-44L26 6 14 40H-14L-26 6Z"/><path d="M0-40V2"/><circle cy="8" r="7" fill="#7fe6ff"/></g>`)
await svg('circuitLogoThreejs',128,128,bg(128,128)+`<path d="M34 24L104 53 74 65 62 96Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>`)
{const t=root.listTextures().find(t=>t.getName()==='projectsLabels'),m=await sharp(Buffer.from(t.getImage())).metadata();console.log('labels',m.width,m.height);const W=m.width,H=m.height,k=W/436||1
 const fit=(t,x)=>{const o=outline(t,23,0,0,'');return outline(t,23,x*W-o.w/2,53,'#fff').o}
 await svg('projectsLabels',W,H,fit('WITH',.192)+fit('WHAT',.58)+fit("AT",.875),3)}

{const frame=b=>`<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#ff3a3c"/><stop offset="1" stop-color="#6c1150"/></linearGradient></defs><rect width="314" height="451" fill="url(#g)"/><g fill="none" stroke="#ffba52" stroke-linejoin="miter"><path d="M23 24H291V308L157 420 23 308Z" stroke-width="15"/><path d="M43 40V298L157 392 271 298V40" stroke-width="7"/></g>${b}<path d="M157 262c5 34 14 43 47 48-33 5-42 14-47 48-5-34-14-43-47-48 33-5 42-14 47-48z" fill="#ffba52"/>`
 await svg('projectsCarpet',314,451,frame('<path d="M157 78L205 168 184 236H130L109 168Z" fill="#ffba52"/><path d="M157 84V172" stroke="#c22c49" stroke-width="7"/><circle cx="157" cy="176" r="12" fill="#c22c49"/>'))
 await svg('labCarpet',314,451,frame('<g fill="#ffba52"><rect x="88" y="84" width="62" height="62" rx="8"/><circle cx="195" cy="115" r="32"/><rect x="88" y="162" width="138" height="30" rx="15"/><path d="M88 208h62v32H88zM166 208h60v32h-60z"/></g>'))}

/* crates that stood in front of the name tag */
{const d=await io.read('signs/crates-original.glb');for(const n of d.getRoot().listNodes())if(/\.0(77|81|85)$/.test(n.getName()))n.dispose();fs.mkdirSync('files/explosiveCrates',{recursive:true});await io.write('files/explosiveCrates/explosiveCrates.glb',d)}

await doc.transform(prune({keepExtras:true,keepLeaves:true,keepAttributes:true}))
fs.mkdirSync('files/areas',{recursive:true});await io.write('files/areas/areas.glb',doc);console.log('areas',(fs.statSync('files/areas/areas.glb').size/1e6).toFixed(2),'MB')
