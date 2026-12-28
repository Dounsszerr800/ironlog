// Original IRONLOG training mannequin. Coordinates in cm. Closed fitted suit
// panels share boundary samples and smooth normals across selection groups.
export function createFemaleModel(T){
 const root=new T.Group(), mat=new T.MeshBasicMaterial()
 const {sin,cos,abs,PI,exp}=Math
 const bell=(x,w)=>exp(-((x/w)**2)) 
 function loft(rows,side=1,region=()=>'',relief=()=>0,N=64,step=.65){
  const pos=[],faces=[],sets=new Map(), samples=[]
  for(let i=0;i<rows.length-1;i++){
   const a=rows[i],b=rows[i+1],p=rows[i-1]||a,q=rows[i+2]||b,h=b[0]-a[0],n=Math.ceil(h/step)
   for(let j=0;j<n;j++){
    const u=j/n
    samples.push(a.map((x,k)=>x+(b[k]-x)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*(b[k]-p[k])/(b[0]-p[0])-u*(q[k]-x)/(q[0]-a[0]))))
   }
  }
  samples.push(rows.at(-1))
  samples.forEach(([y,x,z,w,d],i)=>{
   for(let j=0;j<N;j++){
    const a=2*PI*j/N,s=sin(a),c=cos(a),r=relief(y,s,c)
    pos.push(side*(x+s*(w+r)),y,z+c*(d+r))
    if(!i)continue
    const l=(i-1)*N+j,m=(i-1)*N+(j+1)%N
    const tri=side>0?[l,m,l+N,m,m+N,l+N]:[l,l+N,m,m,l+N,m+N]
    const key=region((samples[i-1][0]+y)/2,sin(a+PI/N),cos(a+PI/N))
    if(!sets.has(key))sets.set(key,[])
    sets.get(key).push(...tri);faces.push(...tri)
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(faces);g.computeVertexNormals()
  for(const [key,idx] of sets){
   const part=new T.BufferGeometry()
   part.setAttribute('position',g.attributes.position);part.setAttribute('normal',g.attributes.normal);part.setIndex(idx)
   const mesh=new T.Mesh(part,mat)
   mesh.userData={layer:'muscle',ironlogExplicitGroup:key||null}
   mesh.name=key||'Suit';root.add(mesh)
  }
 }
 loft([[81,0,0,0,0],[85,0,0,10,7],[91,0,-1,15.7,10.6],[97,0,-1,15,10],[105,0,0,12,8.5],[112,0,0,10.8,8],[120,0,0,12.5,9],[127,0,.4,14,10],[133,0,1.3,15.3,11.3],[139,0,.5,16,10],[143,0,0,16,8],[146,0,0,10,6],[150,0,0,5,5],[158,0,0,5,5],[160,0,0,0,0]],1,
 (y,s,c)=>{
  const t=abs(s)
  if(c>0){
   if(y>126+4*t*t&&y<144-4*t&&t<.94&&t>.025)return 'Pectoraux'
   if(y>97+7*t&&y<126-3*t&&t<.61)return 'Abdos'
  }else{
   if(y>119+24*t&&y<151-6*t)return 'Trapèzes'
   if(y>106+8*t&&y<138&&t<.99&&t>.09)return 'Grands dorsaux'
  }
  return ''
 },(y,s,c)=>{
  const t=abs(s)
  if(c<0)return -.45*bell(t,.06)+.6*bell(y-135,7)*bell(t-.5,.3)
  return .85*bell(y-134,5)*bell(t-.47,.33)+bell(y-114,12)*(.7*bell(t-.27,.24)*(.7+.3*cos((y-115)*1.13))-.36*bell(t,.055))
 },112,.4)
 // High collar, helmet and tied hair
 loft([[152,0,4,0,0],[154,0,4,3.8,4],[158,0,2,6,7],[165,0,0,7.5,9],[170,0,-1,7,8],[174,0,-1,4,5],[175,0,-1,0,0]])
 loft([[164,0,-9,0,0],[167,0,-10,4,4],[171,0,-10,4.6,4.4],[175,0,-10,0,0]])
 for(const side of [-1,1]){
  loft([[69,28,2,0,0],[72,28,2,1.3,2],[77,27,2,1.9,3.6],[83,26,2,2.2,3],[87,25,2,2.4,2.6],[96,23,1,3.4,4],[103,21,0,4,4.6],[110,20,-1,3.1,3.5],[115,19,-1,3.4,4],[125,18,0,4.1,5],[132,18,0,4.5,5],[138,17,0,5.6,6.6],[142,16,0,4.5,5],[145,15,0,0,0]],side,
  (y,s,c)=>y>133-5*s?'Épaules':y>112+2*abs(s)?(c>.15?'Biceps':c<-.05?'Triceps':''):y>86&&y<109?'Avant-bras':'',
  (y,s,c)=>.5*bell(y-123,7)*c*c+.35*bell(y-100,6)*s*s)
  loft([[74,25,6,0,0],[76,25,5,1,1.2],[80,26,4,1.5,1.6],[82,26,3,0,0]],side,undefined,undefined,20)
  loft([[4,5,0,0,0],[8,5,0,3.2,3.6],[14,5,0,2.7,3.2],[24,5.5,-1,3.8,4.4],[34,6,-2,5.4,6.4],[40,6,-1,4.8,5.7],[46,6,1,4.1,4.6],[50,6,1,4.6,5.2],[55,6,.5,4.8,5.6],[65,7,0,6.7,8],[76,8,0,8,9.5],[85,8,-1,8.4,10],[91,8,-1,7.5,9],[97,7,-1,0,0]],side,
  (y,s,c)=>y>52+3*abs(s)&&y<85-4*s*s?(c>-.1&&s>-.91?'Quadriceps':c<-.23?'Ischio-jambiers':''):y>16+6*abs(s)&&y<45-3*s*s&&c<.12?'Mollets':'',
  (y,s,c)=>bell(y-69,12)*(c>0?.6*bell(s-.12,.36)-.3*bell(s+.37,.09)-.24*bell(s-.61,.09):-.4*bell(s,.12))+(c<0?bell(y-36,6)*(.65*bell(abs(s)-.4,.32)):0),80,.48)
  loft([[0,6,6,0,0],[.35,6,6,4.4,11],[2,6,6,4.6,11.3],[4,6,5,4.4,10.5],[6,5,2,3.8,7],[10,5,0,3.3,4],[12,5,0,0,0]],side)
 }
 mat.dispose()
 return root
}
