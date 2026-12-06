import {useRef,useState} from "react";
import {metric} from "./types";
import type {Inputs,Model} from "./types";
import {array,receipt,saveBlob,select} from "./common";
import {trackEvent} from "./lib/track";
const decks=[
 {name:"Warm-Up & Fun",count:80,ideas:["an unexpectedly good snack","a terrible but lovable film","a small habit that makes you laugh","a song that lifts your mood","a secret talent","an oddly specific thing you collect","the best joke a friend told you","a ridiculous fictional competition","the best board game night","a pet's strange behavior","a childhood lunchbox surprise","a skill you would teach in ten minutes","a household item with a dramatic origin","a weather day you'd plan around","a guilty pleasure you happily defend","a favorite low-stakes debate"],frames:["What's the first story that comes to mind about","Who would you invite to share","How would you turn this into an evening together:","What tends to surprise people about your taste for","What would you change if you could reinvent"]},
 {name:"Deep & Vulnerable",count:85,ideas:["trust","a boundary you learned to set","asking for help","being misunderstood","an apology that mattered","a small act of courage","being listened to","the way you handle doubt","a difficult goodbye","making peace with an old choice","a friendship that changed","your definition of support","a habit you want to forgive yourself for","a time you felt included","the difference between kindness and agreement","an awkward conversation that helped","a lesson about showing up"],frames:["How has your idea of this changed:","What helps you talk honestly about","What would feel supportive when you think about","What are you still learning about","When do you feel comfortable sharing thoughts about"]},
 {name:"Future & Ambition",count:70,ideas:["a skill you want to learn","a place you might live","an untested project idea","a habit you want to keep","a future version of your work","the time you'd like to protect","a dream collaboration","a goal you set aside","a new way to be useful","something you might teach","your ideal weekly rhythm","a promise to your future self","the kind of risk you might take","one change that would buy you more freedom"],frames:["What could you do this month to get closer to","What would make this feel worth the effort:","Who would you talk to first about","How would you recognize progress toward","What would you be happy to learn from an attempt at"]},
 {name:"Travel & Nostalgia",count:65,ideas:["a childhood street","a train journey","a memorable meal away from home","a city at dusk","the smallest trip you remember vividly","a local market","a place you've left behind","an early family holiday","an unexpected detour","a holiday sound","a familiar smell","a place you would visit alone","a trip that changed your plans"],frames:["What detail do you remember most about","What would you show a friend from","What did you learn from","How would you describe the atmosphere around","What would you do differently if you revisited"]},
 {name:"Late-Night Philosophy",count:65,ideas:["home","an ordinary good day","a fair opportunity","a promise","a meaningful tradition","being present","a good disagreement","attention","the value of boredom","an honest ambition","freedom of choice","a generous act","the way we remember"],frames:["How would you explain your idea of","How do you know when you've found","When has your opinion changed about","What do people tend to overlook when they discuss","How might your answer differ in ten years when you think about"]}
];
const all=decks.flatMap(deck=>deck.ideas.flatMap(idea=>deck.frames.map(frame=>({deck:deck.name,question:frame+" "+idea+"?"}))).slice(0,deck.count)).map((a,id)=>({...a,id}));
const modes=["Question of the day","Favorites",...decks.map(d=>d.name)];
const day=()=>Math.floor(Date.now()/86400000);
const read=(x:string)=>array<number>(x,365,y=>Number.isInteger(y)&&Number(y)>=0&&Number(y)<365);
function Play({inputs,update,notify}:{inputs:Inputs;update:(n:Inputs)=>void;notify:(s:string)=>void}){
 const point=useRef<number|null>(null);
 const [sound,setSound]=useState(false);
 let liked:number[],seen:number[];
 try{liked=read(inputs.liked);seen=read(inputs.seen);}catch{return <p>Invalid deck backup.</p>;}
 const pool=inputs.deck===modes[0]?all:inputs.deck==="Favorites"?all.filter(x=>liked.includes(x.id)):all.filter(x=>x.deck===inputs.deck);
 const card=inputs.deck===modes[0]?all[day()%all.length]:pool[(Math.max(0,Number(inputs.index)||0))%pool.length];
 const play=()=>{if(!sound)return;try{const ctx=new AudioContext(),tone=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;tone.frequency.value=340;gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.001,now+.07);tone.connect(gain);gain.connect(ctx.destination);tone.start(now);tone.stop(now+.08);tone.onended=()=>void ctx.close();}catch{/* optional sound */}};
 function move(delta:number){
  if(!card||!pool.length||inputs.deck===modes[0])return;
  const index=pool.indexOf(card),next=(index+delta+pool.length)%pool.length;
  update({...inputs,index:String(next),seen:JSON.stringify([...new Set([...seen,card.id,pool[next].id])])});play();trackEvent("activate");
 }
 if(!card)return <p>No favorites yet. Bookmark from any deck to show cards here.</p>;
 return <section className="bench-label" style={{touchAction:"pan-y"}} onPointerDown={e=>{point.current=e.clientX;}} onPointerUp={e=>{if(point.current!==null&&Math.abs(e.clientX-point.current)>45)move(e.clientX<point.current?1:-1);point.current=null;}}>
  <p>{card.deck}</p><h3>{card.question}</h3>
  <div className="tool-actions">
  {inputs.deck!==modes[0]&&<><button className="button-outline" type="button" onClick={()=>move(-1)}>Previous card</button><button className="ui-btn-primary" type="button" onClick={()=>move(1)}>Next card</button><button className="button-outline" type="button" onClick={()=>move(Math.floor(Math.random()*pool.length))}>Shuffle deck</button></>}
  <button className="button-outline" type="button" onClick={()=>update({...inputs,liked:JSON.stringify(liked.includes(card.id)?liked.filter(id=>id!==card.id):[...liked,card.id]),seen:JSON.stringify([...new Set([...seen,card.id])])})}>{liked.includes(card.id)?"Remove bookmark":"Bookmark favorite"}</button>
  <button className="button-outline" type="button" aria-pressed={sound} onClick={()=>setSound(!sound)}>Card sound</button>
  <button className="button-outline" type="button" onClick={()=>void receipt(card.question,[card.deck]).then(blob=>saveBlob(blob,"conversation-card.png",true),()=>notify("Card export unavailable."))}>Share question card</button>
  </div></section>;
}
export const model:Model={
 initial:{deck:modes[0],index:"0",liked:"[]",seen:"[]"},autoSave:true,extra:Play,fields:[select("deck","Deck",modes)],
 run(v){return{metrics:[metric("Conversation cards",all.length),metric("Favorites",read(v.liked).length),metric("Seen",read(v.seen).length)],caption:"Daily rotation is keyed to the UTC date. Favorites and history are saved on this device."};}
};
