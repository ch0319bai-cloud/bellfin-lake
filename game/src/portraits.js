import { c, place, glow, oval, label, star } from './paint.js';
import { painted } from './lake.js';

const panda=()=>document.getElementById('panda');
export function seatedAngler({lean,nod,face,hop}) {
	oval(205,535,123,15,glow(205,532,128,'#140d0ade','#29190d00'));
	place(185,531-21*hop,lean);
	c.imageSmoothingQuality='high';
	c.drawImage(panda(),25,848,600,406,-148,-166,280,178);
	place(0,-149,nod);
	c.drawImage(panda(),face%2*600+50,face>1?421:0,550,414,-95,-130,190,143);
	c.restore();
	c.restore();
}

// 由肩和爪心反求肘位，再以肘部为接缝分段绘制。
export function limb(x,y,u,v,far) {
	const d=Math.hypot(u-x,v-y),k=d*0.4;
	place(x,y,Math.atan2(v-y,u-x));
	const bend=far?12:15+Math.max(0,145-d)*0.36;
	place(0,0,Math.atan2(bend,k)-0.24);
	const length=Math.hypot(bend,k);
	c.beginPath();
	c.roundRect(-33,-39,length+52,76,29);
	c.clip();
	c.drawImage(panda(),648,906,292,291,-31,-39,length+53,far?66:78);
	c.restore();
	place(k,bend,Math.atan2(-bend,d-k)+0.25);
	c.beginPath();
	c.roundRect(-25,-46,200,66,32);
	c.clip();
	c.drawImage(panda(),813,906,428,291,-24,-48,Math.hypot(bend,d-k)+45,far?66:78);
	c.restore();
	c.restore();
}

// 每列有六种鱼。单独标定透明留边，须、长尾和鳍都应完整落在同一格内。
const cells=[
	[25,14,475,244],[524,28,492,219],[12,265,498,234],[527,271,488,224],
	[6,532,503,218],[555,501,442,259],[17,757,485,291],[522,769,493,267],
	[10,1049,495,243],[523,1039,498,249],[8,1298,501,207],[518,1307,501,179]
];
const textures=[];
function specimen(id,form){
	const key=id*3+form;
	if(textures[key])return textures[key];
	const [x,y,w,h]=cells[id];
	const layer=document.createElement('canvas');
	layer.width=w;layer.height=h;
	const p=layer.getContext('2d');
	p.drawImage(document.getElementById('fish'),x,y,w,h,0,0,w,h);
	if(form){
		// 保留每一片鳞的明暗和透明鳍的透光率，实时着色版本只缓存在显存画布中。
		const image=p.getImageData(0,0,w,h),d=image.data;
		for(let i=0;i<d.length;i+=4){
			if(!d[i+3])continue;
			const u=i/4%w/w,v=Math.floor(i/4/w)/h;
			const l=(d[i]*0.26+d[i+1]*0.62+d[i+2]*0.12)/255;
			const lum=Math.pow(l,0.79);
			const hue=(u+0.38*v)*6.28;
			const gleam=Math.pow(l,4);
			const band=form===1?[1.67,1.03+0.19*v,0.13]:[0,1,2].map(k=>0.83+0.62*Math.cos(hue+2.094*k));
			for(let k=0;k<3;k++)d[i+k]=255*(lum*band[k]+gleam*(form===1?0.62:0.21));
		}
		p.putImageData(image,0,0);
	}
	return textures[key]=layer;
}
export function fishPortrait(id,x,y,size,angle,beat,form) {
	if(!painted)return false;
	const img=specimen(id,form);
	const w=id===5?207:252,h=w*img.height/img.width;
	place(x,y,angle+beat*0.13,size);
	c.imageSmoothingQuality='high';
	c.drawImage(img,0,-h/2,w,h);
	if(form&&beat) {
		for(let i=0;i<6;i++){
			const r=Math.max(0,Math.cos(i*2.1+beat*16));
			star(w*(0.22+i*0.08),h*0.16*Math.sin(i*2),r*5.2,'#fff9c9');
		}
	}
	c.restore();
	return true;
}

// 水中和起竿时共享同一剪影。函数没有接收任何与实际渔获身份有关的信息。
export function riverSpirit(x,y,size,angle,beat,above) {
	if(!painted)return false;
	place(x,y,angle+beat*0.27,size);
	if(!above)c.globalAlpha*=0.8;
	c.drawImage(document.getElementById('spirit'),-1,-57,273,116);
	if(above){
		c.shadowColor='#ffbf4a';c.shadowBlur=13;
		label('?',112,0,67,'#fff6be','center','bold','Georgia,serif');
		for(let j=0;j<7;j++)star(146+j*7,Math.sin(j*4+beat)*13,2+j%3,'#b6fff4');
	}
	c.restore();
	return true;
}
