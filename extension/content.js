(function () {
  const KEY = "yz_ext_demo_cfg_v2";

  const DEFAULT_CFG = {
    enabled: true,
    showSerial: true,
    name: "林晓明",
    school: "",
    regNo: "110199999",
    examNo: "100012027000001",
    remark: "无",
    notice:
      "有关复试资格基本线及复试录取工作等将按照上级部门的统一部署进行安排，请考生密切关注我校研招网站公告，耐心等待后续通知。",
    courses: [
      { code: "101", name: "思想政治理论", score: "68" },
      { code: "201", name: "英语（一）", score: "64" },
      { code: "301", name: "数学（一）", score: "108" },
      { code: "408", name: "计算机学科专业基础", score: "112" }
    ]
  };

  let cfg = Object.assign({}, DEFAULT_CFG);
  let hiddenHost = null;
  let hiddenHostPrevDisplay = "";
  let overlayEl = null;

  function mountOverlay(html) {
    const host = hiddenHost || findAppHost();
    if (!overlayEl) {
      hiddenHost = host;
      hiddenHostPrevDisplay = host.style.display || "";
      host.style.display = "none";
      overlayEl = document.createElement("div");
      overlayEl.id = "yzExtOverlay";
      overlayEl.className = host.className || "container clearfix";
      host.parentNode.insertBefore(overlayEl, host.nextSibling);
    }
    overlayEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function unmountOverlay() {
    if (overlayEl && overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
    overlayEl = null;
    if (hiddenHost) {
      hiddenHost.style.display = hiddenHostPrevDisplay;
      hiddenHost = null;
    }
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const PROV_CODES = [
    "11","12","13","14","15","21","22","23","31","32","33","34","35","36","37",
    "41","42","43","44","45","46","50","51","52","53","54","61","62","63","64","65"
  ];

  function randDigits(n) {
    let out = "";
    for (let i = 0; i < n; i++) out += Math.floor(Math.random() * 10);
    return out;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function makeSerial() {
    const d = new Date();
    return (
      pad2(d.getMonth() + 1) +
      pad2(d.getDate()) +
      pad2(d.getHours()) +
      pad2(d.getMinutes()) +
      pad2(d.getSeconds()) +
      randDigits(8)
    );
  }

  function makeRegNo() {
    return PROV_CODES[Math.floor(Math.random() * PROV_CODES.length)] + randDigits(7);
  }

  function makeWatermark(text) {
    const clean = (text || "").trim();
    if (!clean) return "";
    const c = document.createElement("canvas");
    c.width = 220;
    c.height = 135;
    const ctx = c.getContext("2d");
    ctx.translate(110, 67);
    ctx.rotate((-24 * Math.PI) / 180);
    ctx.font = '400 15px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = "rgba(155,162,170,0.20)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clean, 0, 0);
    return c.toDataURL("image/png");
  }

  function calcTotal(courses) {
    let sum = 0;
    for (const c of courses || []) {
      const v = Number(c.score);
      if (!Number.isNaN(v) && String(c.score).trim() !== "" && v >= 0) sum += v;
    }
    return String(Math.round(sum * 100) / 100);
  }

  function findAppHost() {
    return document.getElementById("app") || document.querySelector(".container") || document.body;
  }

  function injectHelperStyle() {
    if (document.getElementById("yz-ext-helper-css")) return;
    const st = document.createElement("style");
    st.id = "yz-ext-helper-css";
    st.textContent = `
      .yz-ext-err { font-size: 12px; color: #ed4014; line-height: 1.4; padding-top: 4px; display: none; }
      .yz-ext-has-err .yz-ext-err { display: block; }
      .yz-ext-has-err input { border-color: #ed4014 !important; }
      .yz-ext-input {
        width: 340px; max-width: 100%; height: 36px; padding: 4px 10px;
        border: 1px solid #dcdee2; border-radius: 4px; font-size: 14px; outline: none;
      }
      .yz-ext-input:focus { border-color: #1887e0; box-shadow: 0 0 0 2px rgba(24,135,224,0.14); }
      body.yz-ext-enabled #wbggtable td .ivu-tooltip-rel { color: #1787e0 !important; cursor: pointer !important; }
      body.yz-ext-enabled #wbggtable td .ivu-tooltip-rel:hover { text-decoration: underline; }
      body.yz-ext-enabled #wbggtable td .ivu-tooltip-popper { display: none !important; }
    `;
    document.head.appendChild(st);
  }

  // 直接使用真研招网自带的原生 .yzwb-header / .yzwb-ksxx / .ivu-alert 样式，输入框全部留空，且不破坏原 Vue DOM！
  function renderOfficialEmptyForm(unitLabel) {
    injectHelperStyle();
    const cleanSchool = cfg.school || unitLabel.replace(/^\(\d+\)/, "").trim();

    mountOverlay(`
      <h2 class="yzwb-header">2027年部分考生初试成绩查询</h2>
      <div class="yzwb-ksxx">
        <div class="ivu-alert ivu-alert-warning" style="margin-top:20px;padding:10px 16px;border:1px solid #ffe58f;background:#fffbe6;border-radius:4px;color:#515a6e;">
          <p>姓名、证件号码、准考证号必填。</p>
        </div>
        <form id="yzExtForm" style="margin-top:24px;" novalidate>
          <div id="yzRowXm" style="display:flex;align-items:flex-start;margin-bottom:22px;">
            <label style="width:220px;text-align:right;padding:8px 12px 8px 0;color:#515a6e;"><span style="color:#ed4014;margin-right:4px;">*</span>姓名：</label>
            <div>
              <input id="yzExtXm" class="yz-ext-input" type="text" maxlength="50" placeholder="请输入" autocomplete="off" />
              <div class="yz-ext-err">姓名不能为空</div>
            </div>
          </div>
          <div id="yzRowZj" style="display:flex;align-items:flex-start;margin-bottom:22px;">
            <label style="width:220px;text-align:right;padding:8px 12px 8px 0;color:#515a6e;"><span style="color:#ed4014;margin-right:4px;">*</span>证件号码：</label>
            <div>
              <input id="yzExtZj" class="yz-ext-input" type="text" maxlength="30" placeholder="请输入" autocomplete="off" />
              <div class="yz-ext-err">证件号码不能为空</div>
            </div>
          </div>
          <div id="yzRowKs" style="display:flex;align-items:flex-start;margin-bottom:22px;">
            <label style="width:220px;text-align:right;padding:8px 12px 8px 0;color:#515a6e;"><span style="color:#ed4014;margin-right:4px;">*</span>准考证号：</label>
            <div>
              <input id="yzExtKs" class="yz-ext-input" type="text" maxlength="15" placeholder="请输入" autocomplete="off" />
              <a style="margin-left:10px;color:#1887e0;" href="/apply/cjcxa/" target="_blank">忘记准考证号</a>
              <div class="yz-ext-err">准考证号不能为空</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;margin-bottom:22px;">
            <label style="width:220px;text-align:right;padding-right:12px;color:#515a6e;"><span style="color:#ed4014;margin-right:4px;">*</span>报考单位：</label>
            <div style="color:#2b2e33;">${escapeHtml(unitLabel)}</div>
          </div>
          <div style="display:flex;align-items:center;">
            <label style="width:220px;"></label>
            <button type="submit" class="ivu-btn ivu-btn-primary" style="height:36px;padding:0 26px;background:#1887e0;border:none;border-radius:4px;color:#fff;cursor:pointer;">查询</button>
          </div>
        </form>
      </div>
    `);

    ["yzExtXm", "yzExtZj", "yzExtKs"].forEach((id, i) => {
      const rIds = ["yzRowXm", "yzRowZj", "yzRowKs"];
      document.getElementById(id).addEventListener("input", () => {
        document.getElementById(rIds[i]).classList.remove("yz-ext-has-err");
      });
    });

    document.getElementById("yzExtForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const xm = document.getElementById("yzExtXm").value.trim();
      const zj = document.getElementById("yzExtZj").value.trim();
      const ks = document.getElementById("yzExtKs").value.trim();
      let bad = false;
      if (!xm) { document.getElementById("yzRowXm").classList.add("yz-ext-has-err"); bad = true; }
      if (!zj) { document.getElementById("yzRowZj").classList.add("yz-ext-has-err"); bad = true; }
      if (!ks) { document.getElementById("yzRowKs").classList.add("yz-ext-has-err"); bad = true; }
      if (bad) return;

      const loading = document.getElementById("appLoading");
      if (loading) loading.style.display = "block";
      setTimeout(() => {
        if (loading) loading.style.display = "none";
        renderOfficialResult(cleanSchool, xm, ks);
      }, 380);
    });
  }

  // 直接复用真研招网自带的原生 .cjcx-box / .cjxx-info / .cjcx-bz CSS 渲染，零山寨偏差，且完整保留原 Vue 实例！
  function renderOfficialResult(schoolName, inputName, inputExamNo) {
    const wm = makeWatermark(schoolName);
    const total = calcTotal(cfg.courses);
    const serial = makeSerial();
    const regNo = (cfg.regNo || "").trim() || makeRegNo();
    const showName = inputName || cfg.name;
    const showExamNo = inputExamNo || cfg.examNo;
    const noticeText = String(cfg.notice || "").trim();
    const hasNotice = noticeText.length > 0;
    const labels = ["第一门", "第二门", "第三门", "第四门"];
    const serialRow =
      cfg.showSerial !== false
        ? `<tr><td class="cjxx-info-title">查询流水号：</td><td class="cjxx-info-content">${escapeHtml(serial)}</td></tr>`
        : "";
    const courseRows = (cfg.courses || [])
      .map((c, i) => {
        if (!c.code && !c.name && !c.score) return "";
        const pre = c.code ? `(${c.code})` : "";
        return `<tr><td class="cjxx-info-title">${labels[i] || "科目"}：</td><td class="cjxx-info-content">${escapeHtml(pre + c.name)}：${escapeHtml(c.score)}</td></tr>`;
      })
      .join("");
    const noticeCard = hasNotice
      ? `<div class="cjcx-bz"><h3 class="cjcx-bz-title">招生单位说明</h3><div class="cjcx-bz-content" style="white-space:pre-line;">${escapeHtml(noticeText)}</div></div>`
      : "";
    const backStyle = hasNotice ? "margin-top:24px;padding-left:340px;" : "margin-top:24px;text-align:center;";

    mountOverlay(`
      <div class="cjcx-box" style="background-image:url('${wm}');background-repeat:repeat;">
        <table class="cjxx-info">
          ${serialRow}
          <tr><td class="cjxx-info-title">姓名：</td><td class="cjxx-info-content">${escapeHtml(showName)}</td></tr>
          <tr><td class="cjxx-info-title">报名号：</td><td class="cjxx-info-content">${escapeHtml(regNo)}</td></tr>
          <tr><td class="cjxx-info-title">准考证号：</td><td class="cjxx-info-content">${escapeHtml(showExamNo)}</td></tr>
          <tr class="cjxx-info-cut"><td colspan="2"></td></tr>
          <tr><td class="cjxx-info-title">总分：</td><td class="cjxx-info-content">${escapeHtml(total)}</td></tr>
          ${courseRows}
          <tr class="cjxx-info-cut"><td colspan="2"></td></tr>
          <tr><td class="cjxx-info-title">备注：</td><td class="cjxx-info-content">${escapeHtml(cfg.remark || "无")}</td></tr>
        </table>
        ${noticeCard}
        <div style="${backStyle}">
          <button type="button" id="yzExtBack" class="ivu-btn ivu-btn-primary" style="height:36px;padding:0 24px;background:#1887e0;border:none;border-radius:4px;color:#fff;cursor:pointer;">返回</button>
        </div>
      </div>
      <div class="cjcx-tip">
        <p class="ch-paragraph14">注：若查询的成绩为负值，表示有缺考、违纪等情况。若仍对查询结果有疑问，请咨询相应的招生单位。</p>
      </div>
    `);

    document.getElementById("yzExtBack").addEventListener("click", () => {
      unmountOverlay();
    });
  }

  // 非破坏性样式激活：绝不篡改 Vue 管理的 td 子树，切换省市 100% 丝滑无冲突
  function syncEnabledClass() {
    injectHelperStyle();
    document.body.classList.toggle("yz-ext-enabled", Boolean(cfg.enabled));
  }

  function extractUnitFromNode(el) {
    if (!el) return "";
    const text = (el.textContent || "").trim();
    const m = text.match(/\(\d{5}\)[^\s\n]+/);
    return m ? m[0] : "";
  }

  function triggerNativeFormIntercept(e) {
    const xmEl = document.querySelector('input[name="yzwb_xm"], input[name="xm"]');
    const zjEl = document.querySelector('input[name="yzwb_zjhm"], input[name="zjhm"]');
    const ksEl = document.querySelector('input[name="yzwb_ksbh"], input[name="ksbh"]');
    if (!xmEl || !zjEl || !ksEl) return false;
    const xm = xmEl.value.trim();
    const zj = zjEl.value.trim();
    const ks = ksEl.value.trim();
    // 仍有必填空项时放行，让官网原版红色校验正常提示
    if (!xm || !zj || !ks) return false;

    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();

    const unitEl = document.querySelector(".yzwb-ksxx p");
    const school = cfg.school || (unitEl ? unitEl.textContent.replace(/^\(\d+\)/, "").trim() : "示例大学");
    const loading = document.getElementById("appLoading");
    if (loading) loading.style.display = "block";
    setTimeout(() => {
      if (loading) loading.style.display = "none";
      renderOfficialResult(school, xm, ks);
    }, 380);
    return true;
  }

  function bindInterception() {
    syncEnabledClass();

    // 1. 捕获阶段拦截：既拦截省市大厅院校点击（含未开放灰色 Tooltip 院校），也拦截官网真表单 Vue submitFormAll 按钮
    document.addEventListener(
      "click",
      (e) => {
        if (!cfg.enabled) return;

        // A. 正式出分期：真官网 t/xxxxx.dhtml 的 <i-button type="primary" @click="submitFormAll">查询</i-button>
        const nativeBtn = e.target.closest(".yzwb-ksxx .ivu-btn-primary");
        if (nativeBtn && !nativeBtn.closest("#yzExtForm") && !document.getElementById("yzExtBack")) {
          if (triggerNativeFormIntercept(e)) return;
        }

        // B. 未出分期 / 省市列表点击任意已开放或灰色未开放院校
        const tableTd = e.target.closest("#wbggtable td");
        if (tableTd) {
          const unit = extractUnitFromNode(tableTd);
          if (unit) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            renderOfficialEmptyForm(unit);
            return;
          }
        }

        // C. 其他入口直链（如 /apply/cjcx/sch/10001.dhtml 或 /apply/cjcx/t/10001.dhtml）
        const a = e.target.closest("a");
        if (a) {
          const href = a.getAttribute("href") || "";
          if (/\/apply\/cjcx\/(?:sch|t)\/\d+/i.test(href)) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            renderOfficialEmptyForm(extractUnitFromNode(a) || (a.textContent || "").trim() || "(10001)示例大学");
          }
        }
      },
      true
    );

    // 2. 兜底拦截原生 form submit
    document.addEventListener(
      "submit",
      (e) => {
        if (!cfg.enabled) return;
        const form = e.target;
        if (form && form.getAttribute && (form.getAttribute("action") || "").includes("cjcx.do")) {
          triggerNativeFormIntercept(e);
        }
      },
      true
    );
  }

  chrome.storage.local.get([KEY], (res) => {
    cfg = Object.assign({}, DEFAULT_CFG, res[KEY] || {});
    bindInterception();
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes[KEY] && changes[KEY].newValue) {
      cfg = Object.assign({}, DEFAULT_CFG, changes[KEY].newValue);
      syncEnabledClass();
    }
  });
})();
