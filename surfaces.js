"use strict";
(() => {
 const ns='http://www.w3.org/2000/svg';
 const rows=[...document.querySelectorAll('.compact-skill')];
 function draw(row){
  const w=row.clientWidth,h=row.clientHeight;
  if(!w||!h)return;
  const svg=row.querySelector('.skill-surface'),path=svg.firstElementChild;
  const title=row.querySelector('h3');
  const tab=Math.min(w-55,Math.max(w*.56,title.offsetLeft+title.offsetWidth+20));
  const r=14,step=30,turn=12;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  path.setAttribute('d',`M ${r} 0 H ${tab-turn} Q ${tab} 0 ${tab} ${turn} V ${step-turn} Q ${tab} ${step} ${tab+turn} ${step} H ${w-r} Q ${w} ${step} ${w} ${step+r} V ${h-r} Q ${w} ${h} ${w-r} ${h} H ${r} Q 0 ${h} 0 ${h-r} V ${r} Q 0 0 ${r} 0 Z`);
 }
 const observer=new ResizeObserver(entries=>entries.forEach(e=>draw(e.target)));
 rows.forEach(row=>{
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.classList.add('skill-surface');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  svg.append(path);row.prepend(svg);observer.observe(row);draw(row);
 });
 if(document.fonts)document.fonts.ready.then(()=>rows.forEach(draw));
})();
