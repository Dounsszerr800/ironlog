// Original schematic 3D mannequin. Muscle regions are illustrative, not medical anatomy.
export function femaleModel(THREE) {
  const root = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({color:0x852d32});
  function part(name,x,y,z,rx,ry,rz,angle=0,group=null){
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material);
    mesh.name=name; mesh.position.set(x,y,z); mesh.scale.set(rx,ry,rz); mesh.rotation.z=angle;
    mesh.userData=group?{layer:'muscle',ironlogExplicitGroup:group}:{layer:'skeleton'};
    root.add(mesh); return mesh;
  }
  part('Tête',0,1.76,0,.24,.31,.23);
  part('Cou',0,1.42,0,.13,.22,.13);
  part('Thorax',0,.99,0,.40,.48,.21);
  part('Taille',0,.48,0,.29,.39,.19);
  part('Bassin',0,.08,0,.43,.32,.23);
  for(const s of [-1,1]){
    const p=(n,x,y,z,a,b,c,r=0,g=null)=>part(n,s*x,y,z,a,b,c,s*r,g);
    p('Pectoraux',.19,1.08,.17,.19,.16,.095,0,'Pectoraux');
    p('Trapèzes',.17,1.25,-.14,.20,.19,.10,.55,'Trapèzes');
    p('Dorsaux',.24,.82,-.16,.16,.32,.10,-.18,'Grands dorsaux');
    for(let i=0;i<3;i++)p('Abdominaux',.10,.81-i*.19,.19,.10,.10,.055,0,'Abdos');
    p('Épaule',.43,1.14,0,.16,.20,.17,.22,'Épaules');
    p('Bras',.53,.81,0,.115,.30,.12,.23);
    p('Biceps',.53,.83,.09,.10,.24,.08,.23,'Biceps');
    p('Triceps',.53,.83,-.09,.10,.24,.08,.23,'Triceps');
    p('Avant-bras',.65,.32,0,.105,.29,.11,.20,'Avant-bras');
    p('Main',.71,-.02,0,.085,.15,.07,.15);
    p('Cuisse',.22,-.43,0,.20,.49,.20,-.06);
    p('Quadriceps',.23,-.43,.14,.16,.43,.11,-.06,'Quadriceps');
    p('Ischios',.23,-.43,-.14,.16,.42,.11,-.06,'Ischio-jambiers');
    p('Genou',.25,-.91,0,.13,.15,.13);
    p('Jambe',.26,-1.30,0,.12,.40,.12);
    p('Mollets',.26,-1.23,-.08,.14,.32,.13,0,'Mollets');
    p('Pied',.27,-1.77,.10,.13,.11,.24);
  }
  return root;
}
