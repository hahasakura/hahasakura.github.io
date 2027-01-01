"use strict";
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = name => '<span class="icon">' + icons[name] + '</span>';

$$("[data-icon]").forEach(el => { el.innerHTML = icons[el.dataset.icon]; });
$("#centers").innerHTML = services.map((s,i) => `
  <button class="center" data-service="${i}">
    <span class="head">${icon(s.icon)}${s.name}</span>
    <span class="arrow">${icons["arrow-up"]}</span>
    <span class="description">${s.intro}</span>
  </button>`).join("");
$("#dropdown").innerHTML = services.map((s,i) =>
  `<button data-service="${i}">${icons[s.icon]}${s.name}</button>`).join("");

const nav = $("#navigation");
const dropdown = $("#dropdown");
const menuToggle = $("#menu-toggle");
const dropToggle = $("#drop-toggle");
function menu(open) {
  nav.classList.toggle("open",open);
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.innerHTML = icons[open ? "close" : "menu"];
}
function drop(open) {
  dropdown.hidden = !open;
  dropToggle.setAttribute("aria-expanded",String(open));
}
function hideMenus() { menu(false); drop(false); }
const anchors = $$("nav a");
function updateLocation() {
  const current = anchors.filter(a => $(a.hash).getBoundingClientRect().top <= 130).at(-1) || anchors[0];
  anchors.forEach(a => {
    if (a === current) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll",updateLocation,{passive:true});
window.addEventListener("resize",updateLocation);
window.matchMedia("(max-width: 1200px)").addEventListener("change",hideMenus);
document.addEventListener("focusin",e => {
  if(!e.target.closest(".menu-parent")) drop(false);
  if(!e.target.closest(".header")) menu(false);
});

// Local illustration of a change set. No project files or AI services are accessed.
const resolved = new Set();
function renderChecks() {
  $("#rules").innerHTML = harnessRules.map(({title,issue,fix,action},i) => {
    const ok = resolved.has(i);
    return `<div class="rule ${ok?"pass":""}">
      <span class="rule-state">${icons[ok?"check-circle":"close"]}</span>
      <div><strong>${title}</strong><p>${ok?fix:issue}</p></div>
      ${ok ? "<span>已通过</span>" : `<button data-fix="${i}">${action}</button>`}
    </div>`;
  }).join("");
  const remaining = harnessRules.length - resolved.size;
  $("#verdict").textContent = remaining ? `已拦截 · ${remaining} 项待修正` : "检查通过 · 待独立复核";
  $("#verdict").classList.toggle("pass",!remaining);
  $("#repair").innerHTML = remaining ? "全部修正并复验"+icons["arrow-right"] : "重新演示"+icons.reload;
}
function resetChecks() {
  resolved.clear();
  renderChecks();
}
$("#rules").addEventListener("click",e=>{
  const button = e.target.closest("[data-fix]");
  if(!button) return;
  resolved.add(+button.dataset.fix);
  renderChecks();
  ($("[data-fix]") || $("#repair")).focus({preventScroll:true});
});
$("#repair").addEventListener("click",()=>{
  if(resolved.size===harnessRules.length) return resetChecks();
  harnessRules.forEach((_,i)=>resolved.add(i));
  renderChecks();
});
$("[data-replay]").addEventListener("click",resetChecks);
renderChecks();

// Scene interactions affect only the example currently displayed.
const scene = $("#scene");
const sceneTabs = $("#scene-tabs");
const initialState = () => ({ app:0, separate:false, manager:false, exported:false, approval:0, batch:0 });
let state = initialState();
let currentScene = 0;
sceneTabs.innerHTML = scenarios.map((s,i) =>
  `<button data-scene="${i}">${icons[s.icon]}${s.title}</button>`).join("");

function showScene(index) {
  currentScene = index;
  state = initialState();
  const s = scenarios[index];
  $$("#scene-tabs button").forEach((el,i) => el.setAttribute("aria-pressed",String(i===index)));
  scene.innerHTML = `
    <div class="story">
      <h3>${s.heading}</h3><p>${s.text}</p>
      <ul>${s.tips.map(t=>`<li>${icons["check-circle"]}${t}</li>`).join("")}</ul>
      <button class="text-link" data-doc="${s.guide}">阅读${guides[s.guide].title}指南${icons["arrow-right"]}</button>
    </div>
    <div class="stage">
      <div class="demo">
        <div class="demo-head"><img src="assets/hh.svg" alt="">${s.demo}
          <button data-act="reset" title="重置演示" aria-label="重置演示">${icons.reload}</button>
        </div>
        <div class="demo-body"></div>
      </div>
    </div>`;
  updateDemo();
}
const statusLine = (text, type="") => `<div class="outcome ${type}" role="status">${icons[type==="warn"?"lock":"check-circle"]}${text}</div>`;
const choice = (label,action,selected) => `<button data-act="${action}" aria-pressed="${selected}">${label}</button>`;

function appDemo() {
  const apps = [["办公门户","desktop"],["协作空间","team"],["伙伴中心","global"]];
  const message = state.separate ? "伙伴中心使用独立用户池，需重新认证。" :
    state.app===1 ? "已复用登录状态，协作空间授权通过。" : "办公门户已登录，切换应用试试。";
  return `<div class="subhead">林夏 · 企业用户池</div>
    ${apps.map(([label,image],i) => `
      <div class="app-row">${icon(image)}
        <span>${label}<small>${i===2?"伙伴用户池":"企业用户池"}</small></span>
        <button data-act="app${i}" aria-label="${label}，${i===state.app?"当前应用":"切换应用"}"
          ${i===state.app?"disabled":""}>${i===state.app?"当前应用":"切换应用"}</button>
      </div>`).join("")}
    ${statusLine(message,state.separate?"warn":"")}`;
}

function permissionDemo() {
  const manager = state.manager;
  const people = [["许安","产品一组","131 0000 0081"],["方宁","产品一组","131 0000 0082"],["齐远","产品二组","131 0000 0083"]];
  const shown = people.slice(0,manager?3:2);
  const feedback = state.exported
    ? (manager?"已通过导出校验，允许导出部门内 3 条记录。":"当前角色没有导出权限。")
    : (manager?"可查看部门内 3 条记录及完整手机号。":"仅可查看本组 2 条记录，手机号已脱敏。");
  return `<div class="toolbar">
      <div class="choices">${choice("项目成员","member",!manager)}${choice("部门负责人","manager",manager)}</div>
      <button data-act="export">核验导出</button></div>
    <table><thead><tr><th>姓名</th><th>所属小组</th><th>手机号</th></tr></thead>
    <tbody>${shown.map(([name,team,phone])=>`<tr><td>${name}</td><td>${team}</td><td>${manager?phone:phone.replace("0000","****")}</td></tr>`).join("")}</tbody></table>
    ${statusLine(feedback,!manager&&state.exported?"warn":"")}`;
}

function approvalDemo() {
  const step = state.approval;
  const labels = ["等待提交","等待审批","审批通过","申请驳回"];
  const results = ["提交后，负责人将收到待办提醒。","负责人陈舟收到 1 条待办，等待处理。","已通知林夏，应用收到审批通过事件。","林夏收到驳回通知，资料访问权限未变。"];
  return `<div class="subhead">产品手册 · 查阅申请<span>${labels[step]}</span></div>
    <ol class="timeline">
      <li class="on">林夏 · 申请人 <small>${step?"已提交":"申请查阅项目资料"}</small></li>
      <li class="${step?"on":""}">陈舟 · 项目负责人 <small>${step<2?"审批节点":labels[step]}</small></li>
      <li class="${step>1?"on":""}">结果通知 <small>${step>1?"已发送":"等待审批结论"}</small></li>
    </ol>
    <div class="toolbar">
      ${step === 1 ? '<button class="solid" data-act="accept">通过</button><button data-act="reject">驳回</button>'
      : (step===0 ? '<button class="solid" data-act="submit">提交申请</button>' : '<button data-act="again">重新演示</button>')}
    </div>
    ${statusLine(results[step],step===3?"warn":"")}`;
}

function versionDemo() {
  const mixed = state.batch===0;
  return `<div class="toolbar"><div class="choices">${choice("批次 01","first",mixed)}${choice("批次 02","second",!mixed)}</div>
      <strong>hh-server</strong></div>
    <table><thead><tr><th>实例</th><th>目标</th><th>构建</th><th>线上回执</th></tr></thead>
      <tbody>${["01","02","03"].map(id=>`<tr><td>副本 ${id}</td><td>2.1.0</td><td>2.1.0</td>
        ${id==="03"&&mixed?'<td class="warn">2.0.0</td>':'<td>2.1.0</td>'}</tr>`).join("")}</tbody>
    </table>
    ${statusLine(mixed?"副本 03 仍为旧版，升级尚未完成。":"三个实例与目标一致，业务观察通过，升级完成。",mixed?"warn":"")}`;
}

function updateDemo() {
  $(".demo-body").innerHTML = [appDemo,permissionDemo,approvalDemo,versionDemo][currentScene]();
}
function interact(action) {
  switch(action) {
    case "reset": case "again": state=initialState(); break;
    case "app0": case "app1": state.app=Number(action.at(-1)); state.separate=false; break;
    case "app2": state.separate=true; break;
    case "member": case "manager": state.manager=action==="manager"; state.exported=false; break;
    case "export": state.exported=true; break;
    case "submit": state.approval=1; break;
    case "accept": state.approval=2; break;
    case "reject": state.approval=3; break;
    case "first": case "second": state.batch=action==="second"?1:0; break;
  }
  updateDemo();
  const focusTarget = $(`[data-act="${action}"]:not(:disabled)`) || $(".demo-body button:not(:disabled)");
  focusTarget?.focus({preventScroll:true});
}

function showDiagram(index) {
  $$("#arch-tabs button").forEach((el,i) => el.setAttribute("aria-pressed",String(i===index)));
  $("#diagram").innerHTML = index === 0 ? `
    <div class="layers">
      <div class="client-layer"><span>${icons.laptop}企业应用 · 同源 BFF</span><span>${icons.api}开放接口 · SDK</span></div>
      <div class="server-layer">
        <strong>${icons["cloud-server"]}hh-server</strong>
        <div class="modules">
          ${modulesInfo.map(([id,name,img,service])=>`
            <button ${service==null?"data-doc='4'":`data-service="${service}"`}>
              ${icons[img]}<span>${name}<small>${id}</small></span>
            </button>`).join("")}
        </div>
      </div>
      <div class="data-layer">${icons.database}PostgreSQL <span>按模块隔离数据与事务</span></div>
    </div>` :
    `<div class="unit-grid">${(index===1?builds:stack).map(([img,name,description])=>
      `<article class="unit"><h3 class="head">${icon(img)}${name}</h3><p>${description}</p></article>`).join("")}</div>`;
}

// A shared native dialog handles focus and keyboard dismissal.
const panel = $("#panel");
const panelBody = $("#panel-body");
function openPanel(type,body) {
  panel.className = type;
  panelBody.innerHTML = body;
  if (!panel.open) panel.showModal();
  panel.scrollTop=0;
  panelBody.scrollTop=0;
  $(".close").focus({preventScroll:true});
}
function showService(i) {
  const s = services[i];
  openPanel("service-panel",`
    <div class="panel-title">${icon(s.icon)}<h2 id="panel-title">${s.name}</h2></div>
    <p>${s.intro}</p>
    <ul class="points">${s.items.map(t=>`<li>${icons["check-circle"]}${t}</li>`).join("")}</ul>
    <aside><b>应用示例</b><p>${s.example}</p></aside>
    <div class="panel-actions"><a class="button primary small" data-scene="${s.scene}" href="#scenarios">体验${scenarios[s.scene].title}${icons["arrow-right"]}</a>
      <button class="text-link" data-service="${(i+1)%services.length}">${services[(i+1)%services.length].name}${icons.right}</button>
    </div>`);
}
function showGuide(i) {
  const doc=guides[i];
  openPanel("docs-panel",`
    <div class="docs-sidebar"><b>${icons.book}开发文档</b>
    ${guides.map((item,k)=>`<button data-doc="${k}" aria-pressed="${i===k}">${item.title}</button>`).join("")}
    <select aria-label="切换开发文档">${guides.map((item,k)=>`<option value="${k}" ${i===k?"selected":""}>${item.title}</option>`).join("")}</select>
    </div>
    <article><h2 id="panel-title">${doc.title}</h2><p>${doc.intro}</p>
      <ol>${doc.parts.map(([heading,text])=>`<li><h3>${heading}</h3><p>${text}</p></li>`).join("")}</ol>
      ${doc.studio ? `<a class="text-link" href="#studio">体验跨环境交付${icons["arrow-right"]}</a>` :
        doc.harness ? `<a class="text-link" href="#harness">体验 Harness 工程检查${icons["arrow-right"]}</a>` :
        `<a class="text-link" data-scene="${doc.scene}" href="#scenarios">体验${scenarios[doc.scene].title}${icons["arrow-right"]}</a>`}
      <a class="repo-doc" href="https://github.com/hahasakura/hh_framework#readme">查看仓库文档与离线示例 ${icons["arrow-up"]}</a>
    </article>`);
  $(".docs-sidebar select").addEventListener("change",event=>{
    showGuide(+event.target.value);
    $(".docs-sidebar select").focus({preventScroll:true});
  });
}

const searchItems = [
  ...guides.map((doc,i)=>["doc",i,doc.title,"开发文档",doc.intro+doc.parts.flat().join(" ")]),
  ...services.map((s,i)=>["service",i,s.name,"服务中心",s.intro+s.items.join(" ")+s.example]),
  ...scenarios.map((s,i)=>["scene",i,s.title,"场景演示",s.text+s.heading])
];
function search() {
  const query = $("#search-box").value.toLowerCase().trim().split(/\s+/);
  const found = searchItems.filter(entry => query.every(term=>entry.slice(2).join(" ").toLowerCase().includes(term)));
  $("#results").innerHTML = found.map(([key,i,name,label])=>`
    <button data-${key}="${i}">${icons[{doc:"book",service:"appstore",scene:"play-circle"}[key]]}
    ${name}<small>${label}</small>${icons.right}</button>`).join("") ||
    '<p>未找到匹配内容，试试「授权」「应用」或「版本」。</p>';
  $("#results").scrollTop=0;
}
function find() {
  hideMenus();
  openPanel("search-panel",`<h2 id="panel-title">搜索服务与文档</h2>
    <label>${icons.search}<input type="search" autocomplete="off" id="search-box" aria-label="搜索服务与文档" placeholder="输入服务、场景或接入问题"></label>
    <div id="results"></div>`);
  $("#search-box").addEventListener("input",search);
  $("#search-box").focus();
  search();
}
panel.addEventListener("click",e => {
  if(e.target===panel || e.target.closest(".close")) panel.close();
});
document.addEventListener("keydown",e=>{
  if(e.isComposing) return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
    e.preventDefault(); find();
  }
  if(e.key==="Escape" && !panel.open) {
    if(!dropdown.hidden) { drop(false); dropToggle.focus(); }
    else if(nav.classList.contains("open")) {menu(false); menuToggle.focus();}
  }
  if(panel.open && $("#search-box")) {
    const list=[$("#search-box"),...$$("#results button")];
    const index=list.indexOf(document.activeElement);
    if(index===-1) return;
    if(index===0 && e.key==="Enter") {
      e.preventDefault();
      list[1]?.click();
      return;
    }
    if(e.key==="ArrowDown"||e.key==="ArrowUp") {
      e.preventDefault();
      list[(index+(e.key==="ArrowDown"?1:-1)+list.length)%list.length].focus();
    }
  }
});
document.addEventListener("click",e=>{
  const button=e.target.closest("a,button");
  if(button===menuToggle) { menu(!nav.classList.contains("open")); drop(false); return; }
  if(button===dropToggle) { drop(dropdown.hidden); return; }
  if(button?.closest("#dropdown")) dropToggle.focus();
  if(button?.closest("nav") && nav.classList.contains("open")) menuToggle.focus();
  hideMenus();
  if(!button) return;
  if(panel.open && ["#harness","#studio"].includes(button.getAttribute("href"))) panel.close();
  const d=button.dataset;
  if("find" in d) find();
  if("doc" in d) showGuide(+d.doc);
  if("service" in d) showService(+d.service);
  if("scene" in d) {
    const jump = !button.closest("#scene-tabs");
    if(panel.open) panel.close();
    showScene(+d.scene);
    if(jump) {
      e.preventDefault();
      if(location.hash!=="#scenarios") location.hash="scenarios";
      else $("#scenarios").scrollIntoView();
      $("#scene-tabs [aria-pressed=true]").focus({preventScroll:true});
    }
  }
  if("act" in d) interact(d.act);
  if("view" in d) showDiagram(+d.view);
});
showScene(0);
showDiagram(0);
updateLocation();

// Independent examples for two deployment targets. No network calls or persistent state.
(() => {
  const targets = {
    test: {space: "hh-test", database: "test-directory", tls: "test-entry", config: "C7", plan: "P7"},
    dev: {space: "hh-dev", database: "dev-directory", tls: "dev-entry", config: "C9", plan: "P9"}
  };
  const steps = [
    ["database", "环境配置", "环境配置中心"],
    ["file-done", "部署计划", "部署计划"],
    ["audit", "发布核验", "发布核验"],
    ["apartment", "应用拓扑", "应用拓扑"]
  ];
  const initial = () => ({test:0, dev:1});
  // 0 missing reference, 1 pending check, 2 checked, 3 handed off,
  // 4 approved, 5 mixed runtime, 6 verified. Each target has its own evidence.
  let progress = initial();
  let tab = 0;
  const picker = $("#studio-target");
  const tabs = $("#studio-tabs");
  const detail = $("#studio-detail");
  const host = $(".studio-window");
  tabs.innerHTML = steps.map(([glyph,label],i) =>
    `<button data-studio-tab="${i}">${icons[glyph]}${label}</button>`).join("");
  function render() {
    const {space,database,tls,config,plan}=targets[picker.value];
    const stage=progress[picker.value];
    const mixed=stage===5, done=stage===6;
    const items=[
      ["当前运行", done?"R7 · 运行中":mixed?"R6 / R7 混用":"R6 · 运行中",mixed?"attention":"good"],
      [done?"生效配置":"候选配置",done?config+" · 已生效":(["缺少证书","待复检","检查通过"][stage]||config+" · 已交接"),stage<2?"attention":"good"],
      ["执行授权",stage<3?"未申请":stage===3?"待批准":"已批准",stage>=4?"good":""],
      ["交付结果",done?"已交付":mixed?"待核验":"未交付",done?"good":mixed?"attention":""]
    ];
    $("#studio-caption").textContent=steps[tab][2];
    tabs.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===tab)));
    $("#studio-summary").innerHTML=items.map(([label,value,tone])=>
      `<div><span>${label}</span><strong class="${tone}">${value}</strong></div>`).join("");
    const row=(glyph,label,value,status,tone="good") =>
      `<div class="studio-row"><span>${icons[glyph]}${label}</span><span>${value}</span><b class="${tone}">${status}</b></div>`;
    const heading=(title,extra)=>`<div class="studio-heading"><strong>${title}</strong><span>${extra}</span></div>`;
    const advance=[
      ["新入口缺少证书。可使用目标环境的 "+tls+"。","使用 "+tls],
      ["证书已绑定至草稿，请重新检查依赖。","复检依赖"],
      ["必需项检查通过。确认后锁定配置版本。","确认交接 "+config],
      ["已生成目标专属计划，等待独立复核人批准。","模拟收到批准"],
      ["目标与计划一致，已取得本次执行授权。","模拟执行升级"],
      ["仍有 70% 流量使用 R6，等待完整观察窗口。","查看下一次核验"],
      ["目标版本与回执一致，业务观察通过。","查看应用拓扑"]
    ];
    let [message,action]=advance[stage];
    let next="next";
    if(tab===0){
      const ref=stage===0 ? `<label class="cert-field"><span class="sr-only">选择证书引用</span><select id="studio-tls"><option value="">选择目标证书</option><option value="target">${tls}</option></select></label>` : tls+" · 覆盖 2 个入口";
      detail.innerHTML=heading("目标环境检查","团队通讯录 · R7")+
        row("code-sandbox","构建制品","通讯录发行包 · R7","复用原制品")+
        row("database","PostgreSQL",database,"保留目标绑定")+
        row("safety-certificate","HH IAM","企业用户池 · 同源回调","已核对")+
        row("key","TLS 证书",ref,stage===0?"未绑定":stage===1?"待复检":"已通过",stage<2?"attention":"good");
      if(stage===0) next="certificate";
      if(stage>=3){next="plan";action="查看部署计划";message=`${config} 已锁定，生效状态以目标读回为准。`;}
    }else if(tab===1){
      detail.innerHTML=heading(stage<3?"变更预览":"升级计划 · "+plan,space)+
        row("cloud-upload","发行物","R6 → R7",stage>=5?"已执行":"升级","info")+
        row("file-text","配置版本",stage<3?"未交接":config,stage<3?"待确认":"已绑定",stage<3?"attention":"good")+
        row("database","数据库",database,"无迁移")+
        row("safety-certificate","身份与权限","保留目标管理员与租户","无变更");
      if(stage<3){next="config";action="准备配置";message="完成配置交接后才能申请批准。";}
      if(stage>=5){next="verify";action="查看发布核验";message="原操作已受理，重开页面先查原回执。";}
    }else if(tab===2){
      const pct=done?100:mixed?30:0;
      detail.innerHTML=heading("实测流量分布",stage<5?"升级前快照":"网关回执 · 示例")+
        `<div class="flow-label"><b>R6 · ${100-pct}%</b><b>R7 · ${pct}%</b></div>
         <div class="flow-meter"><span style="width:${pct}%"></span></div>`+
        row("cloud-server","就绪副本",mixed?"R6 × 3　R7 × 3":done?"R7 × 3":"R6 × 3",mixed?"6 / 6":"3 / 3")+
        row("audit","业务观察",done?"完整窗口 · 达标":mixed?"样本不足":"等待升级",done?"通过":mixed?"暂停扩批":"未开始",done?"good":mixed?"attention":"");
      if(stage<5){next=stage<3?"config":"plan";action=stage<3?"准备配置":"核对计划";message="当前为升级前数据，R7 尚未执行。";}
    }else{
      const node=(glyph,name,item)=>`<div>${icons[glyph]}<b>${name}</b><small>${item}</small></div>`;
      detail.innerHTML=heading("服务访问路径",space)+
        `<div class="studio-path">${node("global","通讯录入口","HTTPS")}${icons["arrow-right"]}${node("api","同源 BFF","/api")}${icons["arrow-right"]}${node("cloud-server","hh-server",mixed?"6 个副本":"3 个副本")}</div>`+
        row("apartment","关联模块","iam · basic · file","同一后端","info");
      message=done?`交付回执 · ${plan} / ${config} / R7。项目配置与入口已核验。`:"从应用入口追踪到后端，模块随 hh-server 统一装配。";
      next=done?"reset":stage<3?"config":stage<5?"plan":"verify";
      action=done?"重新演示":stage<3?"查看配置":stage<5?"查看计划":"查看核验";
    }
    $("#studio-feedback").textContent=message;
    $("#studio-actions").innerHTML=`<button class="button small primary" data-studio-action="${next}">${action}${icons["arrow-right"]}</button>`;
  }
  function selectCertificate(){
    if(progress[picker.value]!==0) return;
    progress[picker.value]=1;
    render();
    $("#studio-actions button").focus({preventScroll:true});
  }
  picker.addEventListener("change",()=>{tab=0;render();});
  host.addEventListener("change",e=>{if(e.target.id==="studio-tls" && e.target.value==="target") selectCertificate();});
  host.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b) return;
    if(b.hasAttribute("data-studio-tab")){tab=Number(b.dataset.studioTab);render();return;}
    const op=b.dataset.studioAction;
    if(!op) return;
    if(op==="certificate") return selectCertificate();
    if(op==="reset"){progress=initial();picker.value="test";tab=0;active=0;running=true;generation=1;apps.length=3;query.value="";toggleHub(false);}
    else if(op==="next"){
      const stage=progress[picker.value];
      if(stage<6) progress[picker.value]++;
      tab=stage===6?3:stage>=4?2:stage>=2?1:0;
    }else tab={config:0,plan:1,verify:2}[op];
    render();
    if(!b.isConnected) $("#studio-actions button").focus({preventScroll:true});
  });
  // The inventory shares the directory's deployment state, never its controls.
  const hub = $("#applications");
  const frame = $(".studio-frame");
  const query = $("#app-query");
  const apps = [
    {id:"directory-web",name:"团队通讯录",type:"静态入口",glyph:"team"},
    {id:"reports-api",name:"报表服务",type:"独立接入应用",glyph:"api"},
    {id:"hh-server",name:"框架运行单元",type:"共享宿主",glyph:"cloud-server"}
  ];
  let active=0, selectedAction="", running=true, generation=1;
  const appButton=(k,v)=>`<button class="button small secondary" data-action="${k}">${v}</button>`;
  function inventory(){
    const list=apps.map((a,i)=>({...a,i})).filter(a=>(a.name+" "+a.id).toLowerCase().includes(query.value.trim().toLowerCase()));
    if(!list.some(a=>a.i===active)) active=list[0]?.i ?? -1;
    $("#app-count").textContent=list.length+" 项";
    $("#app-options").innerHTML=list.map(a=>`<button data-app="${a.i}" aria-pressed="${active===a.i}">${icons[a.glyph]}<span>${a.name}<small>${a.id}</small></span></button>`).join("");
    const app=apps[active], area=$("#app-info");
    const created=app?.phase>=1;
    const built=app?.phase>=2;
    const archived=app?.phase===3;
    for(const selector of ["create","import"]){
      $("[data-app-"+selector+"]").disabled=app?.source===selector;
    }
    if(!app){area.textContent="未找到匹配的应用，请尝试其他名称或 ID。";return;}
    const current=progress.test;
    const demo=active>=3, report=active===1, directory=active===0;
    const condition=demo?(archived?"已归档 · 仅供查阅":built?"构建通过 · 未部署":created?"已登记 · 待构建":"草稿 · 待登记"):report?(running?"运行中":"已停止"):directory?(current===6?"R7 · 运行中":current===5?"R6 / R7 混用":"R6 · 运行中"):"运行中";
    const rows=directory?[
      ["部署条件",current===0?"R7 新入口缺少 TLS 引用":current===1?"证书待复检":current===6?"已核验":"配置检查通过"],
      ["关联入口","directory.test.example · HTTPS"],
      ["构建制品","directory-web · R7 · 已验证"],
      ["部署方式","静态资源随发行物交付，无独立进程"]
    ]:report?[
      ["运行实例",running?"reports-"+generation+"a、reports-"+generation+"b · 2/2 就绪":"已排空 · 0/2 运行"],
      ["构建记录","R4 · 测试通过 · 镜像已核验"],
      ["镜像摘要","sha256:6d70…1f80 · 保持不变"],
      ["依赖检查","目标数据库已绑定 · 入口检查通过"]
    ]:demo?[
      [app.source==="create"?"工程模板":"导入来源","API 应用 · "+app.id],
      ["清单核对","标识唯一 · 路径与版本锁一致"],
      ["应用登记",created?"登记已读回 · 默认未授权":"仅本地预览，不创建真实文件"],
      [built?"镜像摘要":"后续操作",built?"R1 · sha256:abc1…88bd · 仓库读回一致":created?"固定源码修订，执行测试与打包":"确认清单后模拟登记"]
    ]:[
      ["装配模块","iam、basic、file、message、workflow、open、ops、release"],
      ["工作负载","hh-server · 1 个后端部署单元"],
      ["关联能力","身份认证、组织权限、审批与消息等"],
      ["运行限制","不能单独停止内置模块。共享宿主操作需要独立批准。"]
    ];
    let actions=directory?appButton("delivery","进入通讯录交付"):report?(running?appButton("restart","滚动重启")+appButton("stop","停止"):appButton("start","启动")):demo&&!archived?(!created?appButton("create",app.source==="create"?"模拟创建并登记":"模拟导入并登记"):built?appButton("archive","预览归档"):appButton("build","模拟构建与打包")):"";
    const verbs={archive:"核对无活动目标、授权已清退，归档后保留历史",stop:"排空流量并停止两个实例",start:"按原配置启动两个实例",restart:"逐个替换实例并核验健康"};
    const confirm=verbs[selectedAction];
    if(confirm) actions=appButton("cancel","取消")+appButton("confirm","模拟批准并执行");
    area.innerHTML=`<div class="studio-heading"><strong>${app.name}</strong><span>集成测试 · hh-test</span></div>
      <div class="app-kind">${app.type} · ${condition}</div>
      ${rows.map(([key,value])=>`<div class="app-line"><b>${key}</b><span>${value}</span></div>`).join("")}
      <div class="app-ops">${actions}</div>
      <p>${confirm?(demo?confirm:"影响预览 · 仅限 reports-api，将"+confirm+"，保留数据和配置。"):selectedAction==="done"?"模拟回执已读回，已核实目标状态。":"示例工作区 · 不执行实际操作"}</p>`;

  }
  function toggleHub(open){
    if(!open && location.hash==="#applications") history.replaceState(null,"","#studio");
    hub.hidden=!open;
    frame.hidden=open;
    $("#app-open").setAttribute("aria-pressed",String(open));
    $("#app-open").textContent=open?"返回交付":"应用中心";
    selectedAction="";
    if(open) inventory(); else render();
  }
  $("#app-open").addEventListener("click",()=>toggleHub(hub.hidden));
  query.addEventListener("input",()=>{selectedAction="";inventory();});
  hub.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    const op=b.dataset.action;
    if(b.hasAttribute("data-app-create") || b.hasAttribute("data-app-import")){
      const source=b.hasAttribute("data-app-create")?"create":"import";
      active=apps.findIndex(a=>a.source===source);
      if(active<0){
        active=apps.length;
        const [id,name]=source==="create"?["reports-lite","轻量报表"]:["catalog-api","资料目录"];
        apps.push({id,name,source,phase:0,type:"API 应用",glyph:"code"});
      }
      query.value="";selectedAction="";
    }else if(b.hasAttribute("data-app")){active=Number(b.dataset.app);selectedAction="";}
    else if(op==="delivery"){picker.value="test";tab=0;toggleHub(false);return;}
    else if(op==="create" || op==="build"){apps[active].phase=op==="create"?1:2;selectedAction="done";}
    else if(op==="confirm" && selectedAction==="archive"){apps[active].phase=3;selectedAction="done";}
    else if(op==="confirm"){
      running=selectedAction!=="stop";
      if(running)generation++;
      selectedAction="done";
    } else selectedAction=op==="cancel"?"":op;
    inventory();
    (hub.querySelector('[data-action="confirm"]')||hub.querySelector('[data-app][aria-pressed=true]'))?.focus({preventScroll:true});
  });
  document.querySelectorAll('a[href="#studio"]').forEach(a=>a.addEventListener("click",()=>toggleHub(false)));
  function syncHash(){if(location.hash==="#applications"){toggleHub(true);$("#studio").scrollIntoView();}else if(location.hash==="#studio") toggleHub(false);}
  window.addEventListener("hashchange",syncHash);
  if(location.hash==="#applications") syncHash();
  render();
})();
