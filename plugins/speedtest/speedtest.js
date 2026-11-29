// SpeedTest 节点网速测试（数据源：Cloudflare Speed Test，speed.cloudflare.com）
// 长按节点运行：强制走该节点测速；从插件页运行：测当前默认出口。
const node = $environment && $environment.params ? $environment.params.node : null;
const BASE = "https://speed.cloudflare.com";
const DEADLINE_MS = 100000;
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const COLOR = { green: "#1aa66b", red: "#e5484d", orange: "#e08a00", blue: "#1677ff", gray: "#8e8e93" };
const FONT = "-apple-system, 'SF Pro Text', 'PingFang SC', Helvetica, Arial, sans-serif";

// 常用国家/地区中文名（其余用 Intl.DisplayNames 兜底）
const CN = {
  CN: "中国", HK: "香港", TW: "台湾", MO: "澳门", SG: "新加坡", JP: "日本", KR: "韩国",
  US: "美国", CA: "加拿大", MX: "墨西哥", BR: "巴西", GB: "英国", IE: "爱尔兰",
  FR: "法国", DE: "德国", NL: "荷兰", ES: "西班牙", PT: "葡萄牙", IT: "意大利",
  CH: "瑞士", AT: "奥地利", BE: "比利时", SE: "瑞典", NO: "挪威", DK: "丹麦",
  FI: "芬兰", PL: "波兰", CZ: "捷克", HU: "匈牙利", RO: "罗马尼亚", BG: "保加利亚",
  GR: "希腊", TR: "土耳其", RU: "俄罗斯", UA: "乌克兰", IL: "以色列", AE: "阿联酋",
  SA: "沙特阿拉伯", QA: "卡塔尔", KW: "科威特", EG: "埃及", ZA: "南非", NG: "尼日利亚",
  KE: "肯尼亚", IN: "印度", PK: "巴基斯坦", BD: "孟加拉国", TH: "泰国", VN: "越南",
  MY: "马来西亚", ID: "印度尼西亚", PH: "菲律宾", KH: "柬埔寨", MM: "缅甸", LA: "老挝",
  AU: "澳大利亚", NZ: "新西兰", KZ: "哈萨克斯坦", UZ: "乌兹别克斯坦", AR: "阿根廷",
  CL: "智利", CO: "哥伦比亚", PE: "秘鲁", IS: "冰岛", LU: "卢森堡", EE: "爱沙尼亚",
  LV: "拉脱维亚", LT: "立陶宛", SK: "斯洛伐克", SI: "斯洛文尼亚", HR: "克罗地亚",
  RS: "塞尔维亚",
};

// Cloudflare 常用数据中心（IATA 代码 → 城市）
const COLO = {
  HKG: "香港", SIN: "新加坡", NRT: "东京", KIX: "大阪", ICN: "首尔", TPE: "台北",
  KHH: "高雄", MNL: "马尼拉", BKK: "曼谷", KUL: "吉隆坡", CGK: "雅加达", HAN: "河内",
  SGN: "胡志明市", BOM: "孟买", DEL: "德里", MAA: "钦奈", HYD: "海得拉巴", BLR: "班加罗尔",
  CMB: "科伦坡", DAC: "达卡", KTM: "加德满都", SYD: "悉尼", MEL: "墨尔本", BNE: "布里斯班",
  PER: "珀斯", AKL: "奥克兰", LAX: "洛杉矶", SJC: "圣何塞", SFO: "旧金山", SEA: "西雅图",
  PDX: "波特兰", DEN: "丹佛", PHX: "凤凰城", SLC: "盐湖城", ORD: "芝加哥", DFW: "达拉斯",
  IAH: "休斯顿", ATL: "亚特兰大", MIA: "迈阿密", IAD: "华盛顿", EWR: "纽瓦克", JFK: "纽约",
  BOS: "波士顿", MSP: "明尼阿波利斯", DTW: "底特律", YYZ: "多伦多", YVR: "温哥华",
  YYC: "卡尔加里", MEX: "墨西哥城", GRU: "圣保罗", GIG: "里约热内卢", SCL: "圣地亚哥",
  BOG: "波哥大", LIM: "利马", EZE: "布宜诺斯艾利斯", LHR: "伦敦", MAN: "曼彻斯特",
  DUB: "都柏林", CDG: "巴黎", FRA: "法兰克福", MUC: "慕尼黑", BER: "柏林", AMS: "阿姆斯特丹",
  BRU: "布鲁塞尔", ZRH: "苏黎世", VIE: "维也纳", MAD: "马德里", BCN: "巴塞罗那", LIS: "里斯本",
  MXP: "米兰", FCO: "罗马", ARN: "斯德哥尔摩", OSL: "奥斯陆", CPH: "哥本哈根", HEL: "赫尔辛基",
  KEF: "雷克雅未克", WAW: "华沙", PRG: "布拉格", BUD: "布达佩斯", OTP: "布加勒斯特",
  SOF: "索非亚", ATH: "雅典", IST: "伊斯坦布尔", DXB: "迪拜", DOH: "多哈", RUH: "利雅得",
  TLV: "特拉维夫", CAI: "开罗", JNB: "约翰内斯堡", CPT: "开普敦", LOS: "拉各斯", NBO: "内罗毕",
  ALG: "阿尔及尔", TUN: "突尼斯", CAN: "广州", SZX: "深圳", SHA: "上海", PVG: "上海",
  PEK: "北京", PKX: "北京", TSN: "天津", CKG: "重庆", CTU: "成都", XIY: "西安", WUH: "武汉",
  NKG: "南京", HGH: "杭州", XMN: "厦门", KMG: "昆明", CSX: "长沙", FOC: "福州", SHE: "沈阳",
};

let regionNames = null;
try {
  if (typeof Intl !== "undefined" && Intl.DisplayNames) {
    regionNames = new Intl.DisplayNames(["zh-Hans"], { type: "region" });
  }
} catch (e) {
  regionNames = null;
}

const data = { trace: null, traceErr: "", lat: null, down: null, up: null };
let finished = false;

// ---------- 工具函数 ----------
const esc = (s) =>
  String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fc = (color, text) => `<font color="${color}">${esc(text)}</font>`;
const gray = (text) => `<font color="${COLOR.gray}" size="2">${esc(text)}</font>`;
const head = (text) => `<br><b><font color="${COLOR.blue}">▌ ${esc(text)}</font></b><br>`;
const flag = (cc) =>
  cc && /^[A-Za-z]{2}$/.test(cc)
    ? String.fromCodePoint(...cc.toUpperCase().split("").map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
    : "🏳️";

function cname(cc, fallback) {
  const c = String(cc || "").toUpperCase();
  if (CN[c]) return CN[c];
  if (regionNames && /^[A-Z]{2}$/.test(c)) {
    try {
      const n = regionNames.of(c);
      if (n && n !== c) return n;
    } catch (e) {}
  }
  return fallback || c || "未知";
}

const fmtMbps = (v) => (v == null || isNaN(v) ? "—" : v >= 100 ? String(Math.round(v)) : v.toFixed(1));
const fmtMBs = (mbps) => (mbps == null || isNaN(mbps) ? "—" : (mbps / 8).toFixed(1));
const fmtMB = (bytes) => (bytes / 1000000).toFixed(1);
const fmtMs = (v) => (v == null || isNaN(v) ? "—" : String(Math.round(v)));

// 统一请求：指定了节点时强制走该节点；超时单位异常时自动去掉 timeout 重试（与 IPPure 插件同款处理）
function call(method, opts, timeoutMs) {
  return new Promise((resolve) => {
    const o = Object.assign({}, opts);
    if (node) o.node = node;
    o.headers = Object.assign({ "User-Agent": UA }, opts.headers || {});
    o.timeout = timeoutMs || 30000;
    const start = Date.now();
    $httpClient[method](o, (err, resp, body) => {
      const ms = Date.now() - start;
      if (err && ms < 500 && /timeout/i.test(String(err))) {
        delete o.timeout;
        const s2 = Date.now();
        return $httpClient[method](o, (e2, r2, b2) =>
          resolve({ err: e2, resp: r2, body: b2, ms: Date.now() - s2 })
        );
      }
      resolve({ err: err, resp: resp, body: body, ms: ms });
    });
  });
}

const st = (r) => (r && r.resp ? r.resp.status : 0);
const errText = (r) => (r.err ? String(r.err).replace(/\s+/g, " ").slice(0, 80) : `HTTP ${st(r)}`);
const bust = () => Math.random().toString(36).slice(2) + Date.now();

// ---------- 测速步骤 ----------
async function getTrace() {
  const r = await call("get", { url: `${BASE}/cdn-cgi/trace` }, 10000);
  if (!r.resp || st(r) !== 200 || !r.body) {
    data.traceErr = errText(r);
    return;
  }
  const t = {};
  String(r.body).split("\n").forEach((line) => {
    const i = line.indexOf("=");
    if (i > 0) t[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  });
  if (t.ip) data.trace = t;
  else data.traceErr = "trace 未返回 IP";
}

async function getLatency() {
  const samples = [];
  for (let i = 0; i < 10; i++) {
    const r = await call("get", { url: `${BASE}/__down?bytes=0&r=${bust()}` }, 10000);
    if (r.resp && st(r) === 200) samples.push(r.ms);
    if (Date.now() - startTime > DEADLINE_MS) break;
  }
  if (!samples.length) return;
  const sorted = samples.slice().sort((a, b) => a - b);
  const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
  let jitter = 0;
  if (samples.length > 1) {
    let d = 0;
    for (let i = 1; i < samples.length; i++) d += Math.abs(samples[i] - samples[i - 1]);
    jitter = d / (samples.length - 1);
  }
  data.lat = {
    n: samples.length,
    min: sorted[0],
    avg: avg,
    med: sorted[Math.floor(sorted.length / 2)],
    max: sorted[sorted.length - 1],
    jitter: jitter,
  };
}

// 通用带宽测量：sizes 为分段字节数计划，第一段为热身不计入；
// timeBoxMs 内尽量多跑，maxBytes 封顶总流量。返回 {mbps, bytes, ms, stages}
async function measure(kind, sizes, timeBoxMs, maxBytes) {
  const stages = [];
  let bytes = 0;
  let msTotal = 0;
  for (let i = 0; i < sizes.length; i++) {
    if (i > 0 && (msTotal >= timeBoxMs || bytes >= maxBytes)) break;
    if (Date.now() - startTime > DEADLINE_MS) break;
    const size = sizes[i];
    let r;
    if (kind === "down") {
      r = await call("get", { url: `${BASE}/__down?bytes=${size}&r=${bust()}` }, 60000);
    } else {
      r = await call(
        "post",
        {
          url: `${BASE}/__up?r=${bust()}`,
          headers: { "Content-Type": "application/octet-stream" },
          body: "0".repeat(size),
        },
        60000
      );
    }
    if (!r.resp || st(r) !== 200) {
      if (i === 0) continue; // 热身失败再给正式段一次机会
      break;
    }
    if (i === 0) continue; // 热身段不计入
    stages.push({ bytes: size, ms: r.ms });
    bytes += size;
    msTotal += r.ms;
  }
  if (!bytes || !msTotal) return null;
  return { mbps: (bytes * 8) / (msTotal / 1000) / 1000000, bytes: bytes, ms: msTotal, stages: stages };
}

function stageText(m) {
  if (!m) return "";
  const parts = m.stages.map((s) => `${fmtMB(s.bytes)}MB/${(s.ms / 1000).toFixed(2)}s`);
  return `共 ${fmtMB(m.bytes)} MB · ${parts.join(" + ")}`;
}

function speedVerdict(mbps) {
  if (mbps == null || isNaN(mbps)) return { text: "测速失败", color: COLOR.red };
  if (mbps >= 200) return { text: "极速 · 8K / 大文件无压力", color: COLOR.green };
  if (mbps >= 100) return { text: "很快 · 4K 流媒体无压力", color: COLOR.green };
  if (mbps >= 50) return { text: "流畅 · 4K 够用", color: COLOR.green };
  if (mbps >= 25) return { text: "够用 · 1080p / 准 4K", color: COLOR.orange };
  if (mbps >= 10) return { text: "一般 · 1080p 够用", color: COLOR.orange };
  if (mbps >= 5) return { text: "偏慢 · 720p 勉强", color: COLOR.orange };
  return { text: "较慢 · 仅适合网页/消息", color: COLOR.red };
}

function latVerdict(avg) {
  if (avg == null || isNaN(avg)) return { text: "延迟测速失败", color: COLOR.red };
  if (avg < 50) return { text: "延迟极低", color: COLOR.green };
  if (avg < 100) return { text: "延迟良好", color: COLOR.green };
  if (avg < 150) return { text: "延迟一般", color: COLOR.orange };
  if (avg < 250) return { text: "延迟偏高", color: COLOR.orange };
  return { text: "延迟很高", color: COLOR.red };
}

// ---------- 渲染 ----------
function render() {
  const t = data.trace || {};
  const cc = String(t.loc || "").toUpperCase();
  const colo = String(t.colo || "").toUpperCase();
  const ip = String(t.ip || "未知");
  let h = "";

  // 顶部
  h += gray(node ? `节点 · ${node}` : "当前默认出口（未指定节点）") + "<br>";
  const coloText = colo ? ` · Cloudflare ${COLO[colo] || ""} [${colo}]` : "";
  h += `${flag(cc)} ${esc(cname(cc))}${esc(coloText)}<br>`;
  h += `<font size="${ip.length > 20 ? 4 : 6}"><b>${esc(ip)}</b></font><br>`;
  h += gray(`出口 IP · ${t.http || ""}${t.tls ? " · " + t.tls : ""}`) + "<br>";

  // 延迟
  h += head("延迟");
  if (data.lat) {
    const v = latVerdict(data.lat.med);
    h += `<b>Ping</b>　${fc(v.color, `${fmtMs(data.lat.med)} ms · ${v.text}`)}<br>`;
    h += gray(
      `最低 ${fmtMs(data.lat.min)} ms · 平均 ${fmtMs(data.lat.avg)} ms · 最高 ${fmtMs(data.lat.max)} ms · 抖动 ${fmtMs(data.lat.jitter)} ms · ${data.lat.n} 次采样（取中位抗抖动）`
    ) + "<br>";
  } else {
    h += fc(COLOR.red, "延迟测速失败") + "<br>";
  }

  // 下载
  h += head("下载速度");
  if (data.down) {
    const v = speedVerdict(data.down.mbps);
    h += `<font size="5"><b>${esc(fmtMbps(data.down.mbps))} Mbps</b></font>　${gray(`${fmtMBs(data.down.mbps)} MB/s`)}<br>`;
    h += fc(v.color, v.text) + "<br>";
    h += gray(stageText(data.down)) + "<br>";
  } else {
    h += fc(COLOR.red, "下载测速失败") + "<br>";
  }

  // 上传
  h += head("上传速度");
  if (data.up) {
    h += `<font size="5"><b>${esc(fmtMbps(data.up.mbps))} Mbps</b></font>　${gray(`${fmtMBs(data.up.mbps)} MB/s`)}<br>`;
    h += gray(stageText(data.up)) + "<br>";
  } else {
    h += fc(COLOR.red, "上传测速失败") + "<br>";
  }

  // 连接信息
  h += head("连接信息");
  h += `<b>测速服务器</b>　Cloudflare · speed.cloudflare.com<br>`;
  if (colo) h += `<b>接入机房</b>　${esc(COLO[colo] || "未知城市")} [${esc(colo)}]<br>`;
  h += `<b>出口地区</b>　${flag(cc)} ${esc(cname(cc))} [${esc(cc || "?")}]<br>`;

  // 页脚
  const used =
    (data.down ? data.down.bytes : 0) + (data.up ? data.up.bytes : 0);
  h += "<br>" + gray(
    `本次测速消耗流量约 ${fmtMB(used)} MB（不含热身与延迟采样）。单连接测速，结果可能低于多线程测速软件；数据源为 Cloudflare 官方测速接口，与 speed.cloudflare.com 网页版同源。`
  );
  return `<div style="font-family:${FONT}">${h}</div>`;
}

function finish() {
  if (finished) return;
  finished = true;
  if (!data.trace && !data.down && !data.up && !data.lat) {
    return $done({
      title: "网速测试",
      htmlMessage: `<div style="font-family:${FONT}">❌ 测速失败<br>${node ? `节点：${esc(node)}<br>` : ""}原因：${esc(data.traceErr || "无法连接 Cloudflare 测速服务器")}</div>`,
    });
  }
  $done({ title: "节点网速测试", htmlMessage: render() });
}

// ---------- 主流程 ----------
const startTime = Date.now();

async function main() {
  await getTrace();
  await getLatency();
  data.down = await measure(
    "down",
    [100000, 1000000, 5000000, 10000000, 10000000, 10000000, 10000000],
    12000,
    46000000
  );
  data.up = await measure(
    "up",
    [100000, 500000, 2000000, 5000000, 5000000, 5000000],
    10000,
    18000000
  );
}

if (typeof setTimeout === "function") setTimeout(finish, DEADLINE_MS);
main().then(finish, finish);
