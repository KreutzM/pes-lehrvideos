import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {readRenderer,rendererMarker} from './renderer-info';

const bladeCount=7;
import {rigWidth,rigCenters,rigMargin} from '../../episodes/fan-control-demo/layout';
import type {Framing} from '../../episodes/fan-control-demo/layout';
type Pose={theta:number;resolved:boolean};

/** Generic, dimensionless visualization; not a measured CAD profile.
 * Closed cambered/twisted blade shell with continuous vertex normals.
 */
function bladeGeometry() {
  const nr=24,nc=12,verts:number[]=[],indices:number[]=[];
  const stride=nc+1,layer=(nr+1)*stride;
  for(let side=0;side<2;side++) for(let i=0;i<=nr;i++) for(let j=0;j<=nc;j++){
    const s=i/nr,c=j/nc,r=.41+1.12*s;
    const chord=.53+.17*Math.sin(Math.PI*s)-.24*s*s;
    const phi=.44*s+(c-.5)*chord;
    const z=.02+(.25-.11*s)*(c-.5)+.095*Math.sin(Math.PI*c)*Math.sin(Math.PI*s)
      +(side===0?1:-1)*(.016+.017*Math.sin(Math.PI*c));
    verts.push(r*Math.cos(phi),r*Math.sin(phi),z);
  }
  for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){
    const a=i*stride+j,b=a+stride;
    indices.push(a,b,b+1,a,b+1,a+1,layer+a,layer+b+1,layer+b,layer+a,layer+a+1,layer+b+1);
  }
  const edge=(a:number,b:number)=>indices.push(a,a+layer,b+layer,a,b+layer,b);
  for(let i=0;i<nr;i++){edge(i*stride,(i+1)*stride);edge((i+1)*stride+nc,i*stride+nc);}
  for(let j=0;j<nc;j++){edge(j+1,j);edge(nr*stride+j,nr*stride+j+1);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();
  return g;
}
function housingGeometry(){
  const s=new THREE.Shape(),a=1.89,b=.23;
  s.moveTo(-a+b,-a);s.lineTo(a-b,-a);s.quadraticCurveTo(a,-a,a,-a+b);
  s.lineTo(a,a-b);s.quadraticCurveTo(a,a,a-b,a);s.lineTo(-a+b,a);
  s.quadraticCurveTo(-a,a,-a,a-b);s.lineTo(-a,-a+b);s.quadraticCurveTo(-a,-a,-a+b,-a);
  const hole=(x:number,y:number,r:number)=>{const p=new THREE.Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);};
  hole(0,0,1.64);
  for(const x of [-1.52,1.52])for(const y of [-1.52,1.52])hole(x,y,.13);
  return new THREE.ExtrudeGeometry(s,{depth:.38,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:3,curveSegments:32,steps:1});
}
function resources(){
  const geom={
    housing:housingGeometry(),blade:bladeGeometry(),
    rim:new THREE.TorusGeometry(1.65,.045,12,96),
    hub:new THREE.CylinderGeometry(.44,.48,.30,64),
    cap:new THREE.SphereGeometry(.43,48,20),
    screw:new THREE.CylinderGeometry(.105,.105,.055,24),
    slot:new THREE.BoxGeometry(.115,.025,.01),
    strut:new THREE.BoxGeometry(1.24,.15,.13),
    blur:Array.from({length:6},(_,i)=>new THREE.RingGeometry(.46+i*.18,.46+(i+1)*.18,96)),
  };
  const mat={
    housing:new THREE.MeshStandardMaterial({color:'#526775',roughness:.43,metalness:.15}),
    rim:new THREE.MeshStandardMaterial({color:'#93a9b5',roughness:.35,metalness:.23}),
    hub:new THREE.MeshStandardMaterial({color:'#627d8b',roughness:.36,metalness:.18}),
    blade:new THREE.MeshStandardMaterial({color:'#a7c7d5',roughness:.39,metalness:.18,side:THREE.DoubleSide}),
    screw:new THREE.MeshStandardMaterial({color:'#c6d3db',roughness:.27,metalness:.65}),
    dark:new THREE.MeshStandardMaterial({color:'#142532',roughness:.7}),
    blur:Array.from({length:6},(_,i)=>new THREE.MeshStandardMaterial({color:'#91b3c5',roughness:.5,metalness:.1,transparent:true,opacity:[.17,.23,.27,.25,.19,.09][i],depthWrite:false,side:THREE.DoubleSide})),
  };
  const triangles=(g:THREE.BufferGeometry)=>(g.index?.count??g.getAttribute('position').count)/3;
  const fixed=triangles(geom.housing)+triangles(geom.rim)+4*triangles(geom.strut)+4*triangles(geom.screw)+4*triangles(geom.slot)+triangles(geom.hub)+triangles(geom.cap);
  const resolvedTriangles=fixed+bladeCount*triangles(geom.blade);
  const blurredTriangles=fixed+geom.blur.reduce((sum,g)=>sum+triangles(g),0);
  // One material per mesh, no shadow/depth pass. This is a geometry-derived
  // count, not measured gl.info or a GPU performance claim.
  const meshCount=16+Math.max(bladeCount,geom.blur.length);
  const budget={resolvedTriangles,blurredTriangles,meshCount,totalMeshCount:meshCount*2};
  if(Math.max(resolvedTriangles,blurredTriangles)>100000||meshCount*2>150)throw new RangeError('Fan rig geometry budget');
  console.log('PES_FAN_GEOMETRY_V1:'+JSON.stringify(budget));
  return {geom,mat,dispose:()=>{
    for(const g of Object.values(geom).flat())g.dispose();
    for(const m of Object.values(mat).flat())m.dispose();
  }};
}
type Resources=ReturnType<typeof resources>;
const Fan=({center,pose,res,framing,phaseMark=false}:{center:number;pose:Pose;res:Resources;framing:Framing;phaseMark?:boolean})=>{
  const {geom:g,mat:m}=res;
  const group=useRef<THREE.Group>(null);
  const x=(center-rigWidth/2)/framing.zoom;
  useLayoutEffect(()=>{
    // Actual geometry vertices, after all mesh/rotor/local-pose transforms.
    // Includes hidden representation as conservative guard. Fixed camera
    // maps world x/y directly to native design pixels.
    if(!group.current)return;
    group.current.updateWorldMatrix(true,true);
    const b=new THREE.Box3().setFromObject(group.current,true);
    const left=rigWidth/2+b.min.x*framing.zoom,right=rigWidth/2+b.max.x*framing.zoom;
    const top=framing.height/2-b.max.y*framing.zoom,bottom=framing.height/2-b.min.y*framing.zoom;
    if(left<center-440+rigMargin||right>center+440-rigMargin||top<rigMargin||bottom>framing.height-rigMargin)
      throw new RangeError('S04 actual rig framing: '+JSON.stringify({left,right,top,bottom,center,framing}));
  },[center,framing,pose]);
  return <group ref={group} position={[x,0,0]} rotation={[framing.pitch,framing.yaw,0]} dispose={null}>
    <group name="stator">
      <mesh position={[0,0,-.40]} geometry={g.housing} material={m.housing}/>
      <mesh position={[0,0,.03]} geometry={g.rim} material={m.rim}/>
      {[0,1,2,3].map(i=><group key={i} rotation={[0,0,i*Math.PI/2+.24]}>
        <mesh position={[1.02,0,-.34]} geometry={g.strut} material={m.dark}/>
      </group>)}
      {[-1.52,1.52].flatMap(a=>[-1.52,1.52].map(b=><group key={a+':'+b} position={[a,b,.055]}>
        <mesh rotation={[Math.PI/2,0,0]} geometry={g.screw} material={m.screw}/>
        <mesh position={[0,0,.034]} geometry={g.slot} material={m.dark}/>
      </group>))}
    </group>
    <group name="rotor" rotation={[0,0,pose.theta]} visible={pose.resolved}>
      {Array.from({length:bladeCount},(_,i)=><mesh key={i} geometry={g.blade} material={m.blade} rotation={[0,0,i*2*Math.PI/bladeCount]}/>)}
      {phaseMark&&<mesh position={[.36,0,.32]} scale={[1.5,2,2]} geometry={g.slot} material={m.screw}/>}
    </group>
    <group name="phase-averaged-illustration" visible={!pose.resolved}>
      {g.blur.map((geometry,i)=><mesh key={i} position={[0,0,.045]} geometry={geometry} material={m.blur[i]}/>)}
    </group>
    <mesh rotation={[Math.PI/2,0,0]} geometry={g.hub} material={m.hub}/>
    <mesh position={[0,0,.13]} scale={[1,1,.21]} geometry={g.cap} material={m.hub}/>
  </group>;
};
function Camera({framing}:{framing:Framing}){
  const camera=useThree(s=>s.camera);
  useLayoutEffect(()=>{
    if(!(camera instanceof THREE.OrthographicCamera))throw new Error('S04 needs orthographic camera');
    camera.position.set(0,0,20);camera.lookAt(0,0,0);
    camera.left=-rigWidth/2;camera.right=rigWidth/2;
    camera.top=framing.height/2;camera.bottom=-framing.height/2;
    camera.zoom=framing.zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  },[camera,framing]);
  return null;
}
function Report(){
  const gl=useThree(s=>s.gl);
  useLayoutEffect(()=>{
    console.log(rendererMarker+encodeURIComponent(JSON.stringify(readRenderer(gl.getContext()))));
  },[gl]);
  return null;
}
function Pair({open,pi,framing}:{open:Pose;pi:Pose;framing:Framing}){
  const res=useMemo(resources,[]);
  useEffect(()=>()=>res.dispose(),[res]);
  return <>
    <Camera framing={framing}/><Report/>
    <ambientLight intensity={1.05}/>
    <directionalLight position={[3,6,8]} intensity={3.0}/>
    <directionalLight position={[-5,2,3]} intensity={1.4}/>
    <directionalLight position={[0,-4,-3]} intensity={1.1}/>
    <Fan center={rigCenters[0]} pose={open} res={res} framing={framing}/><Fan center={rigCenters[1]} pose={pi} res={res} framing={framing}/>
  </>;
}
/** One context, one orthographic comparison scale, shared geometry/materials. */
export const FanRigPair=({open,pi,framing}:{open:Pose;pi:Pose;framing:Framing})=>
  <ThreeCanvas width={rigWidth} height={framing.height} dpr={1} orthographic camera={{zoom:framing.zoom,position:[0,0,20],near:.1,far:50}}> 
    <color attach="background" args={['#071728']}/>
    <Pair open={open} pi={pi} framing={framing}/>
  </ThreeCanvas>;

/** Single specimen for the episode; no changes to Pair or its camera mapping. */
function Single({pose,framing,phaseMark}:{pose:Pose;framing:Framing;phaseMark:boolean}){
  const res=useMemo(resources,[]);
  useEffect(()=>()=>res.dispose(),[res]);
  return <>
    <Camera framing={framing}/><Report/>
    <ambientLight intensity={1.05}/>
    <directionalLight position={[3,6,8]} intensity={3.0}/>
    <directionalLight position={[-5,2,3]} intensity={1.4}/>
    <directionalLight position={[0,-4,-3]} intensity={1.1}/>
    <Fan center={rigCenters[0]} pose={pose} res={res} framing={framing} phaseMark={phaseMark}/>
  </>;
}
export const FanRigSingle=({pose,framing,phaseMark=false}:{pose:Pose;framing:Framing;phaseMark?:boolean})=>
  <ThreeCanvas width={rigWidth} height={framing.height} dpr={1} orthographic camera={{zoom:framing.zoom,position:[0,0,20],near:.1,far:50}}>
    <color attach="background" args={['#071728']}/>
    <Single pose={pose} framing={framing} phaseMark={phaseMark}/>
  </ThreeCanvas>;
