const $ = s => document.querySelector(s);
const board = $('#drawingBoard'), items = $('#planItems');
let rooms = [], selectedId = null, nextId = 1, zoom = 1, drag = null, toastTimer;
const presets = {
 living:{name:'Mehmonxona',w:5,h:4,color:'#e7edf9'},
 bedroom:{name:'Yotoqxona',w:4,h:3.5,color:'#f4eafa'},
 kitchen:{name:'Oshxona',w:3.5,h:3,color:'#e4f2e9'},
 bath:{name:'Hammom',w:2.5,h:2.5,color:'#e2f0fa'},
 office:{name:'Ish xonasi',w:3,h:3,color:'#fff3d9'},
 hall:{name:'Yo‘lak',w:3,h:2,color:'#edf0f5'}
};
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
function addRoom(type){const p=presets[type];if(!p)return;const room={id:nextId++,type,name:p.name,w:p.w,h:p.h,color:p.color,x:18+(rooms.length%4)*125,y:18+Math.floor(rooms.length/4)*115};rooms.push(room);selectRoom(room.id);render();toast(p.name+' qo‘shildi')}
document.querySelectorAll('.room-add').forEach(b=>b.addEventListener('click',()=>addRoom(b.dataset.room)));
function selectRoom(id){selectedId=id;const r=rooms.find(x=>x.id===id);$('#emptySelection').classList.toggle('hidden',!!r);$('#roomSettings').classList.toggle('hidden',!r);if(r){$('#roomLabel').value=r.name;$('#roomWidth').value=r.w;$('#roomHeight').value=r.h;$('#roomColor').value=r.color}}
function render(){items.innerHTML='';rooms.forEach(r=>{const el=document.createElement('div');el.className='room-block'+(r.id===selectedId?' selected':'');el.dataset.id=r.id;el.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w*20}px;height:${r.h*20}px;background:${r.color}`;el.innerHTML=`<strong></strong><small></small><span class="resize-hint">↘</span>`;el.querySelector('strong').textContent=r.name;el.querySelector('small').textContent=`${r.w} × ${r.h} m`;el.addEventListener('pointerdown',startDrag);el.addEventListener('click',e=>{e.stopPropagation();selectRoom(r.id);render()});items.appendChild(el)});const area=rooms.reduce((s,r)=>s+r.w*r.h,0);$('#totalArea').textContent=area.toFixed(1);$('#summaryArea').textContent=area.toFixed(1)+' m²';$('#roomCount').textContent=rooms.length+' ta xona';$('#summaryRooms').textContent=rooms.length;$('#areaBar').style.width=Math.min(area/200*100,100)+'%';$('#areaNote').textContent=area?'Maydon hisob-kitobi taxminiy':'Xonalarni qo‘shishdan boshlang'}
function startDrag(e){if(e.target.classList.contains('resize-hint'))return;const id=Number(e.currentTarget.dataset.id);selectRoom(id);render();const r=rooms.find(x=>x.id===id);drag={id,startX:e.clientX,startY:e.clientY,origX:r.x,origY:r.y};e.currentTarget.setPointerCapture(e.pointerId)}
items.addEventListener('pointermove',e=>{if(!drag)return;const r=rooms.find(x=>x.id===drag.id);r.x=Math.max(0,Math.min(620-r.w*20,drag.origX+(e.clientX-drag.startX)/zoom));r.y=Math.max(0,Math.min(430-r.h*20,drag.origY+(e.clientY-drag.startY)/zoom));const el=items.querySelector(`[data-id="${r.id}"]`);if(el){el.style.left=r.x+'px';el.style.top=r.y+'px'}});
items.addEventListener('pointerup',()=>{if(drag){drag=null;render()}});items.addEventListener('pointercancel',()=>drag=null);
board.addEventListener('click',e=>{if(e.target===board||e.target.id==='planGrid'){selectedId=null;selectRoom(null);render()}});
$('#roomLabel').addEventListener('input',e=>{const r=rooms.find(x=>x.id===selectedId);if(r){r.name=e.target.value;render()}});
$('#roomWidth').addEventListener('input',e=>{const r=rooms.find(x=>x.id===selectedId);if(r){r.w=clamp(Number(e.target.value)||1,1,20);render()}});
$('#roomHeight').addEventListener('input',e=>{const r=rooms.find(x=>x.id===selectedId);if(r){r.h=clamp(Number(e.target.value)||1,1,20);render()}});
$('#roomColor').addEventListener('input',e=>{const r=rooms.find(x=>x.id===selectedId);if(r){r.color=e.target.value;render()}});
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
$('#deleteRoom').addEventListener('click',()=>{rooms=rooms.filter(r=>r.id!==selectedId);selectedId=null;selectRoom(null);render();toast('Xona o‘chirildi')});
$('#resetPlan').addEventListener('click',()=>{if(!rooms.length)return toast('Chizma allaqachon bo‘sh');if(confirm('Barcha xonalarni o‘chirishni xohlaysizmi?')){rooms=[];selectedId=null;selectRoom(null);render();toast('Chizma tozalandi')}});
function updateZoom(){board.style.transform=`scale(${zoom})` ;$('#zoomValue').textContent=Math.round(zoom*100)+'%'}
$('#zoomIn').onclick=()=>{zoom=Math.min(1.5,zoom+.1);updateZoom()};
$('#zoomOut').onclick=()=>{zoom=Math.max(.6,zoom-.1);updateZoom()};
$('#gridToggle').onclick=()=>{$('#planGrid').classList.toggle('off');$('#gridToggle').classList.toggle('tool-active')};
$('#newProject').onclick=()=>{if(rooms.length&&!confirm('Yangi loyiha ochilsa, joriy chizma tozalanadi. Davom etasizmi?'))return;rooms=[];selectedId=null;nextId=1;$('#projectName').value='Yangi uy loyihasi';selectRoom(null);render();toast('Yangi loyiha tayyor')};
function exportPlan(){const scale=2,svgParts=[];svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="860" viewBox="0 0 620 430"><rect width="620" height="430" fill="#fff"/>`);if(!$('#planGrid').classList.contains('off')){for(let x=0;x<=620;x+=20)svgParts.push(`<path d="M${x} 0V430" stroke="#e9eef5" stroke-width=".5"/>`);for(let y=0;y<=430;y+=20)svgParts.push(`<path d="M0 ${y}H620" stroke="#e9eef5" stroke-width=".5"/>`)}rooms.forEach(r=>{svgParts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w*20}" height="${r.h*20}" fill="${r.color}" stroke="#526780" stroke-width="2"/>`);svgParts.push(`<text x="${r.x+r.w*10}" y="${r.y+r.h*10-3}" font-family="Arial" font-size="10" font-weight="bold" text-anchor="middle" fill="#34445c">${escapeXml(r.name)}</text>`);svgParts.push(`<text x="${r.x+r.w*10}" y="${r.y+r.h*10+12}" font-family="Arial" font-size="9" text-anchor="middle" fill="#65748a">${r.w} × ${r.h} m</text>`)});svgParts.push('</svg>');const blob=new Blob([svgParts.join('')],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob),img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=1240;c.height=860;const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.drawImage(img,0,0);const a=document.createElement('a');a.download='my-dream-house-plan.png';a.href=c.toDataURL('image/png');a.click();URL.revokeObjectURL(url);toast('PNG chizma saqlandi')};img.onerror=()=>toast('Rasmni yaratishda xatolik yuz berdi');img.src=url}
function escapeXml(s){return String(s).replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]))}
$('#exportBtn').onclick=exportPlan;$('#printBtn').onclick=()=>window.print();
$('#menuBtn').onclick=()=>document.querySelector('.topbar nav').classList.toggle('open');
render();
// Demo loyiha — muharrir qanday ishlashini darhol ko‘rsatadi.
addRoom('living');addRoom('kitchen');addRoom('bedroom');addRoom('bath');selectRoom(null);render();