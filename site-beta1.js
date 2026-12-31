const $=q=>document.querySelector(q);
const mobile=/iPhone|Android|iPad|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const win=/Win/i.test(navigator.platform);
const first=$('#primary'),second=$('#secondary');
if(mobile){
 first.textContent='复制官网链接';first.dataset.show='share';second.hidden=true;
 $('#compat').textContent='Mac 版可下载 · Windows 开放内测';
 for(const b of document.querySelectorAll('[data-show=win], #instructions button')){b.textContent=first.textContent;b.dataset.show='share'}
}else if(win){
 first.textContent='下载 Windows 内测版';first.dataset.show='win';second.textContent='下载 Mac 版';second.dataset.show='mac';
 $('#compat').textContent='Windows 10 / 11 · 内测版 1 · ZIP · 4.4 MB';
}
function tabs(w){
 $('#wt').setAttribute('aria-pressed',String(w));$('#mt').setAttribute('aria-pressed',String(!w));
 $('#instructions').hidden=w;$('#windows').hidden=!w;
}
tabs(win&&!mobile);$('#mt').onclick=()=>tabs(false);$('#wt').onclick=()=>tabs(true);
const menu=$('#menu');
function nav(open){$('#nav').classList.toggle('expanded',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>nav(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape')nav(false)});
document.addEventListener('click',async e=>{
 const el=e.target.closest('button,a');if(el!==menu)nav(false);
 const d=$('dialog[open]');
 if(d&&(e.target===d||el?.matches('.close,a[href^="#"],[data-show]')))d.close();
 if(!el?.dataset.show)return;
 const id=el.dataset.show, dialog=document.getElementById(id);
 if(id==='share'){
 const u=location.href.split('#')[0];
 if(!/^https?:/.test(u)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
 $('#tip').textContent='本地预览';$('#hint').textContent='本地文件仅限当前设备，正式上线后可复制官网链接。';$('#share input').hidden=true;
 }else{
 $('#share input').value=u;
 try{await navigator.clipboard.writeText(u);$('#tip').textContent='官网链接已复制';$('#hint').textContent='把网址发给自己，再用 Mac 或 Windows 电脑打开。'}
 catch{$('#tip').textContent='请长按复制网址';$('#hint').textContent='浏览器未允许自动复制，也可在浏览器中打开后分享。'}
 }
 }
 if(id==='win'&&el.closest('#versions'))tabs(true);
 if(id==='mac')$('#result').textContent='';
 dialog.showModal();
});
$('#share input').onclick=e=>e.target.select();
const fish=$('.mascot'),lines=['我在忙，忙着勾脚','尾巴在动，也算运动吧？','喝水也算工位团建','今天的单词是 break'];
let n=0;
fish.onclick=()=>{$('.mascot span').textContent=lines[++n%lines.length];if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.mascot img').animate([{transform:'rotate(0)'},{transform:'rotate(-3deg)'},{transform:'rotate(1deg)'},{transform:'rotate(0)'}],{duration:430})};

;(()=>{
 const link=$('#win-download'),status=$('#win-status')
 link.onclick=async e=>{
   if(link.hasAttribute('aria-busy')){e.preventDefault();return}
   if(location.protocol!=='https:'||!window.crypto?.subtle){
     status.textContent='请在浏览器下载列表确认保存，并核对 ZIP 文件校验值。'
     return
   }
   e.preventDefault()
   link.setAttribute('aria-busy','true')
   link.textContent='正在校验…'
   status.textContent='正在从官网获取 Windows 内测版。'
   try{
     const response=await fetch(link.href,{credentials:'omit',cache:'no-store',redirect:'error'})
     if(!response.ok)throw Error()
     const file=await response.blob()
     const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
     const hex=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
     if(hex!==$('#win-sha').textContent.trim()){
       status.textContent='ZIP 校验失败，已停止保存。请刷新官网后重试。'
       return
     }
     const a=document.createElement('a')
     a.href=URL.createObjectURL(file)
     a.download=link.href.split('/').pop()
     document.body.appendChild(a)
     a.click()
     a.remove()
     setTimeout(()=>URL.revokeObjectURL(a.href),120000)
     status.textContent='ZIP 已通过校验。请在下载列表确认保存，全部解压后再打开 Moyu.exe。'
   }catch{
     status.textContent='下载未完成，请检查网络后重试。'
   }finally{
     link.removeAttribute('aria-busy')
     link.textContent='下载 Windows 内测版'
   }
 }
})()
