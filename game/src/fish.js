import { c, place } from './paint.js';
import { fishPortrait } from './portraits.js';

// 水墨版沿用原创手绘图形，离线绘图源文件在 tools/paint-fish.js。
export function drawFish(id,x,y,scale,angle=0,beat=0,form=0) {
	if(fishPortrait(id,x,y,scale,angle,beat,form))return;
	const n=id*3+form;
	place(x,y,angle+beat*0.13,scale);
	c.drawImage(document.getElementById('school'),n%6*720,Math.floor(n/6)*512,720,512,-50,-128,360,256);
	c.restore();
}
