// Stylized adaptation of Écorché, CC BY-SA 4.0; see ATTRIBUTION.md.
// Preserve every source mesh and its anatomical metadata. This is not a
// clinically accurate female anatomy model or a representation of an ideal body.
export function adaptFemaleModel(THREE, root) {
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  const center = bounds.getCenter(new THREE.Vector3());
  const height = bounds.max.y - bounds.min.y;
  if (!Number.isFinite(height) || height <= 0) return root;
  // Continuous, modest regional deformation; identical mapping for all tissues.
  const profile = [[0,1,1],[.32,1,1],[.46,1.035,1.02],[.53,1.06,1.025],[.62,.98,1],[.73,.94,.98],[.82,.94,.98],[.90,1,1],[1,1,1]];
  function factors(t) {
    for(let i=1;i<profile.length;i++) if(t<=profile[i][0]) {
      const a=profile[i-1], b=profile[i];
      const u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
      const s=u*u*(3-2*u);
      const ds=6*u*(1-u)/((b[0]-a[0])*height);
      return [a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s,(b[1]-a[1])*ds,(b[2]-a[2])*ds];
    }
    return [1,1,0,0];
  }
  const v=new THREE.Vector3();
  root.traverse(node=>{
    if(!node.isMesh || !node.geometry?.getAttribute('position')) return;
    const geometry=node.geometry.clone();
    const source=node.geometry.attributes.position;
    const original=node.geometry.attributes.normal;
    const pos=new THREE.BufferAttribute(new Float32Array(source.count*3),3);
    const normals=original && new THREE.BufferAttribute(new Float32Array(source.count*3),3);
    const n=new THREE.Vector3();
    const worldNormal=new THREE.Matrix3().getNormalMatrix(node.matrixWorld);
    const localNormal=worldNormal.clone().invert();
    const inverse=node.matrixWorld.clone().invert();
    for(let i=0;i<pos.count;i++) {
      v.fromBufferAttribute(source,i).applyMatrix4(node.matrixWorld);
      const [sx,sz,dx,dz]=factors((v.y-bounds.min.y)/height);
      // Inverse transpose of the local deformation preserves smooth shading.
      if(original) {
        n.fromBufferAttribute(original,i).applyMatrix3(worldNormal);
        n.x/=sx;
        n.z/=sz;
        n.y-=n.x*(v.x-center.x)*dx+n.z*(v.z-center.z)*dz;
        n.applyMatrix3(localNormal).normalize();
        normals.setXYZ(i,n.x,n.y,n.z);
      }
      v.x=center.x+(v.x-center.x)*sx;
      v.z=center.z+(v.z-center.z)*sz;
      v.applyMatrix4(inverse);
      pos.setXYZ(i,v.x,v.y,v.z);
    }
    geometry.setAttribute('position',pos);
    if(normals) geometry.setAttribute('normal',normals);
    else geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    node.geometry=geometry;
  });
  return root;
}
