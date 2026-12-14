import { c, use, place, seedRandom } from './paint.js';

// 固定视角的正交投影。先在物体局部坐标求可见曲面、法线和光照，再缓存静止的材质层。
export function bake(width,height,zoom,draw) {
  const main=c;
  const sheet=document.createElement('canvas');
  sheet.width=Math.ceil(width*zoom);
  sheet.height=Math.ceil(height*zoom);
  use(sheet.getContext('2d'));
  c.scale(zoom,zoom);
  draw();
  use(main);
  return sheet;
}

export function surface(width,height,detail,shader) {
  const target=document.createElement('canvas');
  target.width=Math.ceil(width*detail);
  target.height=Math.ceil(height*detail);
  const context=target.getContext('2d');
  const pixels=context.createImageData(target.width,target.height);
  const data=pixels.data;
  let k=0;
  for(let y=0;y<target.height;y++) {
    for(let x=0;x<target.width;x++,k+=4) {
      const result=shader((x+0.5)/detail,(y+0.5)/detail);
      if(!result) continue;
      data[k]=result[0];
      data[k+1]=result[1];
      data[k+2]=result[2];
      data[k+3]=result[3]??255;
    }
  }
  context.putImageData(pixels,0,0);
  return target;
}

// 暖色主光、天空漫反射、来自湖面的冷色反光以及边缘透光。
export function light(rgb,nx,ny,nz,texture=1,shine=0) {
  const sun=Math.max(0,nx*0.57-ny*0.73+nz*0.38);
  const rim=(1-nz)**2*Math.max(0,nx-ny);
  const spec=Math.max(0,nx*0.34-ny*0.44+nz*0.83)**24*shine;
  const bounce=Math.max(0,ny)*0.72;
  const scale=(0.46+0.34*nz+sun*0.49)*texture;
  return [rgb[0]*scale+rim*118+spec+sun*10,
    rgb[1]*scale+rim*79+spec+bounce*19+4,
    rgb[2]*(scale-0.09*sun)+rim*36+spec+bounce*34+9];
}

const volumes=new Map();
export function ellipsoid(x,y,rx,ry,material,tilt=0,fuzz=0,shine=0) {
  const key=[rx,ry,material,shine,fuzz].join(',');
  if(!volumes.has(key)) {
    const rng=seedRandom(287);
    const texture=surface(rx*2,ry*2,2,(u,v)=>{
      const a=u/rx-1, b=v/ry-1;
      const depth=1-a*a-b*b;
      if(depth<0) return;
      const z=Math.sqrt(depth);
      const n=Math.hypot(a, b*rx/ry,z);
      const albedo=typeof material==='function'?material(a,b,z):material;
      return light(albedo,a/n,b*rx/ry/n,z/n,1+(rng()-0.5)*fuzz,shine);
    });
    volumes.set(key,texture);
  }
  place(x,y,tilt);
  c.drawImage(volumes.get(key),-rx,-ry,rx*2,ry*2);
  c.restore();
}
