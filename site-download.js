/* The download and integrity check run independently of usage reporting. */
(()=>{
const link=document.querySelector('#download'),status=document.querySelector('#result'),opt=document.querySelector('#analytics-consent')
const endpoint=document.querySelector('meta[name="moyu-metrics"]')?.content
const details=document.querySelector('#installHelp')
const note=t=>status.textContent=t
let busy=false
function notify(version){
 if(!endpoint||!opt?.checked||navigator.globalPrivacyControl===true)return
 try{
  const now=Date.now(),tokenKey='moyu:browser:1'
  let id=crypto.randomUUID()
  try{
   const saved=JSON.parse(localStorage.getItem(tokenKey)||'null')
   if(saved && saved.expires>now)id=saved.id
   else localStorage.setItem(tokenKey,JSON.stringify({id,expires:now+30*86400000}))
  }catch{}
  fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({id,kind:'download',version}),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}).catch(()=>{})
 }catch{}
}
if(endpoint&&opt&&navigator.globalPrivacyControl!==true){
 opt.closest('label').hidden=false
 opt.onchange=()=>{if(!opt.checked)try{localStorage.removeItem('moyu:browser:1')}catch{}}
}
link.onclick=async e=>{
 if(busy){e.preventDefault();return}
 if(!window.isSecureContext||!crypto.subtle||location.protocol==='file:'){note('请在浏览器下载列表查看进度，完成后请核对校验值。');return}
 e.preventDefault()
 busy=true;link.setAttribute('aria-busy','true');link.textContent='下载并核对中…'
 note('正在从官网获取安装包。')
 try{
  const res=await fetch(link.href,{credentials:'omit',cache:'no-store',redirect:'error'})
  if(!res.ok)throw Error()
  const blob=await res.blob()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')
  if(hash!==document.querySelector('#checksum').textContent.trim()){
   note('文件与官网校验值不一致，已停止保存。请勿安装，稍后刷新官网重试。');return
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=link.href.split('/').pop()
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000)
  notify(a.download.slice(5,-4))
  note('安装包已通过文件校验。请在浏览器下载列表确认保存，再打开 DMG。')
  details.open=true
 }catch{note('下载未完成，请检查网络后重试。如浏览器无法保存，可使用下方直接下载并手动核对。')}
 finally{busy=false;link.removeAttribute('aria-busy');link.textContent='重新下载'}
}
})()
