/* The wallpaper: a sheet of silk drawn live. It sways slowly and moves through these colours one after another. */
window.SILK=(()=>{
const C=[['Indigo','#14205f','#3350c8','#a9bcff'],['Jamun','#321a5c','#7345b4','#e3bfff'],['Rani pink','#7a1146','#cf3575','#ffb9c6'],['Kumkum','#86201b','#d84a2c','#ffc79f'],['Banana leaf','#123f2c','#2f8050','#d5ee9f'],['Peacock','#063f4d','#0e7f8b','#9cebd8']];
const HOLD=26,MIX=9,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,S=[],heard=[];let i=new Date().getHours()%C.length,from=i,t0=0,now=C[i].slice(1).map(rgb),last=0;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;uniform vec2 r;uniform float t,n;uniform vec3 a,b,c;
float H(vec2 p){float w=p.x*.92-p.y*.55;w+=.17*sin(p.y*1.9+t*.11+p.x*.7)+.06*sin(p.y*4.1-t*.09+p.x*2.);float q=w*5.2+1.1*sin(w*2.3+t*.05);
 float f=.5+.5*sin(q);f=f*f*(3.-2.*f);float g=.5+.5*sin(q*2.7+p.y*1.4+t*.07);return f*.16+g*g*.022;}
float R(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/r;float k=r.x/r.y,z=k<1.?1.25:1.;vec2 p=vec2((u.x-.5)*k,u.y-.5)*z;
 float quiet=exp(-dot((u-vec2(.5,.57))*vec2(2.1,2.6),(u-vec2(.5,.57))*vec2(2.1,2.6)));float e=.004,h=H(p);
 vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e*(1.-.62*quiet);vec3 N=normalize(vec3(-g*1.5,1.));
 vec3 L=normalize(vec3(-.55,.6,.62));float d=max(dot(N,L),0.),s=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),18.);
 float v=clamp(.16+d*.95-(1.-h*6.)*.05,0.,1.);vec3 o=mix(a,b,smoothstep(.12,.86,v));o=mix(o,c,s*.42*(1.-.75*quiet)+.1*smoothstep(.0,1.,u.y)*(1.-quiet));
 o*=1.-.13*quiet;o=mix(o,o*vec3(.34,.34,.42)+vec3(.012,.014,.04),n);gl_FragColor=vec4(o+(R(gl_FragCoord.xy)-.5)*.018,1.);}`;
const add=(cv,night=0,skip)=>{const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)return;const mk=(y,s)=>{const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const o={cv,gl,night,skip,on:true,U:Object.fromEntries('r t n a b c'.split(' ').map(k=>[k,gl.getUniformLocation(P,k)]))},fit=()=>{const q=Math.min(1,1300/Math.max(cv.clientWidth,cv.clientHeight,1));cv.width=Math.max(2,cv.clientWidth*q);cv.height=Math.max(2,cv.clientHeight*q);gl.viewport(0,0,cv.width,cv.height);o.dirty=1};
 new ResizeObserver(fit).observe(cv);new IntersectionObserver(E=>o.on=E[0].isIntersecting).observe(cv);cv.addEventListener('webglcontextlost',()=>{o.on=false;S.splice(S.indexOf(o),1);cv.remove()});fit();S.push(o)};
const tell=()=>heard.forEach(f=>f(C[i][0],C[i][2]));
const go=()=>{from=now;i=(i+1)%C.length;t0=performance.now();tell()};from=now;t0=-1e9;let born=performance.now();
const draw=t=>{requestAnimationFrame(draw);if(t-last<30)return;last=t;const to=C[i].slice(1).map(rgb),m=Math.min(1,(t-Math.max(t0,-1e8))/(MIX*1e3)*(go.fast||1)),e=calm?1:m*m*(3-2*m);now=from.map((x,j)=>x.map((v,k)=>v+(to[j][k]-v)*e));
 if(!calm&&t-Math.max(t0,born)>(HOLD+MIX)*1e3){go.fast=1;go()}
 for(const o of S)if(o.on&&(!calm||o.dirty||e<1||o.i!=i)&&!(o.skip&&o.skip())){o.dirty=0;o.i=i;const g=o.gl,U=o.U;g.uniform2f(U.r,o.cv.width,o.cv.height);g.uniform1f(U.t,calm?6:t/1e3+6);g.uniform1f(U.n,o.night);['a','b','c'].forEach((k,j)=>g.uniform3fv(U[k],now[j]));g.drawArrays(g.TRIANGLES,0,3)}};
requestAnimationFrame(draw);
return{add,next:()=>{go.fast=6;go()},on:f=>{heard.push(f);f(C[i][0],C[i][2])},list:S,set:n=>{i=n;from=now=C[n].slice(1).map(rgb)}}})();
