// Dark borders are baked as distances on the surface, independent of status.
// The outer stroke is a back-face shell, excluded from hit tests.
export function inkShell(T) {
  return new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.);
        mv.xyz += normalize(normalMatrix * normal) * 0.0128;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `void main(){gl_FragColor=vec4(.062,.055,.073,1.);}`
  });
}
export function inkPanel(T){
  return new T.ShaderMaterial({
    vertexColors:true,
    uniforms:{
      tone:{value:new T.Color('#49474d')},focus:{value:0},
      selectedFill:{value:new T.Color('#20c576')},
      selectedLine:{value:new T.Color('#06452c')}
    },
    vertexShader:`
      varying float lineDistance;
      varying vec3 n;
      void main(){
        lineDistance = color.r * 2.7;
        n=normalMatrix * normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 tone;
      uniform float focus;
      uniform vec3 selectedFill;
      uniform vec3 selectedLine;
      varying float lineDistance;
      varying vec3 n;
      void main(){
        vec3 N=normalize(n);
        float px=clamp(fwidth(lineDistance)*.5,.075,.36);
        float fill=smoothstep(.545-px,.545+px,lineDistance);
        float shade=.97+.06*N.y-.055*N.x-.12*(1.-abs(N.z));
        vec3 base=mix(tone,selectedFill,focus)*shade;
        vec3 stroke=mix(vec3(.005,.004,.006),selectedLine,focus);
        gl_FragColor=vec4(mix(stroke,base,fill),1.);
        #include <colorspace_fragment>
      }`
  });
}
