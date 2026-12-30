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
window.matchMedia("(max-width: 960px)").addEventListener("change",hideMenus);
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
    ${statusLine(mixed?"副本 03 仍为旧版，升级尚未完成。":"三个实例与目标一致，升级完成。",mixed?"warn":"")}`;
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
      ${doc.harness ? `<a class="text-link" href="#harness">体验 Harness 工程检查${icons["arrow-right"]}</a>` :
        `<a class="text-link" data-scene="${doc.scene}" href="#scenarios">体验${scenarios[doc.scene].title}${icons["arrow-right"]}</a>`}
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
  if(panel.open && button.getAttribute("href")==="#harness") panel.close();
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
