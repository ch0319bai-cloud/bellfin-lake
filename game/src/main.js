import { newDay, advance, press, release, rods, buy, clamp, showTreasure, steer, parryOpen, DAY } from './fishing.js';
import { openSetup, selectGear, confirmSetup, redraw, takeCard, leaveTrial, finishTrial, cardById } from './trial.js';
import { variants,ranks } from './collection.js';
import { experience, travel, steps, showRanks, level, shopLv, returnHome, carry } from './journey.js';
import { render } from './render.js';
import { LakeAudio } from './audio.js';
import { prepareScrolls, switchView } from './lake.js';
import { loadBook, saveBook } from './collection.js';

const canvas = document.querySelector('#lake');
const ctx = canvas.getContext('2d',{alpha:false});
const sound = new LakeAudio();
let game = newDay(),home=null;
game.book=loadBook();
game.xp=experience(game.book,ranks);
const profile='bellfin.gear.v1';
let previousSave='',storage=true,credit=0;
game.inside=true;
game.first=!game.xp;
game.chinese=navigator.language.startsWith('zh');
try {
	const saved=JSON.parse(localStorage.getItem(profile));
	// 把一次性的旧档补偿也存入图册，单独清除装备时仍可恢复。
	credit=carry(game.xp,game.book[0].credit??saved?.credit);
	game.book[0].credit=credit;
	game.xp+=credit;
	if(saved){
		if(saved.seen)game.first=false;
		game.chinese=!!saved.zh;
		if(Number.isSafeInteger(saved.coins)&&saved.coins>=0)game.coins=saved.coins;
		for(const name of ['ownedRod','ownedBait']){
			const n=saved[name];
			if(Number.isInteger(n)&&level(game.xp)>=shopLv[n])game[name]=n;
		}
		for(const [i,key] of ['rod','bait','line'].entries()){
			const ceiling=[game.ownedRod,game.ownedBait,2][i],n=saved.gear?.[i];
			game[key]=Number.isInteger(n)&&n>=0&&n<=ceiling?n:i===2?0:ceiling;
		}
		game.charms=game.charms.map((_,i)=>!!saved.charms?.[i]&&level(game.xp)>=7+i);
	}
}catch(e){console.warn('进度读取失败',e.name);}
function saveProfile(){
	if(home||!storage||game.panel==='welcome')return;
	const {coins,ownedRod,ownedBait,charms,chinese:zh}=game;
	const gear=game.trial?.back||[game.rod,game.bait,game.line];
	const data=JSON.stringify({seen:!game.first,coins,ownedRod,ownedBait,charms,gear,zh,credit});
	if(previousSave===data)return;
	try{localStorage.setItem(profile,data);previousSave=data;}
	catch(e){storage=false;game.saved=false;console.warn('经营进度仅本局保留',e.name);}
}
function backToLake(){
	if(home){
		home.chinese=game.chinese;home.muted=game.muted;
		game=home;home=null;
	}
	game.lesson=false;
	panel('');
}
const keys = new Set();
let buttons=[], activePointer=null, previous, accumulator=0;
let sweepX=null;

function panel(name) {
	game.panel=game.panel===name?'':name;
	game.down=false;
	if(game.phase==='charge') game.phase='ready';
	game.page=0;
	keys.clear();
	activePointer=null;
	game.sounds.push('tap');
}
function command(action) {
	if(action.startsWith('tank')){
		game.focus=+action.slice(4,-1);
		game.form=+action.at(-1);
		return panel('journal');
	}
	if(/^rank\d$/.test(action)){game.rankPage=+action[4];return;}
	if(action.startsWith('charm'))return buy(game,2+Number(action[5]));
	if(game.lesson&&['trial','gear','map'].includes(action))return;
	if(action.startsWith('lake'))return travel(game,+action[4]);
	if(action.startsWith('equip')) return selectGear(game,+action[5],+action[6]);
	if(action.startsWith('pick')) return takeCard(game,+action[4]);
	if(action.startsWith('view')) {
		const catchItem=game.log[game.page*5+Number(action.slice(4))];
		if(catchItem) {
			game.focus=catchItem.id;
			game.form=catchItem.form;
			game.sounds.push('tap');
		}
		return;
	}
	if (action.startsWith('leaf')) {
		game.focus=Number(action.slice(4));
		game.form=Math.max(0,game.book[game.focus].counts.findIndex(n=>n>0));
		game.sounds.push('tap');
		return;
	}
	if(action.startsWith('form')) {
		game.form=Number(action.slice(4));
		game.sounds.push('tap');
		return;
	}
	switch(action) {
		case 'left':case 'right':game.shelf+=(action==='left'?-1:1);break;
		case 'house':return returnHome(game);
		case 'ranks':
			if(!game.trial&&game.phase==='ready'&&['','map'].includes(game.panel))showRanks(game);
			break;
		case 'done':
			if(game.news&&game.toRead?.length){game.rankPage=game.toRead.shift();break;}
			if(home)return backToLake();
			game.panel=game.resume;game.news=false;keys.clear();break;
		case 'help':
			if(game.phase==='ready'&&!game.trial)panel('welcome');
			break;
		case 'teach':
			game.first=false;
			if(!home&&game.xp>0){
				home=game;
				game={...newDay(),chinese:home.chinese,muted:home.muted};
			}
			game.inside=false;game.lesson=true;panel('');break;
		case 'skip':game.first=false;return backToLake();
		case 'map':if(!game.trial&&game.phase==='ready'&&!game.panel)panel('map');break;
		case 'gear':
			if(game.panel==='shop')panel('');
			openSetup(game,false);
			break;
		case 'trial':
			if(game.inside)return;
			if(!game.trial) {openSetup(game,true);break;}
			if(game.panel==='deck'){game.panel=game.previousPanel;break;}
			if(game.panel&&game.panel!=='draft')break;
			if(game.phase==='catch') break;
			game.previousPanel=game.panel;
			panel('deck');
			break;
		case 'deck':return command('trial');
		case 'backDeck':game.panel=game.previousPanel;break;
		case 'retire':game.panel='retire';break;
		case 'cancelQuit': game.panel='deck';break;
		case 'giveUp': if(game.panel==='retire')finishTrial(game,'retire');break;
		case 'confirm':confirmSetup(game);keys.clear();break;
		case 'redraw':redraw(game);break;
		case 'leave':leaveTrial(game,game.elapsed>=DAY);keys.clear();break;
		case 'shop':
			if(game.trial){
				if(game.panel==='journal')panel('');
				return command('trial');
			}
			panel('shop');break;
		case 'pause': case 'journal': panel(action); break;
		case 'close': panel(''); break;
		case 'sound': game.muted=!game.muted;game.sounds.push('tap'); break;
		case 'language': game.chinese=!game.chinese;game.sounds.push('tap');break;
		case 'replay': showTreasure(game);break;
		case 'continue': press(game);release(game); break;
		case 'prev': game.page=Math.max(0,game.page-1);break;
		case 'next': if(5*(game.page+1)<game.log.length)game.page++;break;
		case 'buyRod': game.selection=0;buy(game,0);break;
		case 'buyBait': game.selection=1;buy(game,1);break;
	}
}
function point(event) {
	const rect=canvas.getBoundingClientRect();
	const x=(event.clientX-rect.left)*1280/rect.width;
	const y=(event.clientY-rect.top)*800/rect.height;
	const button=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
	return {x,y,button};
}
function aim(x,y) {
	game.aim=clamp(x,420,rods[game.rod].reach);
	game.angle=clamp(y-576+(game.aim-420)*0.23,-146,88);
}
canvas.addEventListener('pointermove',e=>{
	const {x,y,button}=point(e);
	if(game.panel==='draft')game.cursor=button?.action.startsWith('pick')?+button.action[4]:-1;
	if(!game.panel&&parryOpen(game)) {
		if(sweepX===null)sweepX=x;
		if(Math.abs(x-sweepX)>31)steer(game,Math.sign(x-sweepX));
	} else sweepX=null;
	canvas.style.cursor=button?'pointer':game.panel||game.inside?'default':'crosshair';
	if(!game.inside&&!button&&!game.panel&&game.phase==='ready'&&y>335&&y<635) aim(x,y);
});
canvas.addEventListener('pointerdown',e=>{
	if(e.button!==0 || !e.isPrimary) return;
	if(game.reaction>0){game.reaction=0;return;}
	sound.unlock();
	if(game.scene) return press(game);
	const {x,y,button}=point(e);
	if(button) return command(button.action);
	if(game.panel||game.inside) return;
	if(game.phase==='ready'&&y>335&&y<635) aim(x,y);
	canvas.setPointerCapture(e.pointerId);
	activePointer=e.pointerId;
	press(game);
});
function endPointer(e) {
	if(activePointer!==e.pointerId) return;
	activePointer=null;
	if(!keys.has('Space')) release(game);
}
canvas.addEventListener('pointerup',endPointer);
canvas.addEventListener('pointercancel',endPointer);
window.addEventListener('keydown',e=>{
	if(e.altKey||e.ctrlKey||e.metaKey||e.repeat) return;
	if(game.reaction>0){game.reaction=0;return;}
	const code=e.code;
	if(code==='Space'||code.startsWith('Arrow')) e.preventDefault();
	sound.unlock();
	if(game.scene) {
		if(code==='KeyM') command('sound');
		else if(code==='Space'||code==='Escape'||code==='Enter') press(game);
		return;
	}
	if(game.panel==='journal' && code==='KeyR') return command('replay');
	if(code==='KeyM') return command('sound');
	if(code==='KeyC') return command('language');
	if(code==='KeyV')return switchView();
	if(!game.panel&&(code==='KeyR'||code==='Home'))return command('house');
	const confirm=code==='Enter'||code==='NumpadEnter',escape=code==='Escape'||code==='KeyP';
	if(game.panel==='welcome'){
		if(confirm||code==='Space')command('teach');
		if(escape||code==='KeyK')command('skip');
		return;
	}
	if(game.panel==='ranks'){
		if(confirm||escape||code==='Space'||code==='KeyU')command('done');
		if(code==='ArrowUp'||code==='ArrowDown')game.rankPage=1+(game.rankPage+(code==='ArrowUp'?-2:0)+steps.length)%steps.length;
		return;
	}
	if(code==='KeyK'&&game.lesson&&!game.panel&&game.phase!=='catch')return command('skip');
	if(code==='KeyH'&&['','pause'].includes(game.panel))return command('help');
	if(code==='KeyU'&&!game.lesson)return command('ranks');
	const number=/^Digit[1-3]$/.test(code)?Number(code.slice(-1))-1:-1;
	if(game.panel==='map'){
		if(escape||code==='KeyL')panel('');
		if(number>=0)travel(game,number);
		return;
	}
	if(code==='KeyL')return command('map');
	if(game.inside&&!game.panel&&['ArrowLeft','ArrowRight'].includes(code))return command(code==='ArrowLeft'?'left':'right');
	if(game.inside&&!game.panel&&(confirm||code==='Space'))return command('map');
	if(game.panel==='result') {
		if(confirm||escape||code==='Space')command('leave');
		return;
	}
	if(game.panel==='retire') {
		if(confirm)command('giveUp');
		if(escape)command('cancelQuit');
		return;
	}
	if(game.panel==='deck') {
		if(escape||code==='KeyT') command('backDeck');
		if(code==='KeyX') command('retire');
		return;
	}
	if(game.panel==='draft') {
		if(number>=0)takeCard(game,number);
		if(code==='KeyR')redraw(game);
		if(escape||code==='KeyT')command('deck');
		if(code==='ArrowRight'||code==='ArrowLeft')game.cursor=(game.cursor+(code==='ArrowLeft'?2:1)+3)%3;
		if(confirm&&game.cursor>=0)takeCard(game,game.cursor);
		return;
	}
	if(['gear','entry'].includes(game.panel)) {
		if(escape||code==='KeyT'||code==='KeyG')return command('close');
		if(confirm)return command('confirm');
		if(code==='ArrowUp')game.row=(game.row+2)%3;
		if(code==='ArrowDown')game.row=(game.row+1)%3;
		if(code==='ArrowLeft'||code==='ArrowRight'){
			const count=game.panel==='entry'?3:[game.ownedRod+1,game.ownedBait+1,3][game.row];
			selectGear(game,game.row,(game.setup[game.row]+(code==='ArrowLeft'?-1:1)+count)%count);
		}
		if(number>=0)selectGear(game,game.row,number);
		return;
	}
	if(escape) return game.inside&&!game.panel?undefined:command(game.panel?'close':'pause');
	if(code==='KeyT')return command('trial');
	if(code==='KeyG')return command('gear');
	if(code==='KeyJ') return command('journal');
	if(code==='KeyB') return command('shop');
	if(game.panel) {
		if(game.panel==='shop'&&code==='Digit1') command('buyRod');
		if(game.panel==='shop'&&code==='Digit2') command('buyBait');
		if(game.panel==='shop'&&code==='Digit3') command('charm0');
		if(game.panel==='shop'&&code==='Digit4') command('charm1');
		if(game.panel==='journal'&&code==='ArrowLeft') command('prev');
		if(game.panel==='journal'&&code==='ArrowRight') command('next');
		if(game.panel==='journal') {
			if(code==='KeyQ'||code==='KeyE')command('leaf'+(game.focus%6+(code==='KeyE'?6:0)));
			if(/^Digit[1-6]$/.test(code)) command('leaf'+(Math.floor(game.focus/6)*6+Number(code.slice(-1))-1));
			if(game.book[game.focus].longest&&(code==='ArrowUp'||code==='ArrowDown')) {
				const options=[0,1,2].filter(i=>i<variants(game.focus)||game.book[game.focus].counts[i]);
				const i=options.indexOf(game.form);
				command('form'+options[(i+(code==='ArrowUp'?-1:1)+options.length)%options.length]);
			}
		}
		return;
	}
	if(game.inside)return;
	keys.add(code);
	if(code==='ArrowLeft'||code==='KeyA')steer(game,-1);
	if(code==='ArrowRight'||code==='KeyD')steer(game,1);
	if(code==='Space') press(game);
});
window.addEventListener('keyup',e=>{
	keys.delete(e.code);
	if(e.code==='Space' && activePointer===null) release(game);
});
document.addEventListener('visibilitychange',()=>{
	previous=undefined;
	if(document.hidden&&!game.inside&&!game.panel&&game.started) panel('pause');
});
window.addEventListener('blur',()=>{
	if(!game.panel && (game.down || game.phase==='fight')) panel('pause');
	keys.clear();
});

// 固定时间步让不同刷新率下的张力、抛线和咬钩窗口保持一致。
function frame(now) {
	accumulator += previous===undefined ? 0 : Math.min(0.125,(now-previous)/1000);
	previous=now;
	const dt=1/120;
	while(accumulator>=dt) {
		if(!game.inside&&!game.panel && game.phase==='ready') {
			const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
			const dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
			game.aim=clamp(game.aim+dx*dt*227,420,rods[game.rod].reach);
			game.angle=clamp(game.angle+dy*dt*100,-146,88);
		}
		const previousPhase=game.phase;
		advance(game,dt);
		if(!home&&previousPhase==='fight'&&game.phase==='catch') game.saved=saveBook(game.book);
		accumulator-=dt;
	}
	saveProfile();
	sound.update(game);
	if(!parryOpen(game))sweepX=null;
	buttons=render(ctx,game);
	canvas.dataset.phase=game.scene?'reveal':game.reaction>0?'miss':game.panel||(game.inside?'lodge':game.phase);
	const readout=game.phase==='fight' ?
		'Tension '+Math.round(game.tension*100)+'%. Target '+Math.round(game.center*100)+'%. Landed '+Math.floor(game.landing*100)+'%.' :
		game.phase==='charge' ? 'Power '+Math.round(game.power*100)+'%.' :
		game.phase==='bite' ? 'Strike now!' : game.inside?'J collection. G gear. L map.':'Space to fish. Esc for controls.';
	const side=parryOpen(game)?(game.tug.direction<0?' Pull left!':' Pull right!'):'';
	const hand=game.panel==='draft'?' Choose '+game.trial.hand.map(id=>cardById[id].en).join(', '):'';
	const status=game.trial?' Bait '+game.trial.bait+'. Seals '+game.trial.score+'. '+game.trial.reason:'';
	canvas.setAttribute('aria-label','Bellfin Lake. '+canvas.dataset.phase+'. '+readout+side+' '+game.log.length+' fish. '+game.total+' earned.'+status+hand);
	requestAnimationFrame(frame);
}
await prepareScrolls();
requestAnimationFrame(frame);
