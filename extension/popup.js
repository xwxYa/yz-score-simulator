const KEY = "yz_ext_demo_cfg_v2";

const NOTICE_PRESETS = {
  official_wait:
    "有关复试资格基本线及复试录取工作等将按照上级部门的统一部署进行安排，请考生密切关注我校研招网站公告，耐心等待后续通知。",
  no_paper:
    "本校不发放初试书面成绩单。考生如需初试成绩证明，可自行保存电子成绩。",
  three_points:
    "1.我校不提供专业排名查询，不提供纸质版成绩单。\n2.成绩复核范围仅限漏改、漏统、错统，评卷宽严不在复核范围内，请在规定时间内按我校研究生院官网公告申请。\n3.复试分数线及后续复试安排请关注我校研招网公告。",
  none_word: "无",
  empty_hide: ""
};

const DEFAULT_CFG = {
  enabled: true,
  showSerial: true,
  name: "林晓明",
  school: "",
  regNo: "110199999",
  examNo: "100012027000001",
  remark: "无",
  notice: NOTICE_PRESETS.official_wait,
  courses: [
    { code: "101", name: "思想政治理论", score: "68" },
    { code: "201", name: "英语（一）", score: "64" },
    { code: "301", name: "数学（一）", score: "108" },
    { code: "408", name: "计算机学科专业基础", score: "112" }
  ]
};

const $ = (id) => document.getElementById(id);

function matchPreset(text) {
  const clean = String(text ?? "").trim();
  for (const [k, v] of Object.entries(NOTICE_PRESETS)) {
    if (clean === v.trim()) return k;
  }
  return "custom";
}

function fill(cfg) {
  $("enabled").checked = Boolean(cfg.enabled);
  $("showSerial").checked = cfg.showSerial !== false;
  $("name").value = cfg.name || "";
  $("school").value = cfg.school || "";
  $("regNo").value = cfg.regNo || "";
  $("examNo").value = cfg.examNo || "";
  $("remark").value = cfg.remark || "无";
  $("notice").value = cfg.notice ?? "";
  $("noticePreset").value = matchPreset(cfg.notice);
  for (let i = 0; i < 4; i++) {
    const c = (cfg.courses && cfg.courses[i]) || { code: "", name: "", score: "" };
    $(`c${i + 1}c`).value = c.code || "";
    $(`c${i + 1}n`).value = c.name || "";
    $(`c${i + 1}s`).value = c.score || "";
  }
}

$("noticePreset").addEventListener("change", () => {
  const k = $("noticePreset").value;
  if (k !== "custom" && Object.prototype.hasOwnProperty.call(NOTICE_PRESETS, k)) {
    $("notice").value = NOTICE_PRESETS[k];
  }
});

$("notice").addEventListener("input", () => {
  $("noticePreset").value = matchPreset($("notice").value);
});

chrome.storage.local.get([KEY], (res) => {
  fill(Object.assign({}, DEFAULT_CFG, res[KEY] || {}));
});

$("btnSave").addEventListener("click", () => {
  const cfg = {
    enabled: $("enabled").checked,
    showSerial: $("showSerial").checked,
    name: $("name").value.trim() || "林晓明",
    school: $("school").value.trim(),
    regNo: $("regNo").value.trim(),
    examNo: $("examNo").value.trim() || "100012027000001",
    remark: $("remark").value.trim() || "无",
    notice: $("notice").value.trim(),
    courses: [1, 2, 3, 4].map((i) => ({
      code: $(`c${i}c`).value.trim(),
      name: $(`c${i}n`).value.trim(),
      score: $(`c${i}s`).value.trim()
    }))
  };
  chrome.storage.local.set({ [KEY]: cfg }, () => {
    $("status").textContent = "已保存，刷新研招网页面即可生效";
    setTimeout(() => ($("status").textContent = ""), 2200);
  });
});

$("btnReset").addEventListener("click", () => {
  chrome.storage.local.set({ [KEY]: DEFAULT_CFG }, () => {
    fill(DEFAULT_CFG);
    $("status").textContent = "已恢复默认示例数据";
    setTimeout(() => ($("status").textContent = ""), 2200);
  });
});
