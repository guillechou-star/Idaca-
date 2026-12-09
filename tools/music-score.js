/* music: a through-composed piano and strings piece in D minor, 96 bpm. It is rendered once, offline,
   so playback is perfectly smooth, then played one time from the first scene, in step with the film. */
let AC=null,master=null,rev=null,LIVE=null,BUF=null,src=null,musOn=false,musWant=true,busy=false,useFile=false,triedFile=false;
const musB=document.getElementById("mus");
const F=m=>440*2**((m-69)/12);
const BT=60/96,SR=44100;
const CH={Dm:[38,[62,65,69,74]],Bb:[34,[62,65,70,74]],F:[41,[60,65,69,72]],C:[36,[60,64,67,72]],Gm:[43,[62,67,70,74]],A:[45,[61,64,69,73]]};
const A_CH="Dm Bb F C Dm Bb Gm A".split(" "),B_CH="Bb C F Dm Gm C F A".split(" "),T_CH="Gm A Dm Dm".split(" ");
const A_M=[[[69,0,3],[67,3,.5],[65,3.5,.5]],[[65,0,2],[62,2,2]],[[60,0,1],[65,1,1],[69,2,2]],[[67,0,3],[64,3,1]],[[69,0,2],[70,2,1],[69,3,1]],[[67,0,2],[65,2,1],[62,3,1]],[[62,0,1],[65,1,1],[70,2,2]],[[69,0,4]]];
const B_M=[[[74,0,3],[72,3,1]],[[72,0,2],[76,2,2]],[[77,0,3],[76,3,.5],[74,3.5,.5]],[[74,0,4]],[[70,0,1],[74,1,1],[79,2,2]],[[76,0,2],[72,2,2]],[[72,0,1],[74,1,1],[77,2,2]],[[76,0,2],[73,2,2]]];
const C_M=[[[74,0,2],[72,2,1],[70,3,1]],[[70,0,1.5],[69,1.5,.5],[65,2,2]],[[69,0,1],[72,1,1],[77,2,2]],[[76,0,2],[74,2,1],[72,3,1]],[[74,0,1],[77,1,1],[81,2,2]],[[79,0,1.5],[77,1.5,.5],[74,2,2]],[[74,0,1],[77,1,1],[79,2,2]],[[76,0,2],[73,2,2]]];
const T_M=[[[70,0,2],[74,2,2]],[[73,0,2],[76,2,2]],[[74,0,4]],0];
/* 32 bars, nothing repeats: piano alone, first theme, rising middle, new higher theme, close */
function plan(pos){
  if(pos<4)return{ch:["Dm","Bb","F","C"][pos],sec:0};
  if(pos<12)return{ch:A_CH[pos-4],mel:A_M[pos-4],sec:1};
  if(pos<20)return{ch:B_CH[pos-12],mel:B_M[pos-12],sec:2};
  if(pos<28)return{ch:A_CH[pos-20],mel:C_M[pos-20],sec:3};
  return{ch:T_CH[pos-28],mel:T_M[pos-28],sec:4};
}
const chordAt=t=>plan(Math.min(31,Math.max(0,Math.floor(t/(BT*4))))).ch;
function out(g,wet){g.connect(master);if(wet)g.connect(rev)}
/* piano: six slightly stretched partials, higher ones fade first; d = when the pedal lifts */
const PP=[[1,1,1],[2.003,.45,.7],[3.008,.22,.5],[4.015,.12,.38],[5.03,.06,.3],[6.05,.035,.25]];
function piano(m,t,v,d){const fr=F(m),g=AC.createGain(),f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=Math.min(5000,fr*6);f.connect(g);out(g,1);
  const len=m<55?6:4;
  PP.forEach(([r,a,dk])=>{const o=AC.createOscillator(),og=AC.createGain();o.frequency.value=fr*r;o.connect(og);og.connect(f);
    og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(a,t+.005);og.gain.exponentialRampToValueAtTime(a*.35,t+.3*dk+.06);og.gain.exponentialRampToValueAtTime(.0006,t+len*dk);o.start(t);o.stop(t+len*dk+.05)});
  g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+d,.3)}
/* bowed strings: two detuned saws through body resonances, slow bow, late vibrato, overlapping legato */
function bow(m,t,v,d,att=.16,vib=.005){const o=AC.createOscillator(),o2=AC.createOscillator(),lfo=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain(),lp=AC.createBiquadFilter(),b1=AC.createBiquadFilter(),b2=AC.createBiquadFilter(),mx=AC.createGain();
  o.type="sawtooth";o2.type="sawtooth";o.frequency.value=F(m);o2.frequency.value=F(m);o2.detune.value=7;
  lfo.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(F(m)*vib,t+Math.min(.6,d*.5));lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
  b1.type="peaking";b1.frequency.value=m<55?250:450;b1.gain.value=6;b1.Q.value=1.4;b2.type="peaking";b2.frequency.value=m<55?900:2600;b2.gain.value=4;b2.Q.value=1.6;
  lp.type="lowpass";lp.frequency.value=m<55?1500:3200;mx.gain.value=.5;
  o.connect(mx);o2.connect(mx);mx.connect(b1);b1.connect(b2);b2.connect(lp);lp.connect(g);out(g,1);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setTargetAtTime(v*.88,t+att,.6);g.gain.setTargetAtTime(0,t+d,.28);
  [o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+d+1.8)})}
function timp(t,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(78,t);o.frequency.exponentialRampToValueAtTime(52,t+.7);o.connect(g);out(g,1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+1.4);o.start(t);o.stop(t+1.5)}
const ARP=[0,1,2,3,2,1,2,1];
function writeBar(pos){
  const t=pos*BT*4,e=BT/2,P=plan(pos),[root,ar]=CH[P.ch],sc=P.sec,end=t+BT*4,last=pos===31;
  const lv=[.85,.92,1,1,.95][sc];
  /* piano left hand, pedalled through the bar */
  piano(root-12,t,.2*lv,last?8:BT*4.05);piano(root,t,.15*lv,last?8:BT*4.05);
  if(!last)piano(root+7,t+2*BT,.12*lv,end-(t+2*BT)+.05);
  /* piano right hand: flowing eighths, held by the pedal until the chord changes */
  if(last)ar.forEach((m,k)=>piano(m,t+k*.06,.08,8));
  else ARP.forEach((k,j)=>{const tt=t+j*e;piano(ar[k],tt,(j%2?.055:.075)*lv,end-tt+.05)});
  /* cello and bass: long, low and connected */
  if(sc>=1){if(sc===3&&!last){bow(root+12,t,.065,BT*2.1,.25,.004);bow(root+19,t+2*BT,.055,BT*2.1,.25,.004)}else bow(root+12,t,.065,last?7:BT*4.1,.3,.004)}
  if(sc>=2)bow(root,t,.045,last?7:BT*4.1,.4,.003);
  /* timpani heartbeat in the fuller sections, a soft roll into each new section */
  if(sc===2||sc===3){timp(t,.22);if(pos%2)timp(t+2.5*BT,.12)}
  if(pos===11||pos===19||pos===27)for(let k=0;k<8;k++)timp(t+2*BT+k*BT/4,.04+k*.03);
  if(last)timp(t,.4);
  /* violin melody, slightly overlapping notes for legato */
  if(P.mel)P.mel.forEach(([m,b,l])=>{const tt=t+b*BT,dd=last?6:l*BT*1.04;bow(m,tt,sc===2?.062:.056,dd,.14);if(sc===3)bow(m+12,tt,.03,dd,.14);if(sc===2)bow(m-12,tt,.028,dd,.14)});
}
/* key moments of the film: a deep piano chord with a cello swell and timpani */
function grand(t,big){const[root,ar]=CH[chordAt(t)];
  piano(root-24,t,.24,3);piano(root-12,t,.2,3);ar.forEach(m=>piano(m,t+.02,.07,3));
  bow(root,Math.max(0,t-.5),big?.07:.05,2.6,.6,.003);bow(root+12,Math.max(0,t-.5),big?.055:.04,2.6,.6,.003);timp(t,big?.45:.3)}
const HITS={0:[[.6,1]],1:[[.4,1]],2:[[3.6,1],[5.2,0]],3:[[1.5,1]],7:[[1,1]],8:[[2.4,0]],10:[[.5,1],[2,0]]};
async function render(){
  const len=32*BT*4+7;AC=new OfflineAudioContext(2,Math.ceil(SR*len),SR);
  master=AC.createGain();rev=AC.createConvolver();
  const rl=SR*2.6,rb=AC.createBuffer(2,rl,SR);let sd=3;
  for(let c=0;c<2;c++){const d=rb.getChannelData(c);for(let i=0;i<rl;i++){sd=sd*16807%2147483647;d[i]=(sd/2147483647*2-1)*(1-i/rl)**3}}
  rev.buffer=rb;const rg=AC.createGain();rg.gain.value=.3;rev.connect(rg);rg.connect(master);
  const cmp=AC.createDynamicsCompressor();cmp.threshold.value=-18;cmp.ratio.value=4;cmp.attack.value=.01;cmp.release.value=.25;
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.1;
  master.connect(cmp);cmp.connect(lim);lim.connect(AC.destination);
  for(let p=0;p<32;p++)writeBar(p);
  let x=0;const st=scenes.map(s=>{const a=x;x+=+s.dataset.t;return a});
  Object.entries(HITS).forEach(([n,a])=>a.forEach(([d,big])=>{const tt=st[n]+d;if(tt<32*BT*4)grand(tt,!!big)}));
  /* fade the very end */
  master.gain.setValueAtTime(1,len-4);master.gain.linearRampToValueAtTime(0,len-.2);
  const b=await AC.startRendering();AC=null;return b;
}
function setBtn(){musB.setAttribute("aria-pressed",musOn);musB.toggleAttribute("aria-busy",busy)}
function play(){
  if(src){try{src.onended=null;src.stop()}catch(e){}}
  src=LIVE.createBufferSource();src.buffer=BUF;src.connect(LIVE.destination);
  show(0);if(!playing)setPlay(true);LIVE.resume();src.start();musOn=true;
  src.onended=()=>{musOn=false;src=null;setBtn()};setBtn();
}
function startMusic(){
  try{if(!LIVE)LIVE=new (window.AudioContext||window.webkitAudioContext)();LIVE.resume()}catch(e){return}
  if(!triedFile){triedFile=true;const tr=new Audio("music.mp3");tr.preload="auto";
    tr.play().then(()=>{useFile=true;track=tr;show(0);musOn=true;setBtn();tr.onended=()=>{musOn=false;setBtn()}}).catch(()=>startMusic());return}
  if(useFile){track.currentTime=0;show(0);track.play().catch(()=>{});musOn=true;setBtn();return}
  if(BUF){play();return}
  if(busy)return;busy=true;setBtn();
  render().then(b=>{BUF=b;busy=false;if(musWant)play();else setBtn()}).catch(()=>{busy=false;setBtn()});
}
let track=null;
function stopMusic(){if(useFile&&track)track.pause();if(src){try{src.onended=null;src.stop()}catch(e){}src=null}musOn=false;setBtn()}
function pauseMusic(p){if(!musOn)return;if(useFile&&track){p?track.pause():track.play().catch(()=>{})}else if(LIVE){p?LIVE.suspend():LIVE.resume()}}
musB.onclick=e=>{e.stopPropagation();if(musOn){musWant=false;stopMusic()}else{musWant=true;startMusic()}};
document.addEventListener("pointerdown",function first(e){document.removeEventListener("pointerdown",first);if(musWant&&!musOn&&!musB.contains(e.target)){startMusic();skipTap=stage.contains(e.target)}});
let skipTap=false;
