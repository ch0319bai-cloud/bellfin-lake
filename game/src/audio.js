// 原创分解和弦、短旋律及浮漂铃声。全部波形、噪声均从本地音频上下文产生。
import { scores, song, measure } from './score.js';
export class LakeAudio {
	constructor() {
		this.beat=0;
		this.next=0;
	}
	unlock() {
		if(!this.ctx) {
			this.ctx=new AudioContext();
			this.bus=this.ctx.createGain();
			this.bus.gain.value=0.52;
			this.bus.connect(this.ctx.destination);
			this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate*0.5,this.ctx.sampleRate);
			const data=this.noise.getChannelData(0);
			for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
		}
		if(this.ctx.state==='suspended') this.ctx.resume();
	}
	note(hz,length,level,delay=0,type='sine',end=hz,bus=this.bus,attack=.012,hold=0) {
		const ac=this.ctx, t=ac.currentTime+delay;
		const wave=ac.createOscillator(), volume=ac.createGain();
		wave.type=type;
		wave.frequency.setValueAtTime(hz,t);
		wave.frequency.exponentialRampToValueAtTime(end,t+(hold?.086:length));
		volume.gain.setValueAtTime(0,t);
		volume.gain.linearRampToValueAtTime(level,t+attack);
		if(hold)volume.gain.linearRampToValueAtTime(level*.78,t+attack+hold);
		volume.gain.exponentialRampToValueAtTime(0.0001,t+length);
		wave.connect(volume).connect(bus);
		wave.start(t);
		wave.stop(t+length);
	}
	water(up) {
		const ac=this.ctx, t=ac.currentTime;
		const noise=ac.createBufferSource(), filter=ac.createBiquadFilter(), volume=ac.createGain();
		noise.buffer=this.noise;
		filter.type='bandpass';
		filter.frequency.setValueAtTime(up?320:2500,t);
		filter.frequency.exponentialRampToValueAtTime(up?3200:300,t+0.32);
		volume.gain.setValueAtTime(0,t);
		volume.gain.linearRampToValueAtTime(up?0.22:0.44,t+0.045);
		volume.gain.exponentialRampToValueAtTime(0.0001,t+0.43);
		noise.connect(filter).connect(volume).connect(this.bus);
		noise.start();
		if(!up) for(let i=0;i<4;i++) this.note(200+i*53,0.13,0.12,i*0.065,'sine',474+i*93);
	}
	music(s,now){
		const id=song(s);
		if(id!==this.id){
			this.band?.gain.setTargetAtTime(0,now,.24);
			this.id=id;
			this.band=this.ctx.createGain();
			this.band.gain.value=.16;
			this.band.connect(this.bus);
			this.beat=0;
			this.next=now+.04;
		}
		const gain=s.scene ? .06 : ['bite','hook','fight'].includes(s.phase) ? .34 : 1;
		if(this.volume!==gain||!this.beat){
			this.band.gain.setTargetAtTime(gain,now,gain<1?.055:.23);
			this.volume=gain;
		}
		if(this.next<now)this.next=now;
		while(this.next<now+.15){
			measure(this,id,this.beat,this.next-now,this.band);
			this.beat=(this.beat+1)%(scores[id][4].length*2);
			this.next+=scores[id][1];
		}
	}
	effect(name) {
		if(name==='gilded'||name==='prism') {
			const notes=name==='gilded'?[196,294,392,494,587,784]:[220,330,440,659,880,988];
			notes.forEach((hz,i)=>this.note(hz,1.4,0.104,0.33+i*0.135));
			this.water(false);
			return;
		}
		const jingles={
			deal:[330,440,659],parry:[523,784],victory:[392,523,659,784,1047,1319],
			tap:[479], nibble:[587], bite:[784,1175,1568], hook:[262,524,988],
			land:[392,494,587,784,1175,988], buy:[660,988,1320], lost:[392,330,196],bell:[784,587,494,392]
		};
		if(name==='splash'||name==='cast') return this.water(name==='cast');
		if(name==='hook') this.water(false);
		jingles[name]?.forEach((f,i)=>this.note(f,name==='tap'?0.14:0.68,0.21,i*0.085,'triangle'));
	}
	update(s) {
		const events=s.sounds.splice(0);
		if(!this.ctx) return;
		const now=this.ctx.currentTime;
		const quiet=s.muted||s.panel==='pause'||document.hidden;
		if(quiet!==this.quiet)this.bus.gain.setTargetAtTime(quiet?0:.52,now,.018);
		this.quiet=quiet;
		if(quiet)return;
		events.forEach(e=>this.effect(e));
		this.music(s,now);
		if(s.phase==='fight'&&s.down&&now>=(this.tick||0)) {
			this.note(350+s.tension*580,0.048,0.075,0,'triangle',200);
			this.tick=now+0.12-s.tension*0.055;
		}
	}
}
