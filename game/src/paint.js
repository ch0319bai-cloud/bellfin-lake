// 场景缓存和主画布共用一套绘图原语，坐标始终以 1280 × 800 为基准。
export let c;
export function use(ctx) {
  c = ctx;
  c.lineJoin = c.lineCap = 'round';
}
export const TAU = Math.PI*2;
export function seedRandom(value) {
  return () => {
    value = (Math.imul(1664525,value)+1013904223) >>> 0;
    return value/4294967296;
  };
}
export function grad(y1,y2,...stops) {
  const g = c.createLinearGradient(0,y1,0,y2);
  stops.forEach((v,i) => g.addColorStop(i/(stops.length-1),v));
  return g;
}
export function glow(x,y,r,inner,outer) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,inner);
  g.addColorStop(1,outer);
  return g;
}
function ink(shape, fill, edge, width) {
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(shape);
  }
}
export function path(d, fill, edge, width=1) {
  ink(new Path2D(d),fill,edge,width);
}
export function line(d, color, width=1) {
  path(d,null,color,width);
}
export function box(x,y,w,h,r,fill,edge,width=1) {
  const p = new Path2D();
  p.roundRect(x,y,w,h,r);
  ink(p,fill,edge,width);
}
export function oval(x,y,rx,ry,fill,edge,width=1,angle=0) {
  const p = new Path2D();
  p.ellipse(x,y,rx,ry,angle,0,TAU);
  ink(p,fill,edge,width);
}
export function place(x,y,angle=0,sx=1,sy=sx) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(sx,sy);
}
export function star(x,y,r,color) {
  place(x,y,0,r);
  path('M0 -1 Q.11 -.12 .78 0 Q.11 .12 0 1 Q-.11 .12 -.78 0 Q-.11 -.12 0 -1',color);
  c.restore();
}
export function label(str,x,y,size,color,align='left',weight=700,font='Trebuchet MS, Arial, sans-serif') {
  c.font = weight+' '+size+'px '+font;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str,x,y);
}
