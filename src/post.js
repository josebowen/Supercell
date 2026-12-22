// Haze, bloom and the final grade. The haze is ray-marched through each lamp's real shadow map, so figures cut shafts in it.
import * as THREE from 'three';
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const NL = 3;
export function makePost(R) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
  const main = rt({ depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const vA = rt(), vB = rt(), B = Array.from({ length: 5 }, () => rt()), U5 = Array.from({ length: 4 }, () => rt());
  const pass = (mat, t) => { quad.material = mat; R.setRenderTarget(t); R.render(qs, qc); };
  const mk = (fs, u, d = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, defines: d, depthTest: false, depthWrite: false });
  const lampU = {}; for (let i = 0; i < NL; i++) Object.assign(lampU, { [`sm${i}`]: { value: null }, [`mt${i}`]: { value: new THREE.Matrix4() } });
  const vol = mk(`precision highp sampler2DShadow;
    varying vec2 vUv; uniform sampler2D tD; uniform mat4 iP, iV; uniform vec3 cp; uniform float t, dens; uniform vec3 lp[3], ld[3], lc[3]; uniform vec2 la[3]; uniform sampler2DShadow sm0, sm1, sm2; uniform mat4 mt0, mt1, mt2; uniform float on[3]; uniform float steps;
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float haze(vec3 p){float a=n3(p*.55+vec3(t*.05,-t*.02,t*.03));float b=n3(p*1.7+vec3(-t*.07,t*.03,t*.02));return .25+1.15*a*(.55+.9*b);}
    float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    vec2 cone(vec3 ro,vec3 rd,vec3 P,vec3 D,float ca){vec3 co=ro-P;float c2=ca*ca,dv=dot(rd,D),cv=dot(co,D);float a=dv*dv-c2,b=2.*(dv*cv-dot(rd,co)*c2),c=cv*cv-dot(co,co)*c2,q=b*b-4.*a*c;if(q<0.)return vec2(1.,-1.);q=sqrt(q);float t0=(-b-q)/(2.*a),t1=(-b+q)/(2.*a),lo=min(t0,t1),hi=max(t0,t1);if(a<0.){float m=.5*(lo+hi);if(dot(ro+rd*m-P,D)<0.)return vec2(1.,-1.);return vec2(lo,hi);}return dv>0.?vec2(hi,1e4):vec2(-1e4,lo);}
    vec3 march(int k,sampler2DShadow sm,mat4 mt,vec3 ro,vec3 rd,float far,float j){if(on[k]<.001)return vec3(0.);vec2 s=cone(ro,rd,lp[k],ld[k],la[k].x);s=vec2(max(s.x,0.),min(s.y,far));if(s.y<=s.x)return vec3(0.);s.y=min(s.y,s.x+16.);float n=steps,dt=(s.y-s.x)/n,a=0.;
      for(float i=0.;i<n;i++){vec3 p=ro+rd*(s.x+(i+j)*dt);vec3 v=p-lp[k];float d2=dot(v,v),d=sqrt(d2);vec3 u=v/d;float co=dot(u,ld[k]),f=smoothstep(la[k].x,la[k].y,co);vec4 q=mt*vec4(p,1.);vec3 c=q.xyz/q.w;float sh=1.;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)sh=texture(sm,vec3(c.xy,c.z-.0012));float g=.55,cs=dot(u,rd);float ph=(1.-g*g)/pow(1.+g*g-2.*g*cs,1.5);a+=f*sh*ph*haze(p)/max(d2,1.2);}
      return lc[k]*a*dt;}
    void main(){float z=texture2D(tD,vUv).x;vec4 h=iP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 vp=h.xyz/h.w;float far=length(vp);vec3 rd=normalize((iV*vec4(vp,0.)).xyz);float j=ign(gl_FragCoord.xy);
      vec3 c=march(0,sm0,mt0,cp,rd,far,j)+march(1,sm1,mt1,cp,rd,far,j)+march(2,sm2,mt2,cp,rd,far,j);gl_FragColor=vec4(c*dens,far);}`,
  { tD: { value: main.depthTexture }, iP: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, cp: { value: new THREE.Vector3() }, t: { value: 0 }, dens: { value: 0.02 }, steps: { value: 18 }, lp: { value: Array.from({ length: 3 }, () => new THREE.Vector3()) }, ld: { value: Array.from({ length: 3 }, () => new THREE.Vector3(0, -1, 0)) }, lc: { value: Array.from({ length: 3 }, () => new THREE.Vector3()) }, la: { value: Array.from({ length: 3 }, () => new THREE.Vector2(0.9, 0.95)) }, on: { value: [0, 0, 0] }, ...lampU });
  const blur = mk(`varying vec2 vUv; uniform sampler2D tx; uniform vec2 d; void main(){vec4 c=texture2D(tx,vUv);vec3 s=c.rgb;float w=1.;for(int i=1;i<=4;i++){float g=exp(-float(i*i)/9.);for(int k=-1;k<=1;k+=2){vec4 q=texture2D(tx,vUv+d*float(i*k));float a=g*exp(-abs(q.a-c.a)*1.2);s+=q.rgb*a;w+=a;}}gl_FragColor=vec4(s/w,c.a);}`, { tx: { value: null }, d: { value: new THREE.Vector2() } });
  const down = mk(`varying vec2 vUv; uniform sampler2D tx, tv; uniform vec2 d; uniform float first; vec3 S(vec2 u){vec3 c=texture2D(tx,u).rgb;if(first>.5){c+=texture2D(tv,u).rgb;c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.6,l);}return c;} void main(){gl_FragColor=vec4((S(vUv)*4.+S(vUv+d)+S(vUv-d)+S(vUv+vec2(d.x,-d.y))+S(vUv+vec2(-d.x,d.y)))/8.,1.);}`, { tx: { value: null }, tv: { value: null }, d: { value: new THREE.Vector2() }, first: { value: 0 } });
  const up = mk(`varying vec2 vUv; uniform sampler2D tx, ty; uniform vec2 d; void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(2.-abs(float(i)))*(2.-abs(float(j)))/16.;c+=texture2D(tx,vUv+d*vec2(i,j)).rgb*w;}gl_FragColor=vec4(c+texture2D(ty,vUv).rgb,1.);}`, { tx: { value: null }, ty: { value: null }, d: { value: new THREE.Vector2() } });
  const fin = mk(`varying vec2 vUv; uniform sampler2D tx, tv, tb; uniform float ex, t, vg, fade; uniform vec2 rs;
    vec3 aces(vec3 v){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=A*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(B*(a/b),0.,1.);}
    float r1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(tx,vUv).rgb+texture2D(tv,vUv).rgb+texture2D(tb,vUv).rgb*.09;vec2 q=vUv-.5;c*=mix(1.,smoothstep(.95,.25,length(q*vec2(1.,.9))),vg);c=aces(c*ex*fade);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(r1(vUv*rs+fract(t))-.5)*.022;gl_FragColor=vec4(c,1.);}`, { tx: { value: main.texture }, tv: { value: vA.texture }, tb: { value: U5[0].texture }, ex: { value: 1 }, t: { value: 0 }, vg: { value: 0.75 }, fade: { value: 1 }, rs: { value: new THREE.Vector2() } });
  let W = 0, H = 0, vs = 0.5; const dir = new THREE.Vector3(), wp = new THREE.Vector3();
  return {
    main, fin, vol,
    size(w, h, volScale = 0.5) { W = Math.max(4, w | 0); H = Math.max(4, h | 0); vs = volScale; main.setSize(W, H); const a = Math.max(2, (W * vs) | 0), b = Math.max(2, (H * vs) | 0); vA.setSize(a, b); vB.setSize(a, b); B.forEach((q, i) => q.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); U5.forEach((q, i) => q.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); fin.uniforms.rs.value.set(W, H); },
    render(scene, cam, spots, t, out = null) {
      R.setRenderTarget(main); R.render(scene, cam); const u = vol.uniforms; u.iP.value.copy(cam.projectionMatrixInverse); u.iV.value.copy(cam.matrixWorld); u.cp.value.setFromMatrixPosition(cam.matrixWorld); u.t.value = t; fin.uniforms.t.value = t;
      spots.forEach((s, i) => { const k = s.visible && s.shadow.map && s.shadow.map.depthTexture ? 1 : 0; u.on.value[i] = k && s.intensity > 0.001 ? 1 : 0; if (!k) return; s.getWorldPosition(wp); s.target.getWorldPosition(dir).sub(wp).normalize(); u.lp.value[i].copy(wp); u.ld.value[i].copy(dir); u.lc.value[i].set(s.color.r, s.color.g, s.color.b).multiplyScalar(s.intensity); u.la.value[i].set(Math.cos(s.angle), Math.cos(s.angle * (1 - s.penumbra))); u[`sm${i}`].value = s.shadow.map.depthTexture; u[`mt${i}`].value.copy(s.shadow.matrix); });
      pass(vol, vA); for (const [a, b, x, y] of [[vA, vB, 1, 0], [vB, vA, 0, 1]]) { blur.uniforms.tx.value = a.texture; blur.uniforms.d.value.set(x / vA.width, y / vA.height); pass(blur, b); }
      let src = main; B.forEach((q, i) => { down.uniforms.tx.value = src.texture; down.uniforms.tv.value = vA.texture; down.uniforms.first.value = i ? 0 : 1; down.uniforms.d.value.set(1 / q.width, 1 / q.height); pass(down, q); src = q; });
      let s2 = B[4]; for (let i = 3; i >= 0; i--) { up.uniforms.tx.value = s2.texture; up.uniforms.ty.value = B[i].texture; up.uniforms.d.value.set(1 / s2.width, 1 / s2.height); pass(up, U5[i]); s2 = U5[i]; }
      pass(fin, out);
    },
  };
}
