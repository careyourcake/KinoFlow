const reel=document.querySelector('#reel');
const chapters=[...document.querySelectorAll('.chapters button')];
function play(video){ video.play().catch(()=>{}); }
chapters.forEach(button=>button.onclick=()=>{
  reel.currentTime=Number(button.dataset.time);
  play(reel);
});
reel.ontimeupdate=()=>{
  for(const button of chapters) button.removeAttribute('aria-current');
  chapters.filter(b=>Number(b.dataset.time)<=reel.currentTime).pop()?.setAttribute('aria-current','true');
};
const scenes=[
  ['curb','Raised sidewalk'],['bridge','Elevated crossing'],['ramp','Ramp crossing'],
  ['landing','Stair landing'],['left','Left terrace'],['right','Right terrace'],['mixed','Mixed terrain']
];
let index=0;
const sim=document.querySelector('#simPlayer');
const buttons=scenes.map(([key,name],i)=>{
  const b=document.createElement('button');
  b.textContent=name;
  b.setAttribute('aria-pressed',String(i===0));
  b.onclick=()=>selectScene(i);
  document.querySelector('.switch').append(b);
  return b;
});
function selectScene(i){
  index=(i+scenes.length)%scenes.length;
  const [key,name]=scenes[index];
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
  sim.poster='media/'+key+'.jpg';
  sim.src='media/'+key+'.mp4';
  sim.setAttribute('aria-label',name);
  document.querySelector('#scene').textContent=name;
  play(sim);
}
document.querySelector('#prev').onclick=()=>selectScene(index-1);
document.querySelector('#next').onclick=()=>selectScene(index+1);
const players=[...document.querySelectorAll('video')];
const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting&&!target.matches(':fullscreen'))target.pause();
  });
});
players.forEach(video=>{
  observer.observe(video);
  video.onplay=()=>players.forEach(other=>{if(other!==video)other.pause()});
});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData && window.scrollY===0 && !location.hash)play(reel);
