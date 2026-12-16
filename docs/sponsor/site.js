(function () {
  const config = window.SITE_CONFIG || {};

  const linkMap = {
    github: config.github,
    issues: config.issues,
    bilibili: config.bilibili && config.bilibili.url,
    afdian: config.afdian
  };

  document.querySelectorAll("[data-link]").forEach((element) => {
    const url = linkMap[element.dataset.link];
    if (!url) return;
    element.href = url;
    if (/^https?:\/\//i.test(url)) {
      element.target = "_blank";
      element.rel = "noopener noreferrer";
    }
  });

  const bilibiliName = (config.bilibili && config.bilibili.name) || "B站账号（待填写）";
  document.querySelectorAll("[data-bilibili-name]").forEach((element) => {
    element.textContent = bilibiliName;
  });

  const voices = {
    dsh: {
      name: "DSH 原生",
      quote: "不演，直接答。不加修饰，保持 Harness 本来的口吻。",
      accent: "#b6c8d0"
    },
    fish: {
      name: "鱼八股",
      quote: "行。这话我认：不是不想开始，是今天还没舍得收尾。",
      accent: "#6dd4b6"
    },
    doubao: {
      name: "豆包",
      quote: "我太懂你这种感觉了，真的；我直接给你最直白的结论。",
      accent: "#ffa46f"
    },
    claude: {
      name: "Claude",
      quote: "更准确地说，这一点很重要：你需要的不是再听一遍道理，而是一个停下来的动作。",
      accent: "#d7bd8d"
    },
    gpt: {
      name: "GPT",
      quote: "当然可以。先叠个甲，以下只是一般性建议，具体还得看你的实际情况。",
      accent: "#a6c1ff"
    },
    gemini: {
      name: "Gemini · 极其猫",
      quote: "这极其重要，也极其清楚喵。问题已经被拿起来看过了，下一步别绕路。",
      accent: "#8bd8f5"
    },
    grok: {
      name: "Grok",
      quote: "兄弟，直说吧：你不是不困，你只是舍不得今天。",
      accent: "#ff826f"
    }
  };

  const demo = document.querySelector(".demo");
  const demoVoice = document.getElementById("demoVoice");
  const demoQuote = document.getElementById("demoQuote");
  const tabs = Array.from(document.querySelectorAll(".style-pill"));

  function selectVoice(styleId) {
    const voice = voices[styleId];
    if (!voice || !demo || !demoVoice || !demoQuote) return;

    demo.style.setProperty("--stage-accent", voice.accent);
    demoVoice.textContent = voice.name;
    demoQuote.textContent = voice.quote;

    tabs.forEach((tab) => {
      const active = tab.dataset.style === styleId;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectVoice(tab.dataset.style));
  });

  selectVoice("gemini");

  const qrDialog = document.getElementById("wechatQrDialog");
  const qrImage = document.getElementById("wechatQrImage");
  const qrPlaceholder = document.getElementById("wechatQrPlaceholder");
  let lastFocused = null;

  if (qrImage && qrPlaceholder && config.wechatQr) {
    qrImage.hidden = false;
    qrPlaceholder.hidden = true;
    qrImage.addEventListener("error", () => {
      qrImage.hidden = true;
      qrImage.removeAttribute("src");
      qrPlaceholder.hidden = false;
    });
    qrImage.src = config.wechatQr;
  }

  function openQr() {
    if (!qrDialog) return;
    lastFocused = document.activeElement;
    qrDialog.hidden = false;
    document.body.classList.add("modal-open");
    const closeButton = qrDialog.querySelector(".qr-close");
    if (closeButton) closeButton.focus();
  }

  function closeQr() {
    if (!qrDialog) return;
    qrDialog.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  document.querySelectorAll("[data-open-qr]").forEach((button) => {
    button.addEventListener("click", openQr);
  });

  document.querySelectorAll("[data-close-qr]").forEach((button) => {
    button.addEventListener("click", closeQr);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && qrDialog && !qrDialog.hidden) closeQr();
  });
})();
