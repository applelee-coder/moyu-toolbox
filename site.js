const $=q=>document.querySelector(q);
const mobile=/iPhone|Android|iPad|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const win=/Win/i.test(navigator.platform);
const first=$('#primary'),second=$('#secondary');
if(mobile){
 first.textContent='复制官网链接';first.dataset.show='share';second.hidden=true;
 $('#compat').textContent='Mac 版可下载 · Windows 版适配中';
 const below=$('#instructions button');below.textContent=first.textContent;below.dataset.show='share';
}else if(win){
 first.textContent='Windows 版进度';first.dataset.show='win';second.textContent='下载 Mac 版';second.dataset.show='mac';
 $('#compat').textContent='Windows 版适配中 · Mac 版已开放内测';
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
 try{await navigator.clipboard.writeText(u);$('#tip').textContent='官网链接已复制';$('#hint').textContent='把网址发给自己，再用 Mac 打开。'}
 catch{$('#tip').textContent='请长按复制网址';$('#hint').textContent='浏览器未允许自动复制，也可在浏览器中打开后分享。'}
 }
 }
 if(id==='mac')$('#result').textContent='';
 dialog.showModal();
});
$('#share input').onclick=e=>e.target.select();
$('#download').onclick=e=>{$('#result').textContent='请在浏览器的下载列表中查看。若未开始，可重试。';e.currentTarget.textContent='重新下载'};
const fish=$('.mascot'),lines=['我在忙，忙着勾脚','尾巴在动，也算运动吧？','喝水也算工位团建','今天的单词是 break'];
let n=0;
fish.onclick=()=>{$('.mascot span').textContent=lines[++n%lines.length];if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.mascot img').animate([{transform:'rotate(0)'},{transform:'rotate(-3deg)'},{transform:'rotate(1deg)'},{transform:'rotate(0)'}],{duration:430})};
