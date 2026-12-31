const $=id=>document.getElementById(id);
const MIDNIGHT=new Date(2027,0,1);
let preview=false, friendOf=null;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let owner=load('owner',''), wishes=load('wishes',[]);
const isOpen=()=>preview||Date.now()>=MIDNIGHT;

function dialog(title,fields,label,action){
  $('h').textContent=title; $('body').replaceChildren(...fields);
  $('ok').hidden=!label; $('ok').textContent=label||'';
  $('ok').onclick=action||null;
  if(!$('box').open)$('box').showModal();
}
function el(tag,props){return Object.assign(document.createElement(tag),props)}
$('close').onclick=()=>$('box').close();

function render(){
  const open=isOpen();
  document.body.classList.toggle('open',open);
  $('title').textContent=friendOf?friendOf+'’s Star Globe':owner?owner+'’s Star Globe':'Star Globe';
  $('sub').textContent=friendOf?'Write a wish and send it as a star':'Friends’ wishes gather as stars and unlock at midnight';
  $('main').textContent=friendOf?'Write a wish':owner?'Invite friends':'Create my globe';
  $('add').hidden=!!friendOf||!owner;
  $('peek').hidden=!!friendOf;
  const list=preview?[{from:'Riya',msg:'May all your dreams come true this year ✨'},{from:'Tanvir',msg:'So many more hangouts to go!'},{from:'Mim',msg:'Stay happy, always.'}]:friendOf?[]:wishes;
  $('glass').replaceChildren(...list.map((w,i)=>{
    const b=el('button',{className:'fly',title:'Wish'});
    b.style.cssText=`left:${20+(i*37)%52}%;top:${18+(i*53)%55}%;animation-delay:-${i*1.3}s`;
    b.onclick=()=>isOpen()?dialog(w.from+' wrote',[el('p',{className:'msg',textContent:w.msg})])
      :dialog('Not yet 🤫',[el('p',{textContent:'You can read it after midnight.'})]);
    return b}));
  $('hint').textContent=friendOf?'':list.length?(open?'Tap a star to read the wish':list.length+' star(s) waiting'):'Your globe is still empty';
}

function share(title,text){
  const t=el('textarea',{value:text,rows:4,readOnly:true});
  dialog(title,[t],'Copy',()=>{t.select();navigator.clipboard?.writeText(text).catch(()=>{});document.execCommand('copy');$('ok').textContent='Copied ✓'});
}
const base=()=>location.href.split('#')[0];

function addWish(text){
  try{
    const w=JSON.parse(decodeURIComponent(text.trim().split('#w=')[1]));
    if(!w.from||!w.msg)throw 0;
    if(!wishes.some(x=>x.from===w.from&&x.msg===w.msg)){wishes.push({from:String(w.from),msg:String(w.msg)});save('wishes',wishes)}
    $('box').close();render();return true;
  }catch{return false}
}

$('main').onclick=()=>{
  if(friendOf){
    const n=el('input',{placeholder:'Your name',maxLength:30}), m=el('textarea',{placeholder:'Your wish',rows:4,maxLength:200});
    dialog('Make a star',[n,m],'Create',()=>{
      if(!n.value.trim()||!m.value.trim())return;
      share('Send this link to '+friendOf,base()+'#w='+encodeURIComponent(JSON.stringify({from:n.value.trim(),msg:m.value.trim()})));
    });
  }else if(!owner){
    const n=el('input',{placeholder:'Your name',maxLength:30});
    dialog('Whose globe is this?',[n],'Create',()=>{if(!n.value.trim())return;owner=n.value.trim();save('owner',owner);$('box').close();render()});
  }else share('Share this link with friends',base()+'#to='+encodeURIComponent(owner));
};
$('add').onclick=()=>{
  const t=el('textarea',{placeholder:'Paste your friend’s link here',rows:4});
  dialog('Add a wish',[t],'Add to globe',()=>{if(!addWish(t.value))t.value='That link is not valid. Paste it again.'});
};
$('peek').onclick=()=>{preview=!preview;$('peek').textContent=preview?'Close preview':'Preview';render()};

function route(){
  friendOf=null;
  const h=location.hash;
  try{if(h.startsWith('#to='))friendOf=decodeURIComponent(h.slice(4))}catch{}
  if(h.startsWith('#w=')){addWish(h);history.replaceState(null,'',base())}
  render();
}
addEventListener('hashchange',route);

const c=$('sky'),x=c.getContext('2d');let stars=[],sparks=[],was=isOpen();
function size(){c.width=innerWidth;c.height=innerHeight;stars=Array.from({length:120},()=>[Math.random()*c.width,Math.random()*c.height,Math.random()*6])}
addEventListener('resize',size);size();
(function draw(t=0){
  x.clearRect(0,0,c.width,c.height);
  x.fillStyle='#fff';
  for(const [a,b,p] of stars){x.globalAlpha=.3+.3*Math.sin(t/700+p);x.fillRect(a,b,1.6,1.6)}
  if(isOpen()&&Math.random()<.025){
    const a=Math.random()*c.width,b=Math.random()*c.height*.5,h=Math.random()*360;
    for(let i=0;i<40;i++){const r=i/40*6.28,s=1+Math.random()*2;sparks.push({a,b,u:Math.cos(r)*s,v:Math.sin(r)*s,l:1,h})}
  }
  sparks=sparks.filter(p=>p.l>0);
  for(const p of sparks){p.a+=p.u;p.b+=p.v;p.v+=.02;p.l-=.012;x.globalAlpha=Math.max(p.l,0);x.fillStyle=`hsl(${p.h},90%,70%)`;x.fillRect(p.a,p.b,2.5,2.5)}
  x.globalAlpha=1;requestAnimationFrame(draw);
})();
setInterval(()=>{
  const s=Math.max(0,Math.ceil((MIDNIGHT-Date.now())/1000));
  $('count').textContent=s?[s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(' : '):'Happy New Year 🎉';
  if(isOpen()!==was){was=isOpen();render()}
},500);
route();
