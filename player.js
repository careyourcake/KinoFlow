function play(video){video.play().catch(()=>{});}
document.querySelectorAll('.movie').forEach(section=>{
  const video=section.querySelector('video');
  const buttons=[...section.querySelectorAll('[data-time]')];
  buttons.forEach(b=>b.onclick=()=>{
    video.currentTime=Number(b.dataset.time);
    play(video);
  });
  video.ontimeupdate=()=>{
    const current=buttons.filter(b=>Number(b.dataset.time)<=video.currentTime).pop();
    buttons.forEach(b=>b===current?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  };
  video.ontimeupdate();
});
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
  sim.poster='media/'+key+'.jpg?v=3';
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

document.querySelector('details').ontoggle=e=>{if(!e.target.open)sim.pause()};
for (const video of players){
  const frame=document.createElement('div');
  frame.className='screen';
  video.before(frame);
  frame.append(video);
  const playButton=document.createElement('button');
  playButton.className='start';
  playButton.setAttribute('aria-label','Play '+video.getAttribute('aria-label'));
  playButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="white" d="M6 3L21 12L6 21Z"/></svg>';
  frame.append(playButton);
  video.controls=false;
  playButton.onclick=()=>{video.controls=true;play(video)};
  video.addEventListener('play',()=>{video.controls=true;playButton.hidden=true;});
}
