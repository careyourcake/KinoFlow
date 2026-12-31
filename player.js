function play(video){video.play().catch(()=>{});}
document.querySelectorAll('.movie').forEach(section=>{
  const video=section.querySelector('video');
  const buttons=[...section.querySelectorAll('[data-time]')];
  buttons.forEach(b=>b.onclick=()=>{
    video.currentTime=Number(b.dataset.time);
    play(video);
  });
  const outcome=section.parentElement.querySelector(".outcome");
  video.ontimeupdate=()=>{
    const current=[...section.querySelectorAll("[data-time]")].filter(b=>Number(b.dataset.time)<=video.currentTime).pop();
    if(outcome && current && outcome.textContent!==current.dataset.outcome) outcome.textContent=current.dataset.outcome;
    buttons.forEach(b=>b===current?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  };
  video.ontimeupdate();
});
const players=[...document.querySelectorAll('video')];
const opening=document.getElementById('opening');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let allowIntro=!reducedMotion.matches;
let introVisible=false;
opening.muted=true;
function startIntro(){
  if(allowIntro && introVisible && !opening.ended && players.every(v=>v.paused)){
    allowIntro=false;
    play(opening);
  }
}
reducedMotion.addEventListener('change',event=>{
  allowIntro=!event.matches;
  if(event.matches)opening.pause();
  else startIntro();
});
const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(target===opening){
      introVisible=isIntersecting;
      startIntro();
    }
    if(!isIntersecting&&!target.matches(':fullscreen'))target.pause();
  });
});
players.forEach(video=>{
  observer.observe(video);
  video.onplay=()=>players.forEach(other=>{if(other!==video)other.pause()});
});

for (const video of players){
  if(video===opening)continue;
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

const focusButtons = document.querySelectorAll('#simulation [data-focus]');
focusButtons.forEach(button => {
  button.onclick = () => {
    button.closest('.movie').dataset.view = button.dataset.focus;
    focusButtons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  };
});

const sim=document.querySelector('#simulation .movie');
const simPlayer=sim.querySelector('video');
const simChapters=sim.querySelector('.chapters');
const trials=[...simChapters.children];
const modes=sim.querySelectorAll('[data-cut-mode]');
const cuts={
  paired:{file:'isaac',order:[0,1,2,3],times:[0,12,24,35]},
  highlights:{file:'trials14',order:[0,1,3,2],times:[0,6.5,13,19.5]}
};
modes.forEach(choice=>choice.onclick=()=>{
  const mode=choice.dataset.cutMode;
  if(mode===sim.dataset.cut)return;
  const active=simChapters.querySelector('[aria-current]')||trials[0];
  const cut=cuts[mode];
  simPlayer.pause();
  sim.dataset.cut=mode;
  focusButtons[0].click();
  modes.forEach(button=>button.setAttribute('aria-pressed',String(button===choice)));
  cut.order.forEach((index,i)=>{
    const chapter=trials[index], time=cut.times[i];
    chapter.dataset.time=time;
    chapter.querySelector('time').textContent='0:'+String(Math.round(time)).padStart(2,'0');
    simChapters.append(chapter);
  });
  simPlayer.poster='media/'+cut.file+'.jpg';
  simPlayer.src='media/'+cut.file+'.mp4';
  simPlayer.currentTime=Number(active.dataset.time);
  play(simPlayer);
});
