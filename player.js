function play(video){video.play().catch(()=>{});}
document.querySelectorAll('.movie').forEach(section=>{
  const video=section.querySelector('video');
  const buttons=[...section.querySelectorAll('[data-time]')];
  if(!buttons.length)return;
  buttons.forEach(b=>b.onclick=()=>{
    video.currentTime=Number(b.dataset.time);
    play(video);
  });
  const outcome=section.parentElement.querySelector(".outcome");
  video.ontimeupdate=()=>{
    const current=buttons.filter(b=>Number(b.dataset.time)<=video.currentTime).pop();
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
