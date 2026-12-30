/* =========================================================
   轻报价 · 自由职业者报价单生成器 (Vanilla JS SPA)
   All data stays in browser localStorage. No backend required.
   ========================================================= */

(() => {
  "use strict";

  // =========================================================
  // 收款与外部链接集中配置（后期只需在此填入真实链接即可启用）
  // =========================================================
  const PAYMENT_LINKS = {
    lifetime: "https://afdian.com/a/qingbaojia", // 爱发电「Pro 永久买断 ¥39」
    yearly: "",        // 填入面包多 / 爱发电「Pro 年付 ¥19」商品链接
    contactWechat: "", // 选填：你的客服微信号（显示在早鸟咨询提示里）
    feedbackUrl: "",   // 选填：意见反馈问卷链接（腾讯文档 / 飞书问卷 / 表单）
  };

  // Pro 兑换码 SHA-256 哈希集合（前端不存任何明文兑换码）
  // 透明说明：纯前端校验无法彻底防止同码被多处复制或客户端篡改，仅为零预算 MVP 临时方案。
  const PRO_CODE_HASHES = new Set([
    "aa3f4ad58dc8673698d26917190a378f84a8443a59b1f678505b0c1cb720ba12",
    "6968e072bb0bee08936d096d860b0e14ac3e67911822860654a99b1aa5072269",
    "05640f22b54bff6538df086e0c5bc2db32ffcf2034930ba553eb177d22703696",
    "c4c9e5f6e3d4a576296a9d7062c010935f5dc0a521b94604756d3e25f4eae485",
    "a83e3a8445066dbdd0a7804abb620a34d6b73ce014b22cf245539bb1b45a8266",
    "3589a8f0f2533d7372cb15cfab2f00a55fcd4f6ae3dc975136431bac8fea6638",
    "195fc82c791c371e968d1d24911d30f72f326d5c5731de9fa9b2eecedbeb140e",
    "a9000e841a5dbb57721532f951b4413f71905e7dda6548cbde207bd9821413f5",
    "c92b7bb5a35f46ae4dc4abc511ae863c6e1a1638342931a8f6ceb273533ab5b3",
    "84de620603fcb008172a9290cfb8f611b5710bb5ac4170c9a98c59152f0785bb",
    "3c3782b1b069c0c841c4ee82bcd75f6d1cbce7d52da47040bb87df7eb5b6b740",
    "ee83ba98a8eb9fd4af032049ed4b71766f19603dfe17645bcf9fc36bb8eab46f",
    "f665551659e156caf8f13ef18fa3bb5f5b685dc3235f203cb541945618e8f42e",
    "489361a794a62f347b7a4546a5c2fdbbb9b57e33d29ff0abd438b5fe5f7472f9",
    "50ebf8636e2e2e979f8401cca8353346fc9bdcb182ac9f9963e532e6d481ef3c",
    "8e3edd603f644c5ea20d181769afdea5b9f4d2b3d143d24488af32016041d29a",
    "6be2e6d75319d3a714e1d4fe192d6bd36ebd2a451fda4617246bbf1c8e983a58",
    "f2c956c1ea12ca19d8de7c3cd99708dadcbbfb1b64d2d44b9ad78a78f663ab4f",
    "0df63adf6db655d9e376f41facb596a603b22d2e877b10dc4be9fe6810404089",
    "61ba2e6a8ed666fd496411a7504f3d89382f5c7d04bd46557c50873acabe2457",
    "54afc9ff5f529df2a4288673f2ef8bda56143c3a70f3a3967d726a4085e178a7",
    "1f9df2130a612da31c8e0fa67f63fbc754c8e670cf83c57c1822e6345a59f56b",
    "c588d8c8b847bbf95d5aafa8d5cebe9a9a8bd2e979ce513ec6685e104247f43b",
    "9660a321319c042a0bc75b3e780b25f31e689490dc1d1239f522061bd1161633",
    "d3c569b04faf92dd9e45d012fe491f375b0f2cb8abf4db56309ad3668dbd83c3",
    "fa0aaa50215d8964f004a5a1b46dbe30d0ab90881f10a006db1a03dc0735a48d",
    "6f49797f34a546a60bac9b2f7d3caaa0f9f321e8a20d35c8aea1f219ff806d41",
    "f9f5fb8b9e379b589223c582c3adf740e736f9e8893a872acdf71e8291f0cca9",
    "2a1969431fee560a3ff26bad4e8bdca856037060f2253677a3cc9ab673b7b8d6",
    "5b232c4ac87b71932fd7b84052ee6bebf61e676e1d2b6fdac1163f54677f1e62",
    "cede27ef5a846436cf71d60ab226198375852954126ee2d6e50e17e99b8f0e23",
    "52c208c7d534b3cef95455c02b15c2817c6c9a4edfdf20eddadd68615d930343",
    "345467040888362a7b30c2705dc9ba11be4d5e0a209935c64f28848370e7dfd1",
    "1a5cb9c623e0e1192b88a6f55e87d0aed70e9f8a8bb07603a79077a55ec3ec1d",
    "c6cc159b36df37c2cbdad65699fa1db640151940a791aa161c9344fe70f8b222",
    "df7b5faae2f3060abeccb63010ce1307410f32302ead8830892d45665eb4b19b",
    "39aa38b6daebb485000bbc9c76eb4c40c6dbfabc5348e7e3ba8c708bac35f4ee",
    "8d9b3d198794c807870a810d08a565e0bb3f954a4482598b7e68e0fa90a3842e",
    "41203999ba8d58889afc24ebd0df3972f0862cab1157120cbeae0b612e3b6b63",
    "b9bf34edc972799bfc07deb6079b6ca0752daaf55013db02297cf38caba3534a",
    "0ea6f1d14e91fb5789aa571ba5ffc7ca01f086ac2276018125c223c0d93e392b",
    "59006716320e725b5552b4e2813d7582859bfc167bfd797c9736589919e6d094",
    "9266f68810664b63d231410080272fe6b36cde6ea157a4eb52410b3d67a56d89",
    "8d008bfd32e47bfaf1bd429e51dd1ef436ac9608e4cf8159d991bc14b10572e9",
    "42b858a06d2009b1b0049b1ccdbf4e43f48c18df60d4922f78d63d362c069c36",
    "d93d45e29cfa34c83a3aecbd2a117e1c00dfae8177422ed944cb73a1a79a76c7",
    "dcd6434ad816726fad222e891861be5899013546b6244960f98acc9cd6658fa9",
    "3f003a867e004fae1e9c48f0a172e05d8ae9310dd52095a6bd69f7c1816b26aa",
    "a852059eb9c4970017a1fd1ddcf21080465a9c7580a969723caf00ac104ae292",
    "ec20f0b724a21a137e5682de05982d02798a2ab1d482e109827ff454b2f00544"
  ]);

  const STORAGE_KEYS = {
    saved: "qbj_saved_quotes_v1",
    draft: "qbj_active_draft_v1",
    activeId: "qbj_active_id_v1",
    license: "qbj_pro_license_v1",
    seeded: "qbj_seeded_v1",
    trial: "qbj_trial_v1",
    device: "qbj_device_v1",
    activation: "qbj_activation_v1",
  };

  const FREE_SAVE_LIMIT = 3;
  const TRIAL_MS = 3 * 24 * 60 * 60 * 1000; // 3天Pro试用
  // 设备激活校验材料（拆分存放；纯前端方案只能防转借/白嫖，无法防懂代码的人篡改）
  const ACT_PARTS = ['0fa7d434', 'e5240a61', 'e4af1e9f', '08b3354b'];
  const DEFAULT_TITLE = "轻报价 — 自由职业者报价单生成器 | 在线生成与导出专业 PDF";

  const CURRENCIES = {
    CNY: { symbol: "¥", label: "人民币" },
    TWD: { symbol: "NT$", label: "新台币" },
    HKD: { symbol: "HK$", label: "港币" },
    USD: { symbol: "$", label: "美元" },
    EUR: { symbol: "€", label: "欧元" },
    JPY: { symbol: "JP¥", label: "日元" },
  };

  const STATUS_MAP = {
    draft: { label: "草稿", cls: "status-draft" },
    sent: { label: "已发送", cls: "status-sent" },
    approved: { label: "已确认", cls: "status-approved" },
  };

  // ---------- Date & ID Helpers ----------
  function formatDateOffset(daysOffset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function makeId(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function generateQuoteNumber() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const rand = String(Math.floor(100 + Math.random() * 900));
    return `QT-${y}${m}-${rand}`;
  }

  function formatRelativeTime(ts) {
    if (!ts) return "刚刚";
    const d = new Date(ts);
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${m}-${day} ${hh}:${mm}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function roundMoney(num) {
    return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
  }

  function formatMoney(amount, currencyCode = "CNY") {
    const cur = CURRENCIES[currencyCode] || CURRENCIES.CNY;
    const n = roundMoney(Number.isFinite(amount) ? amount : 0);
    const formatted = n.toLocaleString("zh-CN", {
      minimumFractionDigits: currencyCode === "JPY" ? 0 : 2,
      maximumFractionDigits: currencyCode === "JPY" ? 0 : 2,
    });
    return `${cur.symbol}${formatted}`;
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || "#1C1F26").replace("#", "");
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return `rgba(28, 31, 38, ${alpha})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Convert number to Chinese uppercase RMB (e.g., 12800 -> 壹万贰仟捌佰元整)
  function amountToChineseRMB(amount) {
    const n = roundMoney(amount);
    if (n <= 0) return "零元整";
    if (n >= 1e12) return "金额超出大写范围";

    const fraction = ["角", "分"];
    const digit = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
    const unit = [
      ["元", "万", "亿"],
      ["", "拾", "佰", "仟"],
    ];

    let num = Math.abs(n);
    let s = "";
    for (let i = 0; i < fraction.length; i++) {
      const val = Math.floor(roundMoney(num * 10 * Math.pow(10, i))) % 10;
      s += (digit[val] + fraction[i]).replace(/零./, "");
    }
    s = s || "整";

    let integerPart = Math.floor(num);
    for (let i = 0; i < unit[0].length && integerPart > 0; i++) {
      let p = "";
      for (let j = 0; j < unit[1].length && integerPart > 0; j++) {
        p = digit[integerPart % 10] + unit[1][j] + p;
        integerPart = Math.floor(integerPart / 10);
      }
      s = p.replace(/(零.)*零$/, "").replace(/^$/, "零") + unit[0][i] + s;
    }

    return s
      .replace(/(零.)*零元/, "元")
      .replace(/(零.)+/g, "零")
      .replace(/^整$/, "零元整");
  }

  // ---------- Preset Templates ----------
  function buildPresets() {
    const today = formatDateOffset(0);
    const valid14 = formatDateOffset(14);

    return {
      design: {
        docTitle: "项目报价单",
        docSubtitle: "QUOTATION",
        quoteNumber: "QT-2026-101",
        status: "sent",
        issueDate: today,
        validUntil: valid14,
        currency: "CNY",
        themeColor: "#1C1F26",
        template: "classic",
        provider: {
          name: "林屿视觉工作室",
          contact: "林知夏",
          phone: "138-6600-8821 / 微信同号",
          email: "hello@linyustudio.cn",
          address: "上海市静安区愚园路 · 独立品牌设计",
          logo: "",
        },
        client: {
          name: "山野咖啡品牌管理有限公司",
          contact: "陈经理",
          phone: "139-2210-3305",
          email: "chen@shanyecoffee.cn",
          address: "杭州市西湖区天目山路",
        },
        items: [
          {
            id: makeId("it"),
            name: "品牌主标志（Logo）设计",
            desc: "提供 3 套方向提案，选定 1 套深化精修，交付 AI / SVG / PNG 源文件",
            qty: 1,
            unit: "套",
            price: 6800,
          },
          {
            id: makeId("it"),
            name: "基础视觉规范手册（VI）",
            desc: "包含标准字、品牌色板、辅助图形及 6 项核心应用场景延展",
            qty: 1,
            unit: "册",
            price: 4500,
          },
          {
            id: makeId("it"),
            name: "外卖杯与手提袋包装设计",
            desc: "冷热杯套 2 款 + 纸质手提袋 1 款，含印前刀模文件核对",
            qty: 3,
            unit: "款",
            price: 1200,
          },
        ],
        discountType: "percent",
        discountValue: 5,
        taxRate: 3,
        showUppercase: true,
        showSignature: true,
        paymentInfo: "支付宝 / 对公转账（确认合作后提供收款账户信息）",
        notes:
          "1. 付款方式：确认合作后预付 50% 定金，最终源文件交付前付清 50% 尾款。\n2. 本报价包含 2 轮免费细节修改，超出范围的新增延展将另行评估报价。\n3. 尾款结清后，成品视觉版权完整移交客户方使用。\n4. 本报价单自发出之日起 14 日内有效。",
      },

      photo: {
        docTitle: "拍摄服务报价单",
        docSubtitle: "PHOTOGRAPHY QUOTE",
        quoteNumber: "QT-2026-204",
        status: "draft",
        issueDate: today,
        validUntil: valid14,
        currency: "CNY",
        themeColor: "#7A4E2D",
        template: "minimal",
        provider: {
          name: "拾光映像摄影",
          contact: "周明轩",
          phone: "136-9910-4452",
          email: "photo@shiguang.me",
          address: "北京市朝阳区 798 艺术区周边",
          logo: "",
        },
        client: {
          name: "素禾家居旗舰店",
          contact: "苏小姐",
          phone: "135-0088-7120",
          email: "ops@suhehome.cn",
          address: "北京市朝阳区建国路",
        },
        items: [
          {
            id: makeId("it"),
            name: "秋季新品静物精拍",
            desc: "单天棚拍 8 小时，含基础布景与光影搭建",
            qty: 2,
            unit: "天",
            price: 3800,
          },
          {
            id: makeId("it"),
            name: "主图与详情页精修调色",
            desc: "按产品质感精修去瑕、统一色调，输出电商高清尺寸",
            qty: 30,
            unit: "张",
            price: 120,
          },
          {
            id: makeId("it"),
            name: "15s 竖版短视频花絮剪辑",
            desc: "适合小红书 / 抖音种草投放，含配乐与字幕",
            qty: 2,
            unit: "条",
            price: 800,
          },
        ],
        discountType: "fixed",
        discountValue: 400,
        taxRate: 0,
        showUppercase: true,
        showSignature: true,
        paymentInfo: "微信 / 支付宝 / 银行转账（如需开票可补 1%-3% 税点）",
        notes:
          "1. 拍摄档期以收到 30% 定金为准，提前 48 小时内改期免手续费。\n2. 道具与样品寄送运费由客户方承担，拍摄完毕后原路寄回。\n3. 选片后 5 个工作日内交付全部精修成品及云盘链接。",
      },

      dev: {
        docTitle: "软件开发报价单",
        docSubtitle: "PROPOSAL & QUOTE",
        quoteNumber: "QT-2026-308",
        status: "approved",
        issueDate: today,
        validUntil: formatDateOffset(21),
        currency: "CNY",
        themeColor: "#1F4470",
        template: "classic",
        provider: {
          name: "程远独立开发工作室",
          contact: "程远",
          phone: "WX: chengyuan_dev",
          email: "hi@chengyuan.dev",
          address: "深圳市南山区 · 全栈 Web / 小程序开发",
          logo: "",
        },
        client: {
          name: "星屿心理咨询中心",
          contact: "王院长",
          phone: "137-4402-9910",
          email: "wang@xingyu.org",
          address: "深圳市福田区中心一路",
        },
        items: [
          {
            id: makeId("it"),
            name: "官网响应式前端设计与开发",
            desc: "首页、咨询师团队、文章专栏、联系预约共 4 个核心页面，适配手机与 PC",
            qty: 1,
            unit: "套",
            price: 8500,
          },
          {
            id: makeId("it"),
            name: "在线预约表单与微信通知",
            desc: "客户填写时段后自动推送消息至值班顾问，防垃圾提交校验",
            qty: 1,
            unit: "项",
            price: 3200,
          },
          {
            id: makeId("it"),
            name: "部署上线与基础 SEO 配置",
            desc: "域名 HTTPS 解析、Cloudflare CDN 加速及搜索引擎收录配置",
            qty: 1,
            unit: "次",
            price: 1500,
          },
        ],
        discountType: "none",
        discountValue: 0,
        taxRate: 6,
        showUppercase: true,
        showSignature: true,
        paymentInfo: "对公银行转账（支持开具技术服务增值税发票）",
        notes:
          "1. 付款节点：启动 40% / 测试验收 40% / 正式上线 20%。\n2. 交付后提供 90 天免费 Bug 修复维护（不含第三方云资源与域名续费）。\n3. 源代码与部署文档完整移交至客户 GitHub 仓库。",
      },

      shop: {
        docTitle: "商品订购报价单",
        docSubtitle: "SALES QUOTATION",
        quoteNumber: "QT-2026-412",
        status: "draft",
        issueDate: today,
        validUntil: formatDateOffset(7),
        currency: "CNY",
        themeColor: "#1E5245",
        template: "classic",
        provider: {
          name: "青野手作茶礼坊",
          contact: "何老板",
          phone: "159-8821-3340",
          email: "tea@qingye.shop",
          address: "厦门市思明区 · 企业伴手礼定制",
          logo: "",
        },
        client: {
          name: "远行科技有限公司",
          contact: "行政部 李小姐",
          phone: "0592-8801234",
          email: "hr@yuanxing.cn",
          address: "厦门市湖里区软件园二期",
        },
        items: [
          {
            id: makeId("it"),
            name: "定制企业 LOGO 乌龙茶礼盒",
            desc: "内含清香型铁观音 120g + 烫金外盒 + 专属贺卡",
            qty: 100,
            unit: "盒",
            price: 88,
          },
          {
            id: makeId("it"),
            name: "手提牛皮纸礼袋印刷",
            desc: "单色丝印企业 Logo，加厚 250g 环保纸袋",
            qty: 100,
            unit: "个",
            price: 6.5,
          },
          {
            id: makeId("it"),
            name: "同城专车配送服务",
            desc: "含分箱防压包装与送货签收",
            qty: 1,
            unit: "次",
            price: 180,
          },
        ],
        discountType: "percent",
        discountValue: 8,
        taxRate: 1,
        showUppercase: true,
        showSignature: true,
        paymentInfo: "微信 / 支付宝 / 对公账户均可",
        notes:
          "1. 定制礼盒需先确认打样图稿，确认后 7 个工作日内完成生产发货。\n2. 本批报价享受百盒以上团体 92 折优惠，价格有效期 7 天。\n3. 验收时请检查数量与外箱完整，如有破损请于 24 小时内联系补发。",
      },
    };
  }

  function createBlankQuote() {
    return {
      docTitle: "项目报价单",
      docSubtitle: "QUOTATION",
      quoteNumber: generateQuoteNumber(),
      status: "draft",
      issueDate: formatDateOffset(0),
      validUntil: formatDateOffset(14),
      currency: "CNY",
      themeColor: "#1C1F26",
      template: state.isPro ? state.quote.template : "classic",
      provider: {
        name: "",
        contact: "",
        phone: "",
        email: "",
        address: "",
        logo: "",
      },
      client: {
        name: "",
        contact: "",
        phone: "",
        email: "",
        address: "",
      },
      items: [
        {
          id: makeId("it"),
          name: "",
          desc: "",
          qty: 1,
          unit: "项",
          price: 0,
        },
      ],
      discountType: "none",
      discountValue: 0,
      taxRate: 0,
      showUppercase: true,
      showSignature: true,
      paymentInfo: "",
      notes: "",
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ---------- Storage Helpers ----------
  function safeGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      if (err && err.name === "QuotaExceededError") {
        showToast("浏览器本地存储空间已满，请移除大图片或旧报价单", "error");
      } else {
        showToast("本地保存失败，请检查浏览器隐私模式设置", "error");
      }
      return false;
    }
  }

  // ---------- State ----------
  const state = {
    quote: null,
    activeSavedId: null,
    savedQuotes: [],
    isDirty: false,
    isPro: false,
    proSource: "", // license | activation | trial | ""
    trialEndsAt: 0,
    deviceCode: "",
    drawerFilter: "all",
    drawerSearch: "",
  };

  // ---------- Calculation ----------
  function calculateTotals(q) {
    const items = Array.isArray(q.items) ? q.items : [];
    const subtotal = roundMoney(
      items.reduce((sum, item) => {
        const qty = Math.max(0, Number(item.qty) || 0);
        const price = Math.max(0, Number(item.price) || 0);
        return sum + roundMoney(qty * price);
      }, 0)
    );

    const dVal = Math.max(0, Number(q.discountValue) || 0);
    let discountAmount = 0;
    if (q.discountType === "percent") {
      const pct = Math.min(100, dVal);
      discountAmount = roundMoney(subtotal * (pct / 100));
    } else if (q.discountType === "fixed") {
      discountAmount = roundMoney(Math.min(subtotal, dVal));
    }

    const taxableBase = roundMoney(Math.max(0, subtotal - discountAmount));
    const taxRate = Math.max(0, Math.min(100, Number(q.taxRate) || 0));
    const taxAmount = roundMoney(taxableBase * (taxRate / 100));
    const total = roundMoney(taxableBase + taxAmount);

    return { subtotal, discountAmount, taxableBase, taxRate, taxAmount, total };
  }

  // ---------- DOM Cache ----------
  const el = {
    workspace: document.getElementById("workspace"),
    headerPlanBadge: document.getElementById("headerPlanBadge"),
    savedCountPill: document.getElementById("savedCountPill"),
    btnSaveLabel: document.getElementById("btnSaveLabel"),
    dirtyDot: document.getElementById("dirtyDot"),
    currentDocState: document.getElementById("currentDocState"),

    // Summaries
    metaSummary: document.getElementById("metaSummary"),
    providerSummary: document.getElementById("providerSummary"),
    clientSummary: document.getElementById("clientSummary"),
    itemsSummary: document.getElementById("itemsSummary"),
    totalSummary: document.getElementById("totalSummary"),

    // Metadata inputs
    docTitle: document.getElementById("docTitle"),
    docSubtitle: document.getElementById("docSubtitle"),
    quoteNumber: document.getElementById("quoteNumber"),
    quoteStatus: document.getElementById("quoteStatus"),
    issueDate: document.getElementById("issueDate"),
    validUntil: document.getElementById("validUntil"),
    currency: document.getElementById("currency"),

    // Provider inputs
    logoPreviewBox: document.getElementById("logoPreviewBox"),
    logoInput: document.getElementById("logoInput"),
    btnRemoveLogo: document.getElementById("btnRemoveLogo"),
    providerName: document.getElementById("providerName"),
    providerContact: document.getElementById("providerContact"),
    providerPhone: document.getElementById("providerPhone"),
    providerEmail: document.getElementById("providerEmail"),
    providerAddress: document.getElementById("providerAddress"),

    // Client inputs
    clientName: document.getElementById("clientName"),
    clientContact: document.getElementById("clientContact"),
    clientPhone: document.getElementById("clientPhone"),
    clientEmail: document.getElementById("clientEmail"),
    clientAddress: document.getElementById("clientAddress"),

    // Items
    itemsEditorList: document.getElementById("itemsEditorList"),
    btnAddItem: document.getElementById("btnAddItem"),

    // Discount & Tax
    discountType: document.getElementById("discountType"),
    discountValue: document.getElementById("discountValue"),
    discountValueLabel: document.getElementById("discountValueLabel"),
    taxRate: document.getElementById("taxRate"),
    showUppercase: document.getElementById("showUppercase"),
    showSignature: document.getElementById("showSignature"),
    miniSubtotal: document.getElementById("miniSubtotal"),
    miniDiscount: document.getElementById("miniDiscount"),
    miniTax: document.getElementById("miniTax"),
    miniTotal: document.getElementById("miniTotal"),

    // Notes
    paymentInfo: document.getElementById("paymentInfo"),
    notes: document.getElementById("notes"),

    // Preview
    quoteSheet: document.getElementById("quoteSheet"),
    sheetInner: document.getElementById("sheetInner"),
    watermarkLayer: document.getElementById("watermarkLayer"),
    watermarkIndicator: document.getElementById("watermarkIndicator"),
    tplProTag: document.getElementById("tplProTag"),
    mobileTotalValue: document.getElementById("mobileTotalValue"),

    // Saved Modal
    savedModal: document.getElementById("savedModal"),
    savedQuotaText: document.getElementById("savedQuotaText"),
    quotaBox: document.getElementById("quotaBox"),
    quotaLabel: document.getElementById("quotaLabel"),
    quotaFill: document.getElementById("quotaFill"),
    btnQuotaUpgrade: document.getElementById("btnQuotaUpgrade"),
    savedSearchInput: document.getElementById("savedSearchInput"),
    savedList: document.getElementById("savedList"),
    importBackupInput: document.getElementById("importBackupInput"),

    // Upgrade Modal
    upgradeModal: document.getElementById("upgradeModal"),
    upgradeEyebrow: document.getElementById("upgradeEyebrow"),
    upgradeReasonText: document.getElementById("upgradeReasonText"),
    proActiveBanner: document.getElementById("proActiveBanner"),
    proActiveMeta: document.getElementById("proActiveMeta"),
    btnBuyLifetime: document.getElementById("btnBuyLifetime"),
    btnBuyYearly: document.getElementById("btnBuyYearly"),
    checkoutNotice: document.getElementById("checkoutNotice"),
    noticeWechatHint: document.getElementById("noticeWechatHint"),
    btnCopyConsult: document.getElementById("btnCopyConsult"),
    redeemForm: document.getElementById("redeemForm"),
    redeemCodeInput: document.getElementById("redeemCodeInput"),
    redeemFeedback: document.getElementById("redeemFeedback"),
    freePlanTag: document.getElementById("freePlanTag"),

    toastRegion: document.getElementById("toastRegion"),
  };

  // ---------- Toast ----------
  function showToast(msg, variant = "default") {
    const div = document.createElement("div");
    div.className = `toast ${variant === "warn" ? "is-warn" : variant === "error" ? "is-error" : ""}`;
    div.textContent = msg;
    el.toastRegion.appendChild(div);
    setTimeout(() => {
      div.style.opacity = "0";
      div.style.transition = "opacity 0.25s ease";
      setTimeout(() => div.remove(), 260);
    }, 2400);
  }

  // ---------- Init Data ----------
  function initData() {
    const lic = safeGet(STORAGE_KEYS.license, null);
    const hasLicense = Boolean(lic && lic.unlocked && lic.codeHash && PRO_CODE_HASHES.has(lic.codeHash));
    state.licenseInfo = hasLicense ? lic : null;
    // 设备码：本机随机生成并持久化，买家报给店主换激活码
    let dev = safeGet(STORAGE_KEYS.device, null);
    if (!dev || !dev.code) {
      const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      let code = "";
      const rnd = new Uint8Array(8);
      (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(rnd) : rnd.forEach((_, i) => (rnd[i] = Math.floor(Math.random() * 256)));
      rnd.forEach((b) => (code += chars[b % chars.length]));
      dev = { code, createdAt: Date.now() };
      safeSet(STORAGE_KEYS.device, dev);
    }
    state.deviceCode = dev.code;
    // 3天试用：首次打开起算，到期自动锁回免费版
    let trial = safeGet(STORAGE_KEYS.trial, null);
    if (!trial || !trial.startedAt) {
      trial = { startedAt: Date.now() };
      safeSet(STORAGE_KEYS.trial, trial);
    }
    state.trialEndsAt = trial.startedAt + TRIAL_MS;
    const act = safeGet(STORAGE_KEYS.activation, null);
    const hasActivation = Boolean(act && act.deviceCode === state.deviceCode && act.code);
    if (hasLicense) { state.isPro = true; state.proSource = "license"; }
    else if (hasActivation) { state.isPro = true; state.proSource = "activation"; state.licenseInfo = act; }
    else if (Date.now() < state.trialEndsAt) { state.isPro = true; state.proSource = "trial"; }
    else { state.isPro = false; state.proSource = ""; }
    state.savedQuotes = safeGet(STORAGE_KEYS.saved, []);
    if (!Array.isArray(state.savedQuotes)) state.savedQuotes = [];

    const alreadySeeded = safeGet(STORAGE_KEYS.seeded, false);
    if (!alreadySeeded && state.savedQuotes.length === 0) {
      // Seed 2 realistic examples so the founder/user can test reopen, duplicate, delete, and hitting the 3-save limit immediately
      const presets = buildPresets();
      const now = Date.now();
      const sample1 = {
        id: makeId("qt"),
        updatedAt: now - 1000 * 60 * 35,
        data: deepClone(presets.design),
      };
      const sample2 = {
        id: makeId("qt"),
        updatedAt: now - 1000 * 60 * 140,
        data: deepClone(presets.photo),
      };
      state.savedQuotes = [sample1, sample2];
      state.quote = deepClone(sample1.data);
      state.activeSavedId = sample1.id;
      safeSet(STORAGE_KEYS.saved, state.savedQuotes);
      safeSet(STORAGE_KEYS.draft, state.quote);
      safeSet(STORAGE_KEYS.activeId, state.activeSavedId);
      safeSet(STORAGE_KEYS.seeded, true);
      state.isDirty = false;
      return;
    }

    const savedDraft = safeGet(STORAGE_KEYS.draft, null);
    const activeId = safeGet(STORAGE_KEYS.activeId, null);
    if (savedDraft && typeof savedDraft === "object") {
      state.quote = normalizeQuote(savedDraft);
      state.activeSavedId = state.savedQuotes.some((q) => q.id === activeId) ? activeId : null;
    } else if (state.savedQuotes.length > 0) {
      state.quote = normalizeQuote(deepClone(state.savedQuotes[0].data));
      state.activeSavedId = state.savedQuotes[0].id;
    } else {
      state.quote = normalizeQuote(buildPresets().design);
      state.activeSavedId = null;
    }
  }

  function normalizeQuote(q) {
    const base = {
      docTitle: "项目报价单",
      docSubtitle: "QUOTATION",
      quoteNumber: generateQuoteNumber(),
      status: "draft",
      issueDate: formatDateOffset(0),
      validUntil: formatDateOffset(14),
      currency: "CNY",
      themeColor: "#1C1F26",
      template: "classic",
      provider: { name: "", contact: "", phone: "", email: "", address: "", logo: "" },
      client: { name: "", contact: "", phone: "", email: "", address: "" },
      items: [],
      discountType: "none",
      discountValue: 0,
      taxRate: 0,
      showUppercase: true,
      showSignature: true,
      paymentInfo: "",
      notes: "",
    };
    const merged = {
      ...base,
      ...q,
      provider: { ...base.provider, ...(q.provider || {}) },
      client: { ...base.client, ...(q.client || {}) },
      items: Array.isArray(q.items)
        ? q.items.map((it) => ({
            id: it.id || makeId("it"),
            name: String(it.name ?? ""),
            desc: String(it.desc ?? ""),
            qty: it.qty === "" ? "" : Number(it.qty) || 0,
            unit: String(it.unit ?? "项"),
            price: it.price === "" ? "" : Number(it.price) || 0,
          }))
        : [],
    };
    if (!state.isPro && merged.template === "sidebar") {
      merged.template = "classic";
    }
    return merged;
  }

  function persistDraft() {
    safeSet(STORAGE_KEYS.draft, state.quote);
    safeSet(STORAGE_KEYS.activeId, state.activeSavedId);
  }

  function markDirty() {
    state.isDirty = true;
    persistDraft();
    renderStatusChrome();
  }

  // ---------- Form Sync ----------
  function syncFormFromState() {
    const q = state.quote;
    el.docTitle.value = q.docTitle;
    el.docSubtitle.value = q.docSubtitle;
    el.quoteNumber.value = q.quoteNumber;
    el.quoteStatus.value = q.status;
    el.issueDate.value = q.issueDate;
    el.validUntil.value = q.validUntil;
    el.currency.value = q.currency;

    el.providerName.value = q.provider.name;
    el.providerContact.value = q.provider.contact;
    el.providerPhone.value = q.provider.phone;
    el.providerEmail.value = q.provider.email;
    el.providerAddress.value = q.provider.address;

    el.clientName.value = q.client.name;
    el.clientContact.value = q.client.contact;
    el.clientPhone.value = q.client.phone;
    el.clientEmail.value = q.client.email;
    el.clientAddress.value = q.client.address;

    el.discountType.value = q.discountType;
    el.discountValue.value = q.discountValue || "";
    updateDiscountControlState();

    el.taxRate.value = q.taxRate === 0 ? "0" : q.taxRate;
    el.showUppercase.checked = Boolean(q.showUppercase);
    el.showSignature.checked = Boolean(q.showSignature);

    el.paymentInfo.value = q.paymentInfo;
    el.notes.value = q.notes;

    renderLogoBox();
    renderSwatchesAndTemplates();
    renderItemsEditor();
  }

  function updateDiscountControlState() {
    const type = state.quote.discountType;
    if (type === "none") {
      el.discountValue.disabled = true;
      el.discountValue.placeholder = "0";
      el.discountValueLabel.textContent = "折扣数值";
    } else if (type === "percent") {
      el.discountValue.disabled = false;
      el.discountValue.placeholder = "例如 5（即减免 5%）";
      el.discountValueLabel.textContent = "减免比例（%）";
    } else {
      el.discountValue.disabled = false;
      const sym = (CURRENCIES[state.quote.currency] || CURRENCIES.CNY).symbol;
      el.discountValue.placeholder = `例如 200（减免金额）`;
      el.discountValueLabel.textContent = `减免金额（${sym}）`;
    }
  }

  function renderLogoBox() {
    const logo = state.quote.provider.logo;
    if (logo) {
      el.logoPreviewBox.innerHTML = `<img src="${escapeHtml(logo)}" alt="服务方 Logo" />`;
      el.btnRemoveLogo.hidden = false;
    } else {
      el.logoPreviewBox.innerHTML = `<span class="logo-placeholder">LOGO</span>`;
      el.btnRemoveLogo.hidden = true;
    }
  }

  function renderSwatchesAndTemplates() {
    document.querySelectorAll(".color-swatch").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.color.toLowerCase() === state.quote.themeColor.toLowerCase());
    });

    document.querySelectorAll(".tpl-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.template === state.quote.template);
    });

    document.querySelectorAll(".tax-chips .chip-btn").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.tax) === Number(state.quote.taxRate));
    });
  }

  // ---------- Line Items Editor ----------
  function renderItemsEditor() {
    const items = state.quote.items;
    const cur = state.quote.currency;

    if (items.length === 0) {
      el.itemsEditorList.innerHTML = `<p class="hint-text" style="text-align:center;padding:8px 0;margin:0;">暂无项目明细，点击下方按钮添加</p>`;
      return;
    }

    el.itemsEditorList.innerHTML = items
      .map((item, idx) => {
        const lineTotal = roundMoney((Number(item.qty) || 0) * (Number(item.price) || 0));
        return `
          <div class="item-editor-card" data-item-id="${escapeHtml(item.id)}">
            <div class="item-editor-top">
              <span class="item-index-label">项目 #${idx + 1}</span>
              <div class="item-tools">
                <span class="item-subtotal-pill" data-subtotal-for="${escapeHtml(item.id)}">${formatMoney(lineTotal, cur)}</span>
                <button type="button" class="icon-tool-btn" data-action="up" data-idx="${idx}" title="上移" aria-label="上移" ${idx === 0 ? "disabled" : ""}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 15l-6-6-6 6"/></svg>
                </button>
                <button type="button" class="icon-tool-btn" data-action="down" data-idx="${idx}" title="下移" aria-label="下移" ${idx === items.length - 1 ? "disabled" : ""}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                <button type="button" class="icon-tool-btn" data-action="dup" data-idx="${idx}" title="复制此项" aria-label="复制此项">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                </button>
                <button type="button" class="icon-tool-btn is-danger" data-action="del" data-idx="${idx}" title="删除此项" aria-label="删除此项">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
                </button>
              </div>
            </div>
            <input type="text" data-field="name" data-idx="${idx}" value="${escapeHtml(item.name)}" placeholder="项目名称（例如：品牌 Logo 设计）" />
            <input type="text" data-field="desc" data-idx="${idx}" value="${escapeHtml(item.desc)}" placeholder="交付内容或规格说明（选填）" />
            <div class="item-metrics-grid">
              <label class="item-field-mini">
                <span>数量</span>
                <input type="number" min="0" step="0.01" data-field="qty" data-idx="${idx}" value="${escapeHtml(item.qty)}" placeholder="1" />
              </label>
              <label class="item-field-mini">
                <span>单位</span>
                <input type="text" data-field="unit" data-idx="${idx}" value="${escapeHtml(item.unit)}" placeholder="项/套" maxlength="10" />
              </label>
              <label class="item-field-mini">
                <span>单价（${escapeHtml((CURRENCIES[cur] || CURRENCIES.CNY).symbol)}）</span>
                <input type="number" min="0" step="0.01" data-field="price" data-idx="${idx}" value="${escapeHtml(item.price)}" placeholder="0.00" />
              </label>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Status Chrome & Plan Indicators ----------
  function renderStatusChrome() {
    const count = state.savedQuotes.length;
    el.savedCountPill.textContent = state.isPro ? `${count}` : `${count}/${FREE_SAVE_LIMIT}`;

    el.headerPlanBadge.textContent = state.proSource === "trial"
      ? `Pro 试用中 · 剩${Math.max(0, Math.ceil((state.trialEndsAt - Date.now()) / 86400000))}天`
      : state.isPro ? "Pro 专业版" : "免费版 · 试用已到期";
    el.headerPlanBadge.classList.toggle("is-pro", state.isPro);

    el.watermarkIndicator.textContent = state.isPro ? "Pro 无水印导出" : "含免费版水印";
    el.watermarkIndicator.classList.toggle("is-clean", state.isPro);
    el.tplProTag.classList.toggle("is-unlocked", state.isPro);

    el.dirtyDot.classList.toggle("is-dirty", state.isDirty);
    if (state.activeSavedId) {
      const existing = state.savedQuotes.find((q) => q.id === state.activeSavedId);
      const label = existing ? existing.data.client.name || existing.data.quoteNumber : "已存报价单";
      el.currentDocState.textContent = state.isDirty ? `未保存修改 · ${label}` : `已同步本地 · ${label}`;
      el.btnSaveLabel.textContent = "更新保存";
    } else {
      el.currentDocState.textContent = state.isDirty ? "未保存的新报价单" : "正在编辑新报价单";
      el.btnSaveLabel.textContent = "保存报价";
    }

    // Upgrade modal plan state
    el.freePlanTag.textContent = state.isPro ? "基础免费方案" : "当前方案";
    el.upgradeEyebrow.textContent = state.proSource === "trial"
      ? `Pro 试用中 · ${new Date(state.trialEndsAt).toLocaleDateString()} 到期`
      : state.isPro ? "已激活 Pro 专业版" : "3天试用已到期 · 激活后永久解锁";
    const dc = document.getElementById("deviceCodeText");
    if (dc) dc.textContent = state.deviceCode;
    el.proActiveBanner.hidden = !state.isPro;
    if (state.isPro && state.licenseInfo && state.licenseInfo.redeemedAt) {
      el.proActiveMeta.textContent = `激活于 ${formatRelativeTime(state.licenseInfo.redeemedAt)}，已去除水印、解锁无限保存与「侧栏质感」模板。`;
    }
    el.btnBuyLifetime.textContent = PAYMENT_LINKS.lifetime
      ? "前往购买 Pro 买断（¥39）"
      : "购买 Pro 兑换码（即将开通）";
    el.btnBuyYearly.textContent = PAYMENT_LINKS.yearly
      ? "前往购买 Pro 年付（¥19）"
      : "加入早鸟名单（即将开通）";
    if (el.noticeWechatHint) {
      el.noticeWechatHint.textContent = PAYMENT_LINKS.contactWechat
        ? `联系微信：${PAYMENT_LINKS.contactWechat}`
        : "";
    }
  }

  // ---------- Watermark Layer ----------
  function renderWatermark() {
    if (state.isPro) {
      el.watermarkLayer.classList.add("is-hidden");
      el.watermarkLayer.innerHTML = "";
      return;
    }
    el.watermarkLayer.classList.remove("is-hidden");
    const rows = Array.from({ length: 6 }, () => {
      return `<div class="wm-row">
        <span class="wm-text">轻报价 免费版 · 仅供预览</span>
        <span class="wm-text">轻报价 免费版 · 仅供预览</span>
      </div>`;
    }).join("");
    el.watermarkLayer.innerHTML = rows;
  }

  // ---------- Render Live Quote Preview ----------
  function renderAll() {
    renderStatusChrome();
    renderWatermark();
    renderSwatchesAndTemplates();

    const q = state.quote;
    const calc = calculateTotals(q);
    const cur = q.currency;
    const accent = q.themeColor || "#1C1F26";

    // Update dynamic sheet CSS theme variables
    el.quoteSheet.style.setProperty("--sheet-accent", accent);
    el.quoteSheet.style.setProperty("--sheet-accent-soft", hexToRgba(accent, 0.06));
    el.quoteSheet.style.setProperty("--sheet-accent-mid", hexToRgba(accent, 0.14));

    // Update accordion summaries & mini calculation card
    el.metaSummary.textContent = q.quoteNumber || "未编号";
    el.providerSummary.textContent = q.provider.name || q.provider.contact || "未填写";
    el.clientSummary.textContent = q.client.name || q.client.contact || "未填写";
    el.itemsSummary.textContent = `${q.items.length} 项`;
    el.totalSummary.textContent = formatMoney(calc.total, cur);

    el.miniSubtotal.textContent = formatMoney(calc.subtotal, cur);
    el.miniDiscount.textContent = calc.discountAmount > 0 ? `-${formatMoney(calc.discountAmount, cur)}` : formatMoney(0, cur);
    el.miniTax.textContent = formatMoney(calc.taxAmount, cur);
    el.miniTotal.textContent = formatMoney(calc.total, cur);
    el.mobileTotalValue.textContent = formatMoney(calc.total, cur);

    // Apply template class
    el.quoteSheet.className = `quote-sheet tpl-${q.template || "classic"}`;

    const statusInfo = STATUS_MAP[q.status] || STATUS_MAP.draft;
    const statusBadgeHtml = `<span class="sheet-status ${statusInfo.cls}">${statusInfo.label}</span>`;

    const logoHtml = q.provider.logo
      ? `<img class="sheet-logo" src="${escapeHtml(q.provider.logo)}" alt="${escapeHtml(q.provider.name || "Logo")}" />`
      : "";

    const providerLinesHtml = [
      q.provider.contact ? `联系人：${escapeHtml(q.provider.contact)}` : "",
      q.provider.phone ? `${escapeHtml(q.provider.phone)}` : "",
      q.provider.email ? `${escapeHtml(q.provider.email)}` : "",
      q.provider.address ? `${escapeHtml(q.provider.address)}` : "",
    ]
      .filter(Boolean)
      .map((line) => `<div class="party-line">${line}</div>`)
      .join("");

    const clientLinesHtml = [
      q.client.contact ? `联系人：${escapeHtml(q.client.contact)}` : "",
      q.client.phone ? `${escapeHtml(q.client.phone)}` : "",
      q.client.email ? `${escapeHtml(q.client.email)}` : "",
      q.client.address ? `${escapeHtml(q.client.address)}` : "",
    ]
      .filter(Boolean)
      .map((line) => `<div class="party-line">${line}</div>`)
      .join("");

    // Table Rows
    const tableRowsHtml =
      q.items.length > 0
        ? q.items
            .map((it, i) => {
              const qtyNum = Math.max(0, Number(it.qty) || 0);
              const priceNum = Math.max(0, Number(it.price) || 0);
              const lineTotal = roundMoney(qtyNum * priceNum);
              const unitText = it.unit ? ` ${escapeHtml(it.unit)}` : "";
              return `
                <tr>
                  <td class="col-idx">${String(i + 1).padStart(2, "0")}</td>
                  <td>
                    <div class="sheet-item-name">${escapeHtml(it.name || "（未命名项目）")}</div>
                    ${it.desc ? `<div class="sheet-item-desc">${escapeHtml(it.desc)}</div>` : ""}
                  </td>
                  <td class="col-qty">${qtyNum}${unitText}</td>
                  <td class="col-price">${formatMoney(priceNum, cur)}</td>
                  <td class="col-total"><strong>${formatMoney(lineTotal, cur)}</strong></td>
                </tr>
              `;
            })
            .join("")
        : `<tr class="sheet-empty-row"><td colspan="5">请在左侧「项目明细」中添加报价内容</td></tr>`;

    const tableHtml = `
      <table class="sheet-table">
        <thead>
          <tr>
            <th class="col-idx">#</th>
            <th>项目名称与说明</th>
            <th class="col-qty">数量</th>
            <th class="col-price">单价</th>
            <th class="col-total">小计</th>
          </tr>
        </thead>
        <tbody>${tableRowsHtml}</tbody>
      </table>
    `;

    // Totals Block
    let discountLabel = "折扣优惠";
    if (q.discountType === "percent" && Number(q.discountValue) > 0) {
      discountLabel = `折扣优惠（-${Math.min(100, Number(q.discountValue))}%）`;
    }
    const taxLabel = calc.taxRate > 0 ? `税费（${calc.taxRate}%）` : "税费（免税 / 不含）";

    const uppercaseHtml =
      q.showUppercase && cur === "CNY"
        ? `<div class="total-uppercase">人民币大写：${escapeHtml(amountToChineseRMB(calc.total))}</div>`
        : "";

    const totalsHtml = `
      <div class="sheet-totals-wrap">
        <div class="sheet-totals">
          <div class="total-line">
            <span>项目小计</span>
            <span>${formatMoney(calc.subtotal, cur)}</span>
          </div>
          ${
            calc.discountAmount > 0
              ? `<div class="total-line">
                  <span>${escapeHtml(discountLabel)}</span>
                  <span>-${formatMoney(calc.discountAmount, cur)}</span>
                </div>`
              : ""
          }
          ${
            calc.taxRate > 0
              ? `<div class="total-line">
                  <span>${escapeHtml(taxLabel)}</span>
                  <span>${formatMoney(calc.taxAmount, cur)}</span>
                </div>`
              : ""
          }
          <div class="total-grand">
            <span>报价合计（${escapeHtml(cur)}）</span>
            <strong>${formatMoney(calc.total, cur)}</strong>
          </div>
          ${uppercaseHtml}
        </div>
      </div>
    `;

    const notesGridHtml =
      q.notes || q.paymentInfo
        ? `<div class="sheet-notes-grid">
            ${
              q.notes
                ? `<div>
                    <div class="sheet-block-label">备注与服务条款</div>
                    <p class="sheet-note-text">${escapeHtml(q.notes)}</p>
                  </div>`
                : ""
            }
            ${
              q.paymentInfo
                ? `<div>
                    <div class="sheet-block-label">收款方式</div>
                    <p class="sheet-note-text">${escapeHtml(q.paymentInfo)}</p>
                  </div>`
                : ""
            }
          </div>`
        : "";

    const signatureHtml = q.showSignature
      ? `<div class="sheet-signatures">
          <div class="sig-box">
            <span>服务方签章：${escapeHtml(q.provider.name || q.provider.contact || "")}</span>
            <span>日期：${escapeHtml(q.issueDate || "")}</span>
          </div>
          <div class="sig-box">
            <span>客户确认签字：</span>
            <span>日期：</span>
          </div>
        </div>`
      : "";

    const freeFooterHtml = !state.isPro
      ? `<div class="sheet-free-footer">
          <span>本报价单由 <strong>轻报价（免费版）</strong> 生成</span>
          <span>升级 Pro 版可去除水印与页脚标识</span>
        </div>`
      : "";

    // Build layout by template
    if (q.template === "minimal") {
      el.sheetInner.innerHTML = `
        <header class="minimal-header">
          <div class="minimal-title-box">
            <h2>${escapeHtml(q.docTitle || "报价单")}</h2>
            ${q.docSubtitle ? `<p>${escapeHtml(q.docSubtitle)}</p>` : ""}
          </div>
          <div>
            ${logoHtml}
          </div>
        </header>

        <section class="minimal-meta-strip">
          <div class="mini-meta-cell">
            <span>报价单号</span>
            <strong>${escapeHtml(q.quoteNumber || "—")}</strong>
          </div>
          <div class="mini-meta-cell">
            <span>报价日期</span>
            <strong>${escapeHtml(q.issueDate || "—")}</strong>
          </div>
          <div class="mini-meta-cell">
            <span>有效期至</span>
            <strong>${escapeHtml(q.validUntil || "—")}</strong>
          </div>
          <div class="mini-meta-cell">
            <span>状态</span>
            <div>${statusBadgeHtml}</div>
          </div>
        </section>

        <section class="minimal-parties">
          <div>
            <div class="sheet-block-label">报价给（客户）</div>
            <div class="provider-title-line">${escapeHtml(q.client.name || "未填写客户名称")}</div>
            ${clientLinesHtml}
          </div>
          <div>
            <div class="sheet-block-label">服务方</div>
            <div class="provider-title-line">${escapeHtml(q.provider.name || "未填写工作室/个人")}</div>
            ${providerLinesHtml}
          </div>
        </section>

        ${tableHtml}
        ${totalsHtml}
        ${notesGridHtml}
        <div class="sheet-spacer"></div>
        ${signatureHtml}
        ${freeFooterHtml}
      `;
    } else if (q.template === "sidebar") {
      el.sheetInner.innerHTML = `
        <aside class="sidebar-col">
          ${logoHtml ? `<div class="sidebar-logo-wrap">${logoHtml}</div>` : ""}
          <div class="sidebar-title">
            <h2>${escapeHtml(q.docTitle || "报价单")}</h2>
            ${q.docSubtitle ? `<p>${escapeHtml(q.docSubtitle)}</p>` : ""}
          </div>
          <div>${statusBadgeHtml}</div>

          <div>
            <div class="sidebar-group-label">单据信息</div>
            <div class="sidebar-meta-item">
              <span>报价单号</span>
              <strong>${escapeHtml(q.quoteNumber || "—")}</strong>
            </div>
            <div class="sidebar-meta-item">
              <span>报价日期</span>
              <strong>${escapeHtml(q.issueDate || "—")}</strong>
            </div>
            <div class="sidebar-meta-item">
              <span>有效期至</span>
              <strong>${escapeHtml(q.validUntil || "—")}</strong>
            </div>
            <div class="sidebar-meta-item">
              <span>结算货币</span>
              <strong>${escapeHtml(cur)} · ${escapeHtml((CURRENCIES[cur] || CURRENCIES.CNY).label)}</strong>
            </div>
          </div>

          <div>
            <div class="sidebar-group-label">服务方</div>
            <div class="sidebar-line"><strong>${escapeHtml(q.provider.name || "未填写服务方")}</strong></div>
            ${q.provider.contact ? `<div class="sidebar-line">联系人：${escapeHtml(q.provider.contact)}</div>` : ""}
            ${q.provider.phone ? `<div class="sidebar-line">${escapeHtml(q.provider.phone)}</div>` : ""}
            ${q.provider.email ? `<div class="sidebar-line">${escapeHtml(q.provider.email)}</div>` : ""}
            ${q.provider.address ? `<div class="sidebar-line">${escapeHtml(q.provider.address)}</div>` : ""}
          </div>
        </aside>

        <div class="sidebar-main">
          <div class="sidebar-client-head">
            <div>
              <div class="sheet-block-label">报价对象 / 客户</div>
              <div class="provider-title-line">${escapeHtml(q.client.name || "未填写客户名称")}</div>
              ${clientLinesHtml}
            </div>
          </div>

          ${tableHtml}
          ${totalsHtml}
          ${notesGridHtml}
          <div class="sheet-spacer"></div>
          ${signatureHtml}
          ${freeFooterHtml}
        </div>
      `;
    } else {
      // Classic (Default)
      el.sheetInner.innerHTML = `
        <header class="classic-header">
          <div class="classic-title-group">
            <h2>${escapeHtml(q.docTitle || "报价单")}</h2>
            ${q.docSubtitle ? `<p class="classic-subtitle">${escapeHtml(q.docSubtitle)}</p>` : ""}
          </div>
          <div class="classic-brand-side">
            ${logoHtml}
            <div class="provider-title-line">${escapeHtml(q.provider.name || "未填写服务方名称")}</div>
            ${providerLinesHtml}
          </div>
        </header>

        <section class="classic-meta-parties">
          <div class="client-card-classic">
            <div class="sheet-block-label">致客户 / 报价对象</div>
            <div class="provider-title-line">${escapeHtml(q.client.name || "未填写客户名称")}</div>
            ${clientLinesHtml}
          </div>
          <div class="meta-table">
            <div class="meta-row"><span>报价单号</span><strong>${escapeHtml(q.quoteNumber || "—")}</strong></div>
            <div class="meta-row"><span>报价日期</span><strong>${escapeHtml(q.issueDate || "—")}</strong></div>
            <div class="meta-row"><span>有效期至</span><strong>${escapeHtml(q.validUntil || "—")}</strong></div>
            <div class="meta-row"><span>单据状态</span><div>${statusBadgeHtml}</div></div>
          </div>
        </section>

        ${tableHtml}
        ${totalsHtml}
        ${notesGridHtml}
        <div class="sheet-spacer"></div>
        ${signatureHtml}
        ${freeFooterHtml}
      `;
    }
  }

  // ---------- Save / Duplicate / Reopen / Delete ----------
  function canAddNewSavedQuote() {
    return state.isPro || state.savedQuotes.length < FREE_SAVE_LIMIT;
  }

  function saveCurrentQuote(forceNew = false) {
    if (!forceNew && state.activeSavedId) {
      const idx = state.savedQuotes.findIndex((q) => q.id === state.activeSavedId);
      if (idx !== -1) {
        state.savedQuotes[idx] = {
          id: state.activeSavedId,
          updatedAt: Date.now(),
          data: deepClone(state.quote),
        };
        if (safeSet(STORAGE_KEYS.saved, state.savedQuotes)) {
          state.isDirty = false;
          persistDraft();
          renderStatusChrome();
          showToast("已更新保存到浏览器本地");
        }
        return true;
      }
    }

    if (!canAddNewSavedQuote()) {
      openUpgradeModal(`免费版最多保存 ${FREE_SAVE_LIMIT} 份报价单，当前已存满。你可以删除旧报价单，或升级 Pro 解锁无限保存。`);
      return false;
    }

    const newRecord = {
      id: makeId("qt"),
      updatedAt: Date.now(),
      data: deepClone(state.quote),
    };
    state.savedQuotes.unshift(newRecord);
    state.activeSavedId = newRecord.id;
    if (safeSet(STORAGE_KEYS.saved, state.savedQuotes)) {
      state.isDirty = false;
      persistDraft();
      renderStatusChrome();
      showToast(forceNew ? "已另存为新报价单" : "已保存到浏览器本地");
      return true;
    }
    return false;
  }

  function openSavedQuoteById(id) {
    const found = state.savedQuotes.find((q) => q.id === id);
    if (!found) return;
    if (state.isDirty && !confirm("当前编辑内容有未保存的修改，确定要切换到其他报价单吗？")) {
      return;
    }
    state.quote = normalizeQuote(deepClone(found.data));
    state.activeSavedId = found.id;
    state.isDirty = false;
    persistDraft();
    syncFormFromState();
    renderAll();
    closeModal("savedModal");
    showToast("已打开报价单");
  }

  function duplicateSavedQuoteById(id) {
    const found = state.savedQuotes.find((q) => q.id === id);
    if (!found) return;
    if (!canAddNewSavedQuote()) {
      closeModal("savedModal");
      openUpgradeModal(`免费版最多保存 ${FREE_SAVE_LIMIT} 份报价单，无法继续复制。请删除旧报价或升级 Pro 无限保存。`);
      return;
    }
    const copyData = deepClone(found.data);
    copyData.quoteNumber = generateQuoteNumber();
    copyData.issueDate = formatDateOffset(0);
    copyData.status = "draft";
    if (copyData.client && copyData.client.name) {
      copyData.client.name = `${copyData.client.name}（副本）`;
    } else if (copyData.docTitle) {
      copyData.docTitle = `${copyData.docTitle}（副本）`;
    }
    const newRec = {
      id: makeId("qt"),
      updatedAt: Date.now(),
      data: copyData,
    };
    state.savedQuotes.unshift(newRec);
    safeSet(STORAGE_KEYS.saved, state.savedQuotes);
    renderSavedList();
    renderStatusChrome();
    showToast("已复制生成新草稿");
  }

  function deleteSavedQuoteById(id) {
    const found = state.savedQuotes.find((q) => q.id === id);
    if (!found) return;
    const label = found.data.client.name || found.data.quoteNumber || "该报价单";
    if (!confirm(`确定要删除「${label}」吗？删除后无法恢复。`)) return;
    state.savedQuotes = state.savedQuotes.filter((q) => q.id !== id);
    if (state.activeSavedId === id) {
      state.activeSavedId = null;
      state.isDirty = true;
      persistDraft();
    }
    safeSet(STORAGE_KEYS.saved, state.savedQuotes);
    renderSavedList();
    renderStatusChrome();
    showToast("已删除报价单");
  }

  // ---------- Saved Drawer Rendering ----------
  function renderSavedList() {
    const count = state.savedQuotes.length;
    if (state.isPro) {
      el.savedQuotaText.textContent = "Pro 专业版已激活：可无限保存本地报价单";
      el.quotaBox.classList.add("is-pro");
      el.quotaLabel.textContent = `已保存 ${count} 份（无上限）`;
      el.quotaFill.style.width = "100%";
      el.quotaFill.classList.remove("is-full");
      el.btnQuotaUpgrade.hidden = true;
    } else {
      const pct = Math.min(100, Math.round((count / FREE_SAVE_LIMIT) * 100));
      el.savedQuotaText.textContent = `免费版最多保存 ${FREE_SAVE_LIMIT} 份，数据保存在当前浏览器本地`;
      el.quotaBox.classList.remove("is-pro");
      el.quotaLabel.textContent = `已用空间：${count} / ${FREE_SAVE_LIMIT} 份`;
      el.quotaFill.style.width = `${pct}%`;
      el.quotaFill.classList.toggle("is-full", count >= FREE_SAVE_LIMIT);
      el.btnQuotaUpgrade.hidden = false;
    }

    const qText = state.drawerSearch.trim().toLowerCase();
    const filtered = state.savedQuotes.filter((rec) => {
      const st = rec.data.status || "draft";
      if (state.drawerFilter !== "all" && st !== state.drawerFilter) return false;
      if (!qText) return true;
      const haystack = [
        rec.data.docTitle,
        rec.data.quoteNumber,
        rec.data.client?.name,
        rec.data.client?.contact,
        rec.data.provider?.name,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(qText);
    });

    if (filtered.length === 0) {
      el.savedList.innerHTML = `<div class="saved-empty">${
        count === 0 ? "还没有保存任何报价单。<br/>编辑完成后点击顶部「保存报价」即可存档。" : "没有找到符合筛选条件的报价单。"
      }</div>`;
      return;
    }

    el.savedList.innerHTML = filtered
      .map((rec) => {
        const d = rec.data;
        const calc = calculateTotals(d);
        const stInfo = STATUS_MAP[d.status] || STATUS_MAP.draft;
        const title = d.client?.name || d.docTitle || "未命名报价单";
        const isCurrent = rec.id === state.activeSavedId;
        return `
          <article class="saved-card ${isCurrent ? "is-active" : ""}">
            <div class="saved-card-top">
              <div>
                <h3 class="saved-card-title">${escapeHtml(title)}${isCurrent ? " · 当前" : ""}</h3>
                <div class="saved-card-meta">
                  ${escapeHtml(d.quoteNumber || "无编号")} · ${formatRelativeTime(rec.updatedAt)}
                </div>
              </div>
              <div class="saved-card-amount">${formatMoney(calc.total, d.currency)}</div>
            </div>
            <div class="saved-card-bottom">
              <span class="sheet-status ${stInfo.cls}">${stInfo.label}</span>
              <div class="saved-card-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-saved-action="open" data-id="${escapeHtml(rec.id)}">打开</button>
                <button type="button" class="btn btn-ghost btn-sm" data-saved-action="dup" data-id="${escapeHtml(rec.id)}">复制</button>
                <button type="button" class="btn btn-ghost btn-sm danger-link" data-saved-action="del" data-id="${escapeHtml(rec.id)}">删除</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ---------- Backup Export / Import ----------
  function exportBackup() {
    const payload = {
      app: "轻报价 (QingBaojia)",
      version: 1,
      exportedAt: new Date().toISOString(),
      quotes: state.savedQuotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `轻报价备份_${formatDateOffset(0)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("已导出 JSON 备份文件");
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed.quotes;
        if (!Array.isArray(list)) throw new Error("invalid");
        const valid = list
          .filter((item) => item && item.data && typeof item.data === "object")
          .map((item) => ({
            id: makeId("qt"),
            updatedAt: item.updatedAt || Date.now(),
            data: normalizeQuote(item.data),
          }));

        if (valid.length === 0) {
          showToast("备份文件中没有可用的报价单", "warn");
          return;
        }

        const room = state.isPro ? valid.length : Math.max(0, FREE_SAVE_LIMIT - state.savedQuotes.length);
        if (!state.isPro && room === 0) {
          closeModal("savedModal");
          openUpgradeModal(`免费版已存满 ${FREE_SAVE_LIMIT} 份，请先删除旧报价或升级 Pro 后再导入备份。`);
          return;
        }
        const toAdd = valid.slice(0, room);
        state.savedQuotes = [...toAdd, ...state.savedQuotes];
        safeSet(STORAGE_KEYS.saved, state.savedQuotes);
        renderSavedList();
        renderStatusChrome();
        if (toAdd.length < valid.length) {
          showToast(`受免费版上限限制，已导入前 ${toAdd.length} 份`, "warn");
        } else {
          showToast(`成功导入 ${toAdd.length} 份报价单`);
        }
      } catch {
        showToast("无法解析备份文件，请确认选择的是 JSON 备份", "error");
      }
    };
    reader.readAsText(file);
  }

  // ---------- Modals ----------
  function openModal(id) {
    const node = document.getElementById(id);
    if (node) node.hidden = false;
  }

  function closeModal(id) {
    const node = document.getElementById(id);
    if (node) node.hidden = true;
  }

  function openUpgradeModal(reasonText) {
    el.upgradeReasonText.textContent =
      reasonText || "去掉水印、无限保存多份客户报价，让每次报价都显得更专业可靠。";
    el.checkoutNotice.hidden = true;
    if (el.redeemFeedback) el.redeemFeedback.hidden = true;
    renderStatusChrome();
    openModal("upgradeModal");
  }

  // ---------- Clipboard, Share, Feedback & SHA-256 Redemption ----------
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function buildShareUrl() {
    try {
      const url = new URL(window.location.href);
      if (url.protocol === "http:" || url.protocol === "https:") {
        url.searchParams.set("utm_source", "share");
        url.searchParams.set("utm_medium", "copy");
        url.searchParams.set("utm_campaign", "referral");
        return url.toString();
      }
    } catch {}
    return window.location.href;
  }

  async function shareApp() {
    const shareUrl = buildShareUrl();
    const msg = `推荐一个免注册、纯本地的「轻报价」自由职业者报价单生成器：填完项目明细实时生成 A4 报价单，自动算折扣税率和大写金额，一键导出 PDF。
体验链接：${shareUrl}`;
    const ok = await copyText(msg);
    if (ok) {
      showToast("已复制推广文案与专属链接，直接粘贴发给朋友吧");
    } else {
      window.prompt("请手动复制以下推广文案：", msg);
    }
  }

  function openFeedback() {
    if (PAYMENT_LINKS.feedbackUrl) {
      window.open(PAYMENT_LINKS.feedbackUrl, "_blank", "noopener,noreferrer");
      return;
    }
    showToast("反馈表单即将接入；如需建议，可点右上角升级弹窗复制咨询文案", "warn");
  }

  function handlePlanClick(planType) {
    const link = PAYMENT_LINKS[planType];
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }
    el.checkoutNotice.hidden = false;
    el.checkoutNotice.dataset.selectedPlan = planType;
    el.checkoutNotice.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function copyConsultMessage() {
    const selected = el.checkoutNotice.dataset.selectedPlan;
    const planLabel = selected === "yearly" ? "Pro 年付版（¥19/年）" : "Pro 永久买断版（¥39）";
    const msg = `你好，我想登记「轻报价」早鸟 ${planLabel}，麻烦发我付款方式或 Pro 兑换码，谢谢！`;
    const ok = await copyText(msg);
    if (ok) {
      showToast("已复制早鸟咨询文案");
    } else {
      window.prompt("请手动复制以下早鸟咨询文案：", msg);
    }
  }

  // Pure-JS SHA-256 fallback (for file:// or non-secure contexts)
  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function sha256Hex(input) {
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
      try {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch {}
    }
    return sha256Fallback(unescape(encodeURIComponent(input)));
  }

  async function expectedActivation(deviceCode) {
    const digest = await sha256Hex(deviceCode + ":" + ACT_PARTS.join(""));
    return digest.slice(0, 16).toUpperCase().replace(/(.{4})(?=.)/g, "$1-");
  }

  async function handleActivationSubmit(e) {
    e.preventDefault();
    const input = document.getElementById("activationCodeInput");
    const fb = document.getElementById("activationFeedback");
    const normalized = input.value.trim().toUpperCase().replace(/\s+/g, "");
    fb.hidden = false;
    if (!normalized) {
      fb.className = "redeem-feedback is-error";
      fb.textContent = "请先输入激活码（购买后把上方设备码发给店主即可获得）";
      return;
    }
    const expected = await expectedActivation(state.deviceCode);
    if (normalized !== expected) {
      fb.className = "redeem-feedback is-error";
      fb.textContent = "激活码与本机设备码不匹配，请确认设备码报对、激活码没抄错。";
      return;
    }
    const act = { deviceCode: state.deviceCode, code: normalized, redeemedAt: Date.now() };
    safeSet(STORAGE_KEYS.activation, act);
    state.isPro = true; state.proSource = "activation"; state.licenseInfo = act;
    fb.className = "redeem-feedback is-success";
    fb.textContent = "激活成功！本机已永久解锁 Pro，刷新页面仍有效。";
    input.value = "";
    renderAll();
    showToast("Pro 专业版激活成功");
  }

  async function handleRedeemSubmit(e) {
    e.preventDefault();
    const normalized = el.redeemCodeInput.value.trim().toUpperCase().replace(/\s+/g, "");
    el.redeemFeedback.hidden = false;

    if (!normalized) {
      el.redeemFeedback.className = "redeem-feedback is-error";
      el.redeemFeedback.textContent = "请先输入兑换码（格式如 QBJ-XXXX-XXXX-XXXX）";
      return;
    }

    const digest = await sha256Hex(normalized);
    if (!PRO_CODE_HASHES.has(digest)) {
      el.redeemFeedback.className = "redeem-feedback is-error";
      el.redeemFeedback.textContent = "兑换码无效，请检查是否输入有误（注意字母与数字区分）。";
      return;
    }

    const license = {
      unlocked: true,
      codeHash: digest,
      redeemedAt: Date.now(),
    };
    state.isPro = true;
    state.proSource = "license";
    state.licenseInfo = license;
    safeSet(STORAGE_KEYS.license, license);

    el.redeemFeedback.className = "redeem-feedback is-success";
    el.redeemFeedback.textContent = "兑换成功！已永久解锁 Pro（去水印、无限保存、侧栏质感模板），刷新页面仍有效。";
    el.redeemCodeInput.value = "";
    renderAll();
    if (!el.savedModal.hidden) renderSavedList();
    showToast("Pro 专业版解锁成功");
  }

  // ---------- Print / Export PDF ----------
  function printQuote() {
    const clientPart = (state.quote.client.name || "客户").replace(/[\\/:*?"<>|]/g, "").slice(0, 18);
    const numPart = (state.quote.quoteNumber || "报价单").replace(/[\\/:*?"<>|]/g, "");
    document.title = `报价单_${clientPart}_${numPart}`;

    const restore = () => {
      document.title = DEFAULT_TITLE;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    // Fallback restore for browsers that don't always fire afterprint
    setTimeout(restore, 2000);
  }

  // ---------- Logo Compression ----------
  function handleLogoUpload(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("请选择 PNG / JPG / WebP / SVG 图片", "warn");
      return;
    }

    if (file.type === "image/svg+xml") {
      if (file.size > 150 * 1024) {
        showToast("SVG 文件过大，请控制在 150KB 以内", "warn");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.quote.provider.logo = String(reader.result);
        renderLogoBox();
        markDirty();
        renderAll();
        showToast("Logo 已更新");
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 420;
        const maxH = 180;
        let w = img.width;
        let h = img.height;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        state.quote.provider.logo = canvas.toDataURL("image/png", 0.9);
        renderLogoBox();
        markDirty();
        renderAll();
        showToast("Logo 已上传并保存在本地");
      };
      img.onerror = () => showToast("图片读取失败，请更换文件", "error");
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  // ---------- Bind Events ----------
  function bindEvents() {
    // Simple text/select bindings
    const topBindings = [
      ["docTitle", "docTitle"],
      ["docSubtitle", "docSubtitle"],
      ["quoteNumber", "quoteNumber"],
      ["quoteStatus", "status"],
      ["issueDate", "issueDate"],
      ["validUntil", "validUntil"],
      ["currency", "currency"],
      ["paymentInfo", "paymentInfo"],
      ["notes", "notes"],
    ];
    topBindings.forEach(([id, key]) => {
      el[id].addEventListener("input", () => {
        state.quote[key] = el[id].value;
        if (key === "currency") {
          updateDiscountControlState();
          renderItemsEditor();
        }
        markDirty();
        renderAll();
      });
    });

    const providerBindings = [
      ["providerName", "name"],
      ["providerContact", "contact"],
      ["providerPhone", "phone"],
      ["providerEmail", "email"],
      ["providerAddress", "address"],
    ];
    providerBindings.forEach(([id, key]) => {
      el[id].addEventListener("input", () => {
        state.quote.provider[key] = el[id].value;
        markDirty();
        renderAll();
      });
    });

    const clientBindings = [
      ["clientName", "name"],
      ["clientContact", "contact"],
      ["clientPhone", "phone"],
      ["clientEmail", "email"],
      ["clientAddress", "address"],
    ];
    clientBindings.forEach(([id, key]) => {
      el[id].addEventListener("input", () => {
        state.quote.client[key] = el[id].value;
        markDirty();
        renderAll();
      });
    });

    // Generate quote number
    document.getElementById("btnGenNumber").addEventListener("click", () => {
      state.quote.quoteNumber = generateQuoteNumber();
      el.quoteNumber.value = state.quote.quoteNumber;
      markDirty();
      renderAll();
    });

    // Presets
    document.querySelectorAll(".preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        const preset = buildPresets()[key];
        if (!preset) return;
        const keepLogo = state.quote.provider.logo;
        state.quote = normalizeQuote(preset);
        if (keepLogo) state.quote.provider.logo = keepLogo;
        state.activeSavedId = null;
        state.isDirty = true;
        persistDraft();
        syncFormFromState();
        renderAll();
        showToast(`已套用「${btn.textContent}」示例模板`);
      });
    });

    // Theme Swatches
    document.querySelectorAll(".color-swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quote.themeColor = btn.dataset.color;
        markDirty();
        renderAll();
      });
    });

    // Template Switcher
    document.querySelectorAll(".tpl-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tpl = btn.dataset.template;
        if (tpl === "sidebar" && !state.isPro) {
          openUpgradeModal("「侧栏质感」排版属于 Pro 专业版专属模板，购买或输入兑换码即可立即解锁。");
          return;
        }
        state.quote.template = tpl;
        markDirty();
        renderAll();
      });
    });

    // Logo upload & remove
    el.logoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      handleLogoUpload(file);
      e.target.value = "";
    });
    el.btnRemoveLogo.addEventListener("click", () => {
      state.quote.provider.logo = "";
      renderLogoBox();
      markDirty();
      renderAll();
      showToast("已移除 Logo");
    });

    // Discount & Tax
    el.discountType.addEventListener("change", () => {
      state.quote.discountType = el.discountType.value;
      if (state.quote.discountType === "none") {
        state.quote.discountValue = 0;
        el.discountValue.value = "";
      }
      updateDiscountControlState();
      markDirty();
      renderAll();
    });
    el.discountValue.addEventListener("input", () => {
      state.quote.discountValue = el.discountValue.value === "" ? 0 : Number(el.discountValue.value);
      markDirty();
      renderAll();
    });
    el.taxRate.addEventListener("input", () => {
      state.quote.taxRate = el.taxRate.value === "" ? 0 : Number(el.taxRate.value);
      markDirty();
      renderAll();
    });
    document.querySelectorAll(".tax-chips .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.dataset.tax);
        state.quote.taxRate = val;
        el.taxRate.value = String(val);
        markDirty();
        renderAll();
      });
    });
    el.showUppercase.addEventListener("change", () => {
      state.quote.showUppercase = el.showUppercase.checked;
      markDirty();
      renderAll();
    });
    el.showSignature.addEventListener("change", () => {
      state.quote.showSignature = el.showSignature.checked;
      markDirty();
      renderAll();
    });

    // Quick note snippets
    document.querySelectorAll("[data-snippet]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.dataset.snippet;
        const current = el.notes.value.trim();
        el.notes.value = current ? `${current}\n${text}` : text;
        state.quote.notes = el.notes.value;
        markDirty();
        renderAll();
      });
    });

    // Line items add
    el.btnAddItem.addEventListener("click", () => {
      state.quote.items.push({
        id: makeId("it"),
        name: "",
        desc: "",
        qty: 1,
        unit: "项",
        price: 0,
      });
      renderItemsEditor();
      markDirty();
      renderAll();
      const inputs = el.itemsEditorList.querySelectorAll('input[data-field="name"]');
      if (inputs.length) inputs[inputs.length - 1].focus();
    });

    // Line items delegated input
    el.itemsEditorList.addEventListener("input", (e) => {
      const target = e.target;
      const field = target.dataset.field;
      if (!field) return;
      const idx = Number(target.dataset.idx);
      const item = state.quote.items[idx];
      if (!item) return;

      if (field === "qty" || field === "price") {
        item[field] = target.value === "" ? "" : Number(target.value);
      } else {
        item[field] = target.value;
      }

      const lineTotal = roundMoney((Number(item.qty) || 0) * (Number(item.price) || 0));
      const pill = el.itemsEditorList.querySelector(`[data-subtotal-for="${item.id}"]`);
      if (pill) pill.textContent = formatMoney(lineTotal, state.quote.currency);

      markDirty();
      renderAll();
    });

    // Line items delegated buttons
    el.itemsEditorList.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const idx = Number(btn.dataset.idx);
      const items = state.quote.items;
      if (idx < 0 || idx >= items.length) return;

      if (action === "del") {
        items.splice(idx, 1);
      } else if (action === "dup") {
        items.splice(idx + 1, 0, { ...deepClone(items[idx]), id: makeId("it") });
      } else if (action === "up" && idx > 0) {
        [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]];
      } else if (action === "down" && idx < items.length - 1) {
        [items[idx], items[idx + 1]] = [items[idx + 1], items[idx]];
      }
      renderItemsEditor();
      markDirty();
      renderAll();
    });

    // Header & Editor Actions
    document.getElementById("btnSaveQuote").addEventListener("click", () => saveCurrentQuote(false));
    document.getElementById("mobileSaveBtn").addEventListener("click", () => saveCurrentQuote(false));
    document.getElementById("btnSaveAsNew").addEventListener("click", () => saveCurrentQuote(true));
    document.getElementById("btnNewBlank").addEventListener("click", () => {
      if (state.isDirty && !confirm("当前内容尚未保存，确定清空并新建一份空白报价单吗？")) return;
      const keepProvider = deepClone(state.quote.provider);
      state.quote = createBlankQuote();
      state.quote.provider = keepProvider;
      state.activeSavedId = null;
      state.isDirty = false;
      persistDraft();
      syncFormFromState();
      renderAll();
      showToast("已新建空白报价单（保留您的服务方信息）");
    });

    document.getElementById("btnPrintQuote").addEventListener("click", printQuote);
    document.getElementById("btnPrintToolbar").addEventListener("click", printQuote);
    document.getElementById("mobilePrintBtn").addEventListener("click", printQuote);

    // Saved Drawer
    document.getElementById("btnOpenSaved").addEventListener("click", () => {
      renderSavedList();
      openModal("savedModal");
    });
    document.getElementById("btnQuotaUpgrade").addEventListener("click", () => {
      closeModal("savedModal");
      openUpgradeModal();
    });
    el.savedSearchInput.addEventListener("input", () => {
      state.drawerSearch = el.savedSearchInput.value;
      renderSavedList();
    });
    document.querySelectorAll(".status-filter-row .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".status-filter-row .chip-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.drawerFilter = btn.dataset.filter;
        renderSavedList();
      });
    });
    el.savedList.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-saved-action]");
      if (!btn) return;
      const action = btn.dataset.savedAction;
      const id = btn.dataset.id;
      if (action === "open") openSavedQuoteById(id);
      if (action === "dup") duplicateSavedQuoteById(id);
      if (action === "del") deleteSavedQuoteById(id);
    });
    document.getElementById("btnExportBackup").addEventListener("click", exportBackup);
    el.importBackupInput.addEventListener("change", (e) => {
      importBackup(e.target.files?.[0]);
      e.target.value = "";
    });
    document.getElementById("btnDrawerNewQuote").addEventListener("click", () => {
      if (saveCurrentQuote(true)) renderSavedList();
    });

    // Share & Feedback
    document.getElementById("btnShareApp").addEventListener("click", shareApp);
    document.getElementById("btnShareFooter").addEventListener("click", shareApp);
    document.getElementById("btnFeedback").addEventListener("click", openFeedback);

    // Upgrade Modal & Redemption
    document.getElementById("btnOpenUpgrade").addEventListener("click", () => openUpgradeModal());
    el.headerPlanBadge.addEventListener("click", () => openUpgradeModal());
    el.btnBuyLifetime.addEventListener("click", () => handlePlanClick("lifetime"));
    el.btnBuyYearly.addEventListener("click", () => handlePlanClick("yearly"));
    el.btnCopyConsult.addEventListener("click", copyConsultMessage);
    el.redeemForm.addEventListener("submit", handleRedeemSubmit);
    const actForm = document.getElementById("activationForm");
    if (actForm) actForm.addEventListener("submit", handleActivationSubmit);

    // Close modals
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    // Mobile Tabs
    document.querySelectorAll(".mobile-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".mobile-tab").forEach((t) => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        el.workspace.dataset.mobileView = tab.dataset.view;
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("savedModal");
        closeModal("upgradeModal");
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrentQuote(false);
      }
    });
  }

  // ---------- Bootstrap ----------
  initData();
  syncFormFromState();
  bindEvents();
  renderAll();
})();
