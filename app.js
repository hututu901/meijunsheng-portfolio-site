"use strict";
const studio=document.querySelector('#studio'),still=document.querySelector('#still');
const pages=[...document.querySelectorAll('.page')],nav=[...document.querySelectorAll('.dock button')];
const scroller=document.querySelector('.pages'),scrollCue=document.querySelector('#scroll-cue');
const hashes=['intro','skills','work','archive'],titles=['首页','能力','作品','创作方法'];
const statusEl=document.querySelector('#play-status'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clips=[1,2,3,4].map(n=>({src:`assets/videos/clip-${n}.mp4`,end:`assets/clip-${n}-end.jpg`}));
const videos=clips.map(()=>{const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='metadata';v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');document.querySelector('.scene').append(v);return v;});
const visited=new Set();
function prepareVideo(i){const v=videos[i];if(!v)return;v.preload='auto';if(!v.getAttribute('src')){v.src=clips[i].src;v.load();}}
function prepareNext(i){if(!reduced.matches&&!navigator.connection?.saveData&&i===current&&!visited.has(i+1))prepareVideo(i+1);}
clips.forEach(c=>{const img=new Image();img.src=c.end;});
let current=-1,version=0,watchdog,filter='image',filterVersion=0;
const entryAnimations=new Set();
function cancelEntrances(){window.portfolioSound?.cancel();entryAnimations.forEach(a=>a.cancel());entryAnimations.clear();}
function animateEntry(el,delay=0){
 if(reduced.matches||!el.animate)return;
 const a=el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay,easing:'cubic-bezier(.2,.65,.3,1)',fill:'backwards'});
 entryAnimations.add(a);a.onfinish=()=>entryAnimations.delete(a);a.oncancel=()=>entryAnimations.delete(a);
}
function animateCovers(delay=0){
 if(reduced.matches)return;
 const cards=[...track.children];if(!cards.length)return;
 window.portfolioSound?.cards(delay);
 track.scrollLeft=0;
 const origin=cards[0].getBoundingClientRect().left;
 cards.forEach((card,i)=>{
  if(!card.animate)return;
  const distance=origin-card.getBoundingClientRect().left;
  const a=card.animate([
   {transform:`translateX(${distance}px) rotate(${-i*1.2}deg) scale(.97)`},
   {transform:'translateX(0) rotate(0deg) scale(1)'}
  ],{duration:600,delay:delay+i*85,easing:'cubic-bezier(.22,.7,.25,1)',fill:'backwards'});
  entryAnimations.add(a);a.onfinish=()=>entryAnimations.delete(a);a.oncancel=()=>entryAnimations.delete(a);
 });
}
function reveal(i,token){
 if(token!==version||pages[i].classList.contains('revealed'))return;
 const page=pages[i];page.classList.add('revealed');page.inert=false;statusEl.textContent=titles[i];
 page.querySelectorAll('.enter').forEach(el=>{
  if(el.classList.contains('work-shelf'))return;
  let delay=Number(el.style.getPropertyValue('--order')||0)*150;
  if(i===3&&el.classList.contains('method'))delay=300+[...page.querySelectorAll('.method')].indexOf(el)*400;
  if(el.classList.contains('contact-cta'))delay=1500;
  animateEntry(el,delay);
 });
 if(i===2)animateCovers(350);
}
let stopPlayback=()=>{};
function settle(i,token){if(token!==version)return;stopPlayback();videos.forEach(v=>v.pause());still.src=clips[i].end;videos.forEach(v=>v.classList.remove('visible'));reveal(i,token);prepareNext(i);}
async function showPage(i){
 if(i<0||i>3||i===current)return;const token=++version;stopPlayback();cancelEntrances();nav.forEach((b,n)=>n===i?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  // 保留已经加载过的视频资源，返回旧页面时只需从头播放，避免重新下载造成等待。
  videos.forEach((v,n)=>{v.pause();v.classList.remove('visible');if(n===i&&v.readyState>0){try{v.currentTime=0;}catch{}}});
 current=i;studio.dataset.page=i;scrollCue.hidden=i===3;pages.forEach((p,n)=>{p.hidden=false;p.inert=true;p.classList.remove('revealed','leaving');});
 try{history.replaceState(null,'','#'+hashes[i]);}catch{}
 still.src=clips[i].end;reveal(i,token);
 visited.add(i);
 if(reduced.matches){settle(i,token);return;}
 const v=videos[i];let active=true,frameId=null,stallTimer;
 stopPlayback=()=>{active=false;clearTimeout(watchdog);clearTimeout(stallTimer);if(frameId!==null&&v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(frameId);v.onended=v.onerror=v.onplaying=v.onwaiting=v.oncanplaythrough=null;};
 const valid=()=>active&&token===version;
 const finish=()=>{if(valid())settle(i,token);};
 v.onended=finish;v.onerror=finish;
 v.oncanplaythrough=()=>{if(valid())prepareNext(i);};
 v.onwaiting=()=>{clearTimeout(stallTimer);stallTimer=setTimeout(finish,650);};
 v.onplaying=()=>{
  if(!valid())return;clearTimeout(stallTimer);
  const swap=()=>{if(!valid())return;frameId=null;clearTimeout(watchdog);v.classList.add('visible');watchdog=setTimeout(finish,6000);};
  if(v.requestVideoFrameCallback){if(frameId!==null)v.cancelVideoFrameCallback(frameId);frameId=v.requestVideoFrameCallback(swap);}else swap();
 };
 watchdog=setTimeout(finish,800);
 try{prepareVideo(i);v.currentTime=0;await v.play();if(!valid()&&(token===version||current!==i))v.pause();}catch{finish();}
}
let scrollTimer,scrollFrame=0;
function activatePage(i){if(i!==current)showPage(i);}
function scrollFinished(){
 clearTimeout(scrollTimer);if(detail.open)return;
 const height=scroller.clientHeight;if(!height)return;
 const i=Math.max(0,Math.min(3,Math.round(scroller.scrollTop/height)));
 if(Math.abs(scroller.scrollTop-i*height)<3)activatePage(i);
}
scroller.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;if(!detail.open&&scroller.clientHeight)activatePage(Math.max(0,Math.min(3,Math.round(scroller.scrollTop/scroller.clientHeight))));});clearTimeout(scrollTimer);scrollTimer=setTimeout(scrollFinished,80);},{passive:true});
scroller.addEventListener('scrollend',scrollFinished);
function navigateTo(i){
 if(i<0||i>3||detail.open)return;
 const top=i*scroller.clientHeight;
 activatePage(i);
 scroller.scrollTo({top,behavior:'instant'});
}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>navigateTo(Number(b.dataset.go))));
scrollCue.addEventListener('click',()=>navigateTo(current+1));
window.addEventListener('hashchange',()=>{const i=hashes.indexOf(location.hash.slice(1));if(i>=0)navigateTo(i);});
scroller.addEventListener('keydown',e=>{
 if(detail.open||e.target.closest('button,a,input,textarea,[role="tablist"],.cover-track'))return;
 let destination;if(e.key==='ArrowDown'||e.key==='PageDown')destination=current+1;
 if(e.key==='ArrowUp'||e.key==='PageUp')destination=current-1;
 if(e.key==='Home')destination=0;if(e.key==='End')destination=3;
 if(destination!==undefined){e.preventDefault();navigateTo(destination);}
});
let scrollHeight=scroller.clientHeight;
new ResizeObserver(()=>{const h=scroller.clientHeight;if(h!==scrollHeight&&current>=0){scrollHeight=h;scroller.scrollTo({top:current*h,behavior:'instant'});}}).observe(scroller);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current>=0)settle(current,version);});
reduced.addEventListener('change',()=>{if(reduced.matches&&current>=0){cancelEntrances();settle(current,version);}});
const detail=document.querySelector('#detail'),detailContent=document.querySelector('#detail-content');
const profile={name:'梅俊生',age:'26 岁',location:'深圳龙岗',role:'AIGC 设计师',experience:'6 年',background:'新媒体运营 / 内容创作 / 活动策划',phone:'15794454784'};
const profileText=[`姓名：${profile.name}`,`年龄：${profile.age}`,`所在地：${profile.location}`,`岗位：${profile.role}`,`工作年限：${profile.experience}`,`工作背景：${profile.background}`,`联系电话：${profile.phone}（微信同号）`].join('\n');
const contactMarkup=`<div class="profile-heading"><h2>${profile.name}</h2><p>${profile.role}</p></div><dl class="profile-data"><div><dt>年龄</dt><dd>${profile.age}</dd></div><div><dt>所在地</dt><dd>${profile.location}</dd></div><div><dt>工作年限</dt><dd>${profile.experience}</dd></div><div><dt>工作背景</dt><dd>${profile.background}</dd></div><div><dt>联系方式</dt><dd><a href="tel:${profile.phone}">${profile.phone}</a><span class="wechat-note">微信同号</span></dd></div></dl><div class="copy-actions"><button id="copy-phone">复制电话号码</button><button id="copy-profile">复制全部信息</button></div><p id="copy-status" role="status" aria-live="polite"></p>`;
async function copyContact(all){
 const text=all?profileText:profile.phone,status=document.querySelector('#copy-status');
 document.querySelector('.copy-fallback')?.remove();
 try{await navigator.clipboard.writeText(text);status.textContent=all?'全部个人信息已复制':'电话号码已复制';}
 catch{const field=document.createElement('textarea');field.className='copy-fallback';field.readOnly=true;field.value=text;field.setAttribute('aria-label',all?'个人信息，长按复制':'电话号码，长按复制');status.after(field);field.focus();field.select();status.textContent='请长按下方已选中的内容复制。';}
}
const entries={
 content:'<h2>内容制作</h2><p>围绕产品和用户场景完成选题、脚本、拍摄与剪辑，产出适合抖音、小红书、视频号和公众号的内容。</p><p>具备发布、投放协作与复盘经验，可参与从策划到发布的内容生产流程。</p>',
 contact:contactMarkup,
 planning:'<p class="eyebrow">VISUAL PLANNING</p><h2>先理解，再表达。</h2><p>从产品信息与使用场景出发，梳理画面需要传递的重点，再确定视觉方向、构图与内容层级。</p><p>活动策划与新媒体运营经历，让我习惯先理解需求，再组织内容和传播表达。</p>',
 prompt:'<p class="eyebrow">PROMPT DESIGN</p><h2>把构想写成可执行的描述。</h2><p>围绕主体、场景、构图、光线与画面约束编写提示词，开展产品视觉、详情页画面和双语生图提示词练习。</p><div class="dialog-tools"><span>即梦</span><span>豆包</span><span>ChatGPT</span><span>WorkBuddy</span><span>Codex</span><span>扣子</span><span>ComfyUI</span></div>',
 iteration:'<p class="eyebrow">ITERATE & REFINE</p><h2>让每一轮调整有依据。</h2><p>对照创作目标检查生成效果，调整提示词和参考图，逐步优化主体一致性、构图、物品朝向和镜头衔接。</p><p>结合选题、脚本、拍摄、剪辑到发布复盘的内容生产经验，把单张画面放进完整的表达中。</p>',
 process:'<p class="eyebrow">STUDIO FILM · 创作记录</p><h2>让一个工作室，串起四个镜头。</h2><p>从人物三视图与场景参考开始，确定人物形象、桌椅位置与空间布局。为每个镜头设计起始画面，逐轮调整转身动作、运镜速度与观看方向。</p><p>转身与镜头推进 → 回到工作状态 → 走近桌面 → 展开工作空间。</p><p>这组短片用于个人网站的四屏叙事。画面与提示词分类展示的是本项目的关键帧及创作整理。</p>',
 'prompt-sample':'<p class="eyebrow">提示词示例 · 根据本项目创作要求整理</p><h2>自然转身，回到镜头前。</h2><p>9:16 竖屏，延续参考图中的人物外貌、服装与工作室布局。人物坐在椅子上工作，像听到熟悉的人打招呼，先自然转头，再随转椅转身看向镜头，表情放松，嘴角轻微上扬。镜头平稳向前推进，最终形成中心偏右的半身构图。动作保持日常速度，房间、桌面物品、屏幕内容与光影连续稳定。</p><p>控制重点：人物一致性、表情幅度、动作速度、空间连续性。</p>'
};

function openDialog(kind){detail.dataset.kind='profile';if(current>=0)settle(current,version);detailContent.innerHTML=entries[kind]||entries.prompt;detail.showModal();detail.scrollTop=0;}
document.querySelectorAll('[data-dialog]').forEach(b=>b.addEventListener('click',()=>openDialog(b.dataset.dialog)));
document.querySelector('#close-dialog').addEventListener('click',()=>detail.close());
detail.addEventListener('close',()=>{workRequest?.abort();workRequest=null;detail.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});});
detail.addEventListener('click',async e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close();}if(e.target.closest('#copy-phone'))await copyContact(false);if(e.target.closest('#copy-profile'))await copyContact(true);});
const descriptions={image:'用 AI 探索产品、人物与场景的视觉表达。',video:'用 AI 将创意转化为动态影像与叙事。',text:'将创作意图拆解为可执行的生成描述。'};
const labels={image:'图片作品',video:'视频作品',text:'提示词'};
const work=document.querySelector('#work-content'),track=document.querySelector('#cover-track');
let workRequest=null;
async function openWork(item,type){
 workRequest?.abort();workRequest=new AbortController();const request=workRequest;
 window.portfolioSound?.cancel();if(current>=0)settle(current,version);
 detail.dataset.kind=type;detailContent.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=item.title||labels[type];detailContent.append(heading);
 if(item.description&&type!=='text'){const intro=document.createElement('p');intro.className='work-description';intro.textContent=item.description;detailContent.append(intro);}
 if(!detail.open)detail.showModal();detail.scrollTop=0;
 if(type==='text'){
  const loading=document.createElement('span');loading.className='loading-spinner detail-spinner';loading.setAttribute('role','status');loading.setAttribute('aria-label','正在加载提示词');
  const body=document.createElement('p');body.className='prompt-body';body.textContent='';detailContent.append(loading,body);
  try{
   let text=item.text;
   if(!text){const response=await fetch(item.src,{signal:request.signal});if(!response.ok)throw Error('load');text=await response.text();}
   if(request.signal.aborted||workRequest!==request||!detail.open)return;
   loading.remove();body.textContent=text;
   const copy=document.createElement('button');copy.className='primary copy-prompt';copy.textContent='复制提示词';
   const status=document.createElement('p');status.className='work-status';status.setAttribute('role','status');
   copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);status.textContent='提示词已复制';}catch{status.textContent='请长按正文选择并复制。';}});
   detailContent.append(copy,status);
  }catch(error){if(request.signal.aborted)return;loading.remove();body.textContent='暂时未能加载提示词，请重试。';const retry=document.createElement('button');retry.className='primary';retry.textContent='重新加载';retry.addEventListener('click',()=>void openWork(item,type));detailContent.append(retry);}
 }else{
  const media=document.createElement(type==='video'?'video':'img');media.className='work-media';
  const shell=document.createElement('div');shell.className='work-media-shell';
  const loading=document.createElement('span');loading.className='loading-spinner detail-spinner';loading.setAttribute('role','status');loading.setAttribute('aria-label','正在加载作品');
  const status=document.createElement('p');status.className='work-status';status.setAttribute('role','status');
  const markLoaded=()=>{shell.classList.add('is-loaded');loading.remove();status.textContent='';};
  shell.append(loading,media);
  if(type==='video'){media.controls=true;media.playsInline=true;media.preload='auto';media.poster=item.cover;media.setAttribute('playsinline','');media.addEventListener('loadeddata',markLoaded,{once:true});media.addEventListener('canplay',markLoaded,{once:true});}
  else{media.alt=item.title||labels[type];media.decoding='async';media.addEventListener('load',markLoaded,{once:true});}
  media.onerror=()=>{loading.remove();status.textContent='作品加载失败，请关闭后重试，或打开原文件。';};
  const original=document.createElement('a');original.className='original-work';original.href=media.src=item.src||item.cover;original.target='_blank';original.rel='noopener';original.textContent=type==='video'?'打开原视频 ↗':'查看原图 ↗';
  detailContent.append(original,shell,status);
 }
}
function renderWork(type){
 filter=type;document.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===type;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;});work.setAttribute('aria-labelledby','tab-'+type);document.querySelector('#work-description').textContent=descriptions[type];track.replaceChildren();
 const items=window.PORTFOLIO?.[type]||[];
 for(let i=0;i<Math.max(5,items.length);i++){
  const item=items[i]||{},card=document.createElement(item.cover?'button':'div');card.className='cover'+(item.cover?'':' empty');
  if(item.cover){
   const loader=document.createElement('span');loader.className='loading-spinner cover-loader';loader.setAttribute('role','status');loader.setAttribute('aria-label','正在加载封面');
   const img=new Image();img.loading='eager';img.decoding='async';img.fetchPriority=i<2?'high':'auto';img.alt=item.title||labels[type]+' '+(i+1);
   img.addEventListener('load',()=>{card.classList.add('is-loaded');loader.remove();},{once:true});
   img.addEventListener('error',()=>{loader.remove();card.classList.add('is-error');},{once:true});
   card.append(loader,img);card.setAttribute('aria-label','查看'+img.alt);card.addEventListener('click',()=>{if(suppressCardClick){suppressCardClick=false;return;}void openWork(item,type);});img.src=item.cover;
  }else{
   card.setAttribute('role','img');card.setAttribute('aria-label',labels[type]+'预留封面 '+(i+1));const number=document.createElement('span');number.className='slot-number';number.textContent=String(i+1).padStart(2,'0');const label=document.createElement('span');label.className='slot-label';label.textContent=labels[type];const note=document.createElement('small');note.textContent='待更新';label.append(note);card.append(number,label);
  }
  track.append(card);
 }
 track.scrollLeft=0;
}
let suppressCardClick=false,dragStartX=0,dragStartScroll=0,dragMoved=false,dragPointerType='';
track.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false)return;dragStartX=e.clientX;dragStartScroll=track.scrollLeft;dragMoved=false;dragPointerType=e.pointerType||'touch';track.classList.add('is-dragging');
});
track.addEventListener('pointermove',e=>{
 if(!track.classList.contains('is-dragging')||dragPointerType!=='mouse')return;
 const dx=e.clientX-dragStartX;if(Math.abs(dx)>6){dragMoved=true;track.scrollLeft=dragStartScroll-dx;e.preventDefault();}
});
const finishTrackDrag=()=>{
 if(!track.classList.contains('is-dragging'))return;track.classList.remove('is-dragging');
 if(dragMoved){suppressCardClick=true;track.classList.remove('bounce');void track.offsetWidth;track.classList.add('bounce');setTimeout(()=>track.classList.remove('bounce'),460);setTimeout(()=>{suppressCardClick=false;},180);}
};
track.addEventListener('pointerup',finishTrackDrag);track.addEventListener('pointercancel',finishTrackDrag);track.addEventListener('pointerleave',e=>{if(dragPointerType==='mouse'&&e.buttons)finishTrackDrag();});
async function changeFilter(type){if(type===filter)return;window.portfolioSound?.cancel();const token=++filterVersion;work.classList.add('changing');if(!reduced.matches)await new Promise(r=>setTimeout(r,130));if(token!==filterVersion)return;renderWork(type);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(token===filterVersion){work.classList.remove('changing');animateEntry(document.querySelector('#work-description'));animateCovers(120);}}));}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>changeFilter(b.dataset.filter)));
document.querySelector('.tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const all=['image','video','text'];const i=e.key==='Home'?0:e.key==='End'?2:(all.indexOf(filter)+(e.key==='ArrowRight'?1:2))%3;changeFilter(all[i]);document.querySelector('#tab-'+all[i]).focus();});
// 首屏先准备第一段影片，同时预取下一段，进入页面时优先显示可播放画面。
prepareVideo(0);prepareVideo(1);
renderWork('image');const initialPage=Math.max(0,hashes.indexOf(location.hash.slice(1)));scroller.scrollTo({top:initialPage*scroller.clientHeight,behavior:'instant'});activatePage(initialPage);
