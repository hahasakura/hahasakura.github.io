'use strict'
const $=s=>document.querySelector(s)
const root=document.documentElement,main=$('main'),stage=$('.stage'),list=$('#projects')
const compact=matchMedia('(max-width:800px)'),motion=matchMedia('(prefers-reduced-motion:reduce)')
let active=0,english=false
const chosen=[0,0,0,0]
const t=(cn,en)=>english?en:cn
const text=pair=>t(...pair)
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const data=[
 {
  title:['HH Framework','HH Framework'],device:['HH / 权限管理','HH / Access'],
  intro:['让多个应用共用一套账号和权限。试着切换角色，看看同一份通讯录里有多少人可见。','Shared identity and permissions for business apps. Switch roles to see who appears in the same directory.'],
  keys:[['user','成员','Member'],['group','主管','Lead'],['admin','管理员','Admin']],
  examples:[
   [['成员权限','MEMBER'],['我的小组','My team'],['3 位联系人','3 contacts']],
   [['主管权限','LEAD'],['整个部门','Department'],['12 位联系人','12 contacts']],
   [['管理权限','ADMIN'],['全公司','Company'],['48 位联系人','48 contacts']]
  ],
  links:[['访问官网','Website','https://hahasakura.github.io/hh-framework/'],['源码','Code','https://github.com/hahasakura/hh_framework']]
 },
 {
  title:['hahaRag','hahaRag'],device:['RAG / 文档问答','RAG / Recall'],
  intro:['把团队文档变成可以提问的知识库。读完 AI 的回答，还能回到原文核对出处。','A self-hosted knowledge base and agent platform. Follow an example question through to its source in the project README.'],
  keys:[['ask','提问','Ask'],['reply','回答','Answer'],['book','原文','Source']],
  examples:[
   [['知识库问答','QUESTION'],['能接入 Notion 吗？','Use Notion?'],['项目资料','Project docs']],
   [['回答','ANSWER'],['可以连接','Yes'],['来源 · 项目文档','From README']],
   [['原文片段','EXCERPT'],['Notion 数据源','Notion source'],['项目文档 · 接入资料','README · Import']]
  ],
  links:[['查看源码','Source code','https://github.com/hahasakura/haharag'],['阅读文档','Docs','https://github.com/hahasakura/haharag#readme']]
 },
 {
  title:['命语','Mingyu'],device:['命语 / 六爻','MY / I Ching'],
  intro:['模拟三枚铜钱起卦，对照本卦和变卦。基于 Brhiza 的开源项目改编，适配了 GitHub Pages。','Cast three coins and compare the changing lines. Adapted from Brhiza’s project for GitHub Pages.'],
  keys:[['cast','起卦','Cast'],['lines','本卦','First'],['change','变卦','Change']],
  links:[['打开命语','Open app','https://hahasakura.github.io/mingyu/'],['源码','Code','https://github.com/hahasakura/mingyu'],['原项目','Upstream','https://github.com/Brhiza/mingyu']]
 },
 {
  title:['HHCortex','HHCortex'],device:['HHCortex / 交付','HHCortex / Delivery'],
  intro:['把团队的研发流程交给多个编程 Agent。试试切换阶段，看看需求如何被澄清、实现和验收。','An open-source multi-agent delivery platform. Switch stages to see how a requirement is clarified, implemented and accepted.'],
  keys:[['ask','需求','Brief'],['lines','实现','Build'],['admin','验收','Accept']],
  examples:[
   [['需求澄清','BRIEF'],['订单支持导出','Order export'],['产品经理 · 验收标准','PM · acceptance']],
   [['代码实现','BUILD'],['Codex 提交分支','Codex branch'],['自动化测试运行中','Tests running']],
   [['人工验收','ACCEPT'],['通过并合并','Approve & merge'],['项目负责人确认','Owner sign-off']]
  ],
  links:[['访问官网','Website','https://hahasakura.github.io/hhcortex/'],['源码','Code','https://github.com/hahasakura/HHCortex']]
 }
]
// Pixel icons use a 15×15 matrix on the device display.
const pictures=[
 ['000011111110000','000110000011000','001100000001100','001100000001100','001100000001100','111111111111111','111111111111111','111111000111111','111110000011111','111111000111111','111111101111111','111111101111111','111111111111111','011111111111110'],
 ['000111000011000','001111100111100','001101100100100','001111100111100','000111000011000','000000000000000','001111100111100','011111110011110','110000011001111','110000011001111','110000011001111','111111111001111'],
 ['000000010000000','000011111110000','011111111111110','011111111111110','011111111111110','011111111110110','011111111100110','011101111001110','001100110011100','001110000111100','000111001111000','000011111110000','000001111100000','000000010000000'],
 ['001111111111100','011111111111110','110000000000011','110001111100011','110011000110011','110000001110011','110000011000011','110000000000011','110000011000011','110000000000011','011111111111110','001111111111100','001110000000000','001100000000000'],
 ['001111111111100','011111111111110','110000000000011','110000000000011','110111111111011','110000000000011','110111111000011','110000000000011','110111110000011','110000000000011','011111111111110','001111111111100','001110000000000','001100000000000'],
 ['001111000111100','011111101111110','110000111000011','110000111000011','110000111000011','110000111000011','110000111000011','110000111000011','110000111000011','110000111000011','111111111111111','000111111111000','000000111000000'],
 ['011111111111110','010000000000010','010111111111010','010000000000010','010111111110010','010000000000010','010111111111010','010000000000010','010011111110010','010000000000010','010111111110010','010000000000010','010000000000010','011111111111110'],
 ['000110000110000','001000001000000','010000010000000','010000100000000','001000010000000','000110000110000','000000000000000','000001111000000','000001111000000','000000000000000','000000000000000','000000000000000','000000000000000','000000000000000'],
 ['001111111111100','011111111111110','110000000000011','110001100000011','110001100000011','110000110000011','110000011000011','110000001100011','110000000110011','110000000011011','110000000001111','011111111111110','001111111111100','000000000000000'],
 ['011111111111110','010000000000010','010111111111010','010000000000010','010111111110010','010000000000010','010111111111010','010000000000010','010011111110010','010000000000010','010111111110010','010000000000010','010000000000010','011111111111110'],
 ['000110000110000','001000001000000','010000010000000','010000100000000','001000010000000','000110000110000','000000000000000','000001111000000','000001111000000','000000000000000','000000000000000','000000000000000','000000000000000','000000000000000'],
 ['001111111111100','011111111111110','110000000000011','110001100000011','110001100000011','110000110000011','110000011000011','110000001100011','110000000110011','110000000011011','110000000001111','011111111111110','001111111111100','000000000000000']
]
const numberMap=[1,43,14,34,9,5,26,11,10,58,38,54,61,60,41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,27,24,44,28,50,32,57,48,18,46,6,47,64,40,59,29,4,7,33,31,56,62,53,39,52,15,12,45,35,16,20,8,23,2]
const names='乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫 随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒 遁 大壮 晋 明夷 家人 睽 蹇 解 损 益 夬 姤 萃 升 困 井 革 鼎 震 艮 渐 归妹 丰 旅 巽 兑 涣 节 中孚 小过 既济 未济'.split(' ')
let lines=null
function throwCoins(){
 const coins=crypto.getRandomValues(new Uint8Array(18))
 lines=Array.from({length:6},(_,i)=>6+(coins[3*i]&1)+(coins[3*i+1]&1)+(coins[3*i+2]&1))
}
function reading(key){
 const v=lines||[7,8,7,8,7,8]
 const moving=v.filter(x=>x===6||x===9).length
 const bits=v.map(x=>key===2?+(x===6||x===7):x%2)
 const n=numberMap[63-parseInt(bits.join(''),2)]
 const pic=[]
 for(const x of bits.slice().reverse())pic.push(x?'011111111111110':'011111000111110','')
 return [pic,lines?[key===2?t('变卦','CHANGED'):t('本卦','ORIGINAL'),t(names[n-1]+'卦','No. '+n),t(moving+' 个动爻',moving+' changing')]:[t('三钱法','I CHING'),t('按键起卦','Cast coins'),t('六爻演示','Try a cast')]]
}
function display(animate=true){
 const k=chosen[active]
 let [pic,labels]=active===2?reading(k):[pictures[active*3+k],data[active].examples[k].map(text)]
 const offset=Math.floor((15-pic.length)/2)
 Array.from($('#pixels').children).forEach((dot,i)=>dot.classList.toggle('on',pic[Math.floor(i/15)-offset]?.[i%15]==='1'))
 ;['hint','value','extra'].forEach((id,i)=>$('#'+id).textContent=labels[i])
 Array.from($('.keys').children).forEach((e,i)=>e.setAttribute('aria-pressed',String(i===k)))
 Array.from($('.lights').children).forEach((e,i)=>e.classList.toggle('on',i===k))
 if(animate&&!motion.matches)$('#readout').animate([{opacity:.45},{opacity:1}],{duration:170})
}
function place(){
 const parent=compact.matches?list.children[active]:main
 if(stage.parentNode!==parent)parent.append(stage)
}
function select(i,animate=true){
 active=i
 main.dataset.project=i
 Array.from(list.children).forEach((el,j)=>{
  el.querySelector('button').setAttribute('aria-expanded',String(j===i))
  el.querySelector('.summary').hidden=j!==i
 })
 const project=data[i]
 place()
 stage.setAttribute('aria-label',text(project.title)+t(' 交互演示',' interactive demo'))
 $('#badge').textContent=text(project.device)
 $('.keys').replaceChildren(...project.keys.map(([glyph,cn,en],j)=>{
  const button=document.createElement('button')
  button.className='key'
  button.innerHTML=icon(glyph)+'<span>'+t(cn,en)+'</span>'
  button.onclick=()=>{
   if(active===2&&(j===0||!lines))throwCoins()
   chosen[i]=j
   display()
   button.classList.add('press')
   setTimeout(()=>button.classList.remove('press'),120)
  }
  return button
 }))
 display(false)
 if(animate&&!motion.matches)stage.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
}
function setTheme(theme){
 root.dataset.theme=theme
 $('#theme use').setAttribute('href',theme==='light'?'#moon':'#sun')
 $('#theme').setAttribute('aria-label',theme==='light'?t('夜间模式','Dark mode'):t('日间模式','Light mode'))
}
function render(){
 root.lang=t('zh-CN','en')
 document.title=t('hahasakura · 个人主页','hahasakura · Portfolio')
 $('nav').setAttribute('aria-label',t('导航','Navigation'))
 $('#close').setAttribute('aria-label',t('关闭','Close'))
 $('#lang').textContent=t('EN','中')
 $('#lang').setAttribute('aria-label',t('Switch to English','切换中文'))
 document.querySelectorAll('[data-cn]').forEach(el=>el.textContent=t(el.dataset.cn,el.dataset.en))
 setTheme(root.dataset.theme||'light')
 list.replaceChildren(...data.map((p,i)=>{
  const row=document.createElement('article')
  row.innerHTML='<button class="trigger" aria-controls="project-'+i+'">'+text(p.title)+icon('arrow')+'</button><div class="summary" id="project-'+i+'"><p>'+text(p.intro)+'</p><div class="links"></div></div>'
  for(const [cn,en,url] of p.links){
   const link=document.createElement('a')
   link.href=url;link.target='_blank';link.rel='noopener noreferrer'
   link.innerHTML=t(cn,en)+icon('out')
   row.querySelector('.links').append(link)
  }
  const trigger=row.querySelector('.trigger')
  trigger.onclick=()=>{
   if(i!==active){
    select(i)
    if(compact.matches)row.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'})
   }else $('.key').focus({preventScroll:false})
  }
  trigger.onkeydown=e=>{
   const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:['ArrowRight','ArrowDown'].includes(e.key)?1:0
   if(!dir)return
   e.preventDefault()
   const j=(i+dir+data.length)%data.length
   select(j);list.children[j].querySelector('button').focus()
  }
  return row
 }))
 select(active,false)
}
$('#pixels').innerHTML='<i></i>'.repeat(225)
const favicon=document.createElement('link')
favicon.rel='icon'
favicon.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 30" color="#18191b">'+$('#cat').innerHTML.replace('var(--bg)','#fafaf9')+'</svg>')
document.head.append(favicon)
$('.grill').innerHTML='<i></i>'.repeat(11)
compact.addEventListener('change',place)
$('#theme').onclick=()=>{
 setTheme(root.dataset.theme==='dark'?'light':'dark')
 try{localStorage.setItem('hh-studio-theme',root.dataset.theme)}catch{}
}
$('#lang').onclick=()=>{english=!english;render()}
const about=$('dialog')
$('#about-open').onclick=()=>about.showModal()
$('#close').onclick=()=>about.close()
about.onclick=e=>{
 if(e.target!==about)return
 const r=about.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)about.close()
}
render()
