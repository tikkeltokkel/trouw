import{t as e}from"./blik.DBfp_8qk.js";var t=`#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`,n=`#version 300 es
precision highp float; in vec2 uv; out vec4 kleur;
uniform sampler2D beeld, diep; uniform vec2 P, fonkel; uniform float t, asp;
void main(){
  // De rand van de tekening blijft stil, zoals een raam waar je door kijkt.
  vec2 a=smoothstep(vec2(.004),vec2(.05,.05*asp),uv)*smoothstep(vec2(.004),vec2(.05,.05*asp),1.-uv); float rand=a.x*a.y;
  vec2 k=P*vec2(.032,.032*asp)*rand, q=uv;
  for(int i=0;i<7;i++) q=mix(q,uv-k*(texture(diep,q).r-.35),.8);
  vec4 m=texture(diep,q);
  q-=P*vec2(.0062,.0042)*m.g;
  q-=vec2(sin(t*.9+uv.y*13.+uv.x*6.),cos(t*1.15+uv.x*12.)*asp)*.0036*m.b*rand;
  vec3 c=texture(beeld,q).rgb;
  // reliëf: licht dat meedraait
  vec2 e=vec2(.006,0.); vec2 g=vec2(texture(diep,q+e).r-texture(diep,q-e).r,texture(diep,q+e.yx).r-texture(diep,q-e.yx).r);
  float l=dot(g,P+vec2(-.25,-.35)); c-=clamp(-l,0.,.4)*vec3(.24,.18,.08)*rand;
  if(fonkel.x>0.){ // de ring
    vec2 f=(uv-fonkel-k*.45)*vec2(asp,1.); float w=pow(max(0.,sin(t*1.25)),10.); f=abs(f);
    float ster=exp(-f.x*42.)*exp(-f.y*420.)+exp(-f.y*42.)*exp(-f.x*420.)+exp(-dot(f,f)*2600.);
    c=mix(c,vec3(.93,.70,.24),clamp(ster*w*1.1,0.,1.)); c=mix(c,vec3(1.),clamp(exp(-dot(f,f)*9000.)*w*1.4,0.,1.));
  }
  kleur=vec4(c,1.);
}`,r=new Set,i=0;function a(e){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)??`shader`);return r}async function o(e,t){let n=e.querySelector(`img`),i=e.querySelector(`.doek`),o=document.createElement(`canvas`),c=o.getContext(`webgl2`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!c)return;let l=new Image;l.src=e.dataset.diepte,await Promise.all([n.decode(),l.decode()]);let u=a(c);c.useProgram(u),c.bindBuffer(c.ARRAY_BUFFER,c.createBuffer()),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),c.STATIC_DRAW),c.enableVertexAttribArray(0),c.bindAttribLocation(u,0,`p`),c.vertexAttribPointer(c.getAttribLocation(u,`p`),2,c.FLOAT,!1,0,0),c.pixelStorei(c.UNPACK_COLORSPACE_CONVERSION_WEBGL,c.NONE),[n,l].forEach((e,t)=>{c.activeTexture(c.TEXTURE0+t),c.bindTexture(c.TEXTURE_2D,c.createTexture()),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,e);for(let e of[c.TEXTURE_WRAP_S,c.TEXTURE_WRAP_T])c.texParameteri(c.TEXTURE_2D,e,c.CLAMP_TO_EDGE);c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,t?c.LINEAR:c.LINEAR_MIPMAP_LINEAR),t||c.generateMipmap(c.TEXTURE_2D)});let d=Object.fromEntries([`beeld`,`diep`,`P`,`fonkel`,`t`,`asp`].map(e=>[e,c.getUniformLocation(u,e)]));c.uniform1i(d.beeld,0),c.uniform1i(d.diep,1),o.addEventListener(`webglcontextlost`,()=>{o.remove(),r.delete(f)});let f={el:e,vlak:i,canvas:o,gl:c,u:d,zaad:t,kracht:Number(e.dataset.kracht??1),x:0,y:0,asp:n.naturalWidth/n.naturalHeight,fonkel:(e.dataset.fonkel??`-1,-1`).split(`,`).map(Number)};return s(f,performance.now()),i.append(o),f}function s(t,n){let{gl:r,u:i,canvas:a,el:o}=t,s=t.vlak.getBoundingClientRect(),[c,l]=e(s,n,t.zaad*2.1);t.x+=(c-t.x)*.07,t.y+=(l-t.y)*.07;let u=Math.round(t.vlak.clientWidth*Math.min(devicePixelRatio,2)),d=Math.round(t.vlak.clientHeight*Math.min(devicePixelRatio,2));(a.width!==u||a.height!==d)&&(a.width=u,a.height=d,r.viewport(0,0,u,d)),r.uniform2f(i.P,t.x*t.kracht,t.y*t.kracht),r.uniform2f(i.fonkel,t.fonkel[0],t.fonkel[1]),r.uniform1f(i.t,(n/1e3+t.zaad*3)%1e3),r.uniform1f(i.asp,t.asp),r.drawArrays(r.TRIANGLES,0,3),o.style.transform=`perspective(1100px) rotateY(${(t.x*3.5).toFixed(2)}deg) rotateX(${(-t.y*2.5).toFixed(2)}deg)`}function c(e){i=0;for(let t of r)s(t,e);r.size&&(i=requestAnimationFrame(c))}if(!matchMedia(`(prefers-reduced-motion: reduce)`).matches){let e=new Map,t=new IntersectionObserver(t=>t.forEach(async t=>{let n=t.target;t.isIntersecting&&!e.has(n)&&e.set(n,o(n,e.size).catch(e=>{console.warn(`Schilderij blijft stil:`,e)}));let a=await e.get(n);a&&a.canvas.isConnected&&(t.isIntersecting?(r.add(a),i||=requestAnimationFrame(c)):r.delete(a))}),{rootMargin:`15%`});document.querySelectorAll(`[data-diepte]`).forEach(e=>t.observe(e))}