// 仅在钓鱼时钟前进时更新。摇柄随手指加减速，抬臂先于身体重心移动。
const rest=()=>({turn:2.65,speed:0,back:0,reach:0,lift:0,bend:0,dip:0,hop:0,face:0,sweep:0});
export function moveAngler(s,dt,reading) {
	const p=s.pose??=rest(),a=s.age,phase=s.phase;
	const won=phase==='catch',lost=s.escaped&&phase==='ready'&&a<1.65;
	const hook=phase==='hook',fight=phase==='fight',cast=phase==='cast';
	const hold=fight&&s.down&&!reading;
	const ease=(key,to,rate)=>p[key]+=(to-p[key])*(1-Math.exp(-rate*dt));
	ease('speed',hold?10+4*s.tension:0,hold?17:10);
	p.turn+=dt*p.speed;
	const wind=phase==='charge'?0.31+0.69*s.power:0;
	const strike=hook?0.57+0.63*Math.exp(-a*4):0;
	const pull=fight?0.16+s.tension*0.6+(hold?0.2:0)+0.09*Math.sin(p.turn):0;
	const recoil=lost&&a<0.13?0.78:0;
	const jump=won?Math.max(0,Math.sin(10*a))*Math.exp(-a*2.2):0;
	ease('sweep',0,6);
	ease('hop',jump,31);
	ease('dip',lost&&a>0.14&&a<1.38?1:0,9);
	ease('lift',wind+strike+pull+recoil+(won?0.61+jump*0.66:0),hook||lost?29:17);
	ease('reach',cast?Math.sin(Math.PI*Math.min(1,a/0.5))**0.7:phase==='bite'?0.38:0,19);
	ease('back',p.lift-p.reach,10);
	ease('bend',hook||fight?0.48+0.26*s.jump+0.19*s.tension:won?0.34:0,19);
	p.face=won?1:lost&&a>0.11?2:hook||fight||wind>0.65?3:0;
}

// 从髋关节到肩、握把、线轮共用同一坐标系。只读姿态，渲染不推进时钟。
export function stance(s,painted) {
	const p=s.pose||rest(),t=s.time;
	const {back,lift,reach,bend,dip,turn,face,hop}=p;
	const lean=-0.145*back+0.011*Math.sin(t*2)+0.12*dip+0.09*p.sweep;
	const nod=0.27*dip-0.15*hop+0.08*reach+0.022*Math.sin(t*3);
	const x=(painted?287:292)-13*lift+18*reach+10*dip+21*p.sweep;
	const y=(painted?394:440)-44*lift+20*reach+34*dip-21*hop+2*Math.sin(t*2);
	const pitch=0.37*reach-0.38*lift+0.28*dip+0.15*p.sweep;
	const angle=-1.18+pitch;
	const dx=Math.cos(angle),dy=Math.sin(angle);
	const tip=-0.54+pitch-0.32*lift+0.13*bend;
	const length=331-56*bend;
	const tx=x+length*Math.cos(tip),ty=Math.max(119,y+length*Math.sin(tip));
	const k=134+77*bend;
	return {x,y,lean,nod,face,hop,turn,angle,dx,dy,tx,ty,cx:x+k*dx,cy:y+k*dy};
}
