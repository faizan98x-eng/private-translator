// Private Translator, made by faizan98x
// https://github.com/faizan98x-eng/private-translator
//
// PRIVACY: this file makes no network requests. Translation is done by Chrome's
// built-in Translator and LanguageDetector, on this computer. Your text is never
// saved. Only your language choices and the bubble's place on the screen are
// saved, on this computer.
//
// It never sends a message. You always press Send yourself.
//
// It starts by itself on WhatsApp Web and Telegram Web, where it shows your
// language under messages written in other languages.
// On any other site it starts only when you click its toolbar icon. There it
// translates text you select, and text you type.

(() => {
  "use strict";

  // Already on this page? Then the toolbar icon just shows or hides the bubble.
  if (globalThis.privateTranslatorToggle) return globalThis.privateTranslatorToggle();

  // ---------- 1. SETTINGS ----------

  // Where things are on each chat app's page.
  // If an app changes its layout, this is the first place to fix.
  const CHAT_APPS = {
    "web.whatsapp.com": {
      chat: "#main",
      chatName: ["#main header [data-testid='conversation-info-header-chat-title']",
        "#main header span[dir='auto']"], // tried in this order
      messageBox: "#main footer [contenteditable='true'], #main [contenteditable='true'][role='textbox']",
      message: "#main [data-id], #main .message-in, #main .message-out, #main [data-pre-plain-text^='[']",
      messageText: ".selectable-text, [data-testid='selectable-text']",
      bubble: "[data-pre-plain-text^='[']",
      notAMessage: "[data-testid='system_message']", // such as the encryption notice
      quote: "[role='button'], .quoted-mention, [data-testid*='quoted']",
      ignore: ".wt-note", // text that is not part of a message
      // Signs that show who sent a message:
      fromThem: ".message-in, [data-id^='false_'], [data-testid='tail-in'], [data-icon='tail-in']",
      fromMe: ".message-out, [data-id^='true_'], [data-testid='tail-out'], [data-icon='tail-out'], " +
        "[data-icon^='msg-check'], [data-icon^='msg-dblcheck'], [data-icon^='msg-time'], " +
        "[data-testid^='msg-check'], [data-testid^='msg-dblcheck'], [data-testid^='msg-time']",
    },
    // Telegram has two web versions. In each line: first version K, then version A.
    "web.telegram.org": {
      chat: ".chat.active, #MiddleColumn",
      messageBox: ".chat.active .chat-input .input-message-input[contenteditable='true'], " +
        "#MiddleColumn #editable-message-text[contenteditable='true']",
      message: ".chat.active .bubble[data-mid]:not(.service), #MiddleColumn .Message[data-message-id]",
      messageText: ".message, .text-content",
      bubble: ".message, .text-content",
      notAMessage: ".service-msg",
      quote: ".reply, .webpage, .EmbeddedMessage, .WebPage",
      ignore: ".wt-note, .time, .reactions, .reply, .webpage, .code-header, .document, .audio, " +
        ".MessageMeta, .Reactions, .FactCheck",
      fromThem: ".is-in, .Message:not(.own)",
      fromMe: ".is-out, .own",
    },
  };
  const PAGE = CHAT_APPS[location.hostname];
  const ON_CHAT_APP = Boolean(PAGE);

  // Languages Chrome's translator supports. Malay is not one of them yet.
  const LANGUAGES = {
    // Most used first:
    en: "English", ar: "Arabic", zh: "Chinese (Simplified)", "zh-Hant": "Chinese (Traditional)",
    // The rest, A to Z:
    bn: "Bengali", bg: "Bulgarian", hr: "Croatian", cs: "Czech", da: "Danish",
    nl: "Dutch", fi: "Finnish", fr: "French", de: "German", el: "Greek",
    he: "Hebrew", hi: "Hindi", hu: "Hungarian", id: "Indonesian", it: "Italian",
    ja: "Japanese", kn: "Kannada", ko: "Korean", lt: "Lithuanian", mr: "Marathi",
    no: "Norwegian", pl: "Polish", pt: "Portuguese", ro: "Romanian", ru: "Russian",
    sk: "Slovak", sl: "Slovenian", es: "Spanish", sv: "Swedish", ta: "Tamil",
    te: "Telugu", th: "Thai", tr: "Turkish", uk: "Ukrainian", vi: "Vietnamese",
  };

  // Languages not written in Latin (a-z) letters.
  const NOT_LATIN = ["ar", "bn", "bg", "zh", "zh-Hant", "el", "he", "hi", "ja",
    "kn", "ko", "mr", "ru", "ta", "te", "th", "uk"];

  const SURE = 0.7;                  // how sure (0 to 1) language detection must be
  const UNSUPPORTED = "unsupported"; // a language Chrome cannot translate
  const NEEDS_CLICK = "needs-click"; // Chrome wants a click before downloading

  // ---------- 2. READING THE PAGE ----------

  // Text of an element, keeping line breaks and emoji (chat apps may use pictures
  // for emoji). Leaves out the time and anything this extension added.
  function textOf(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.data.replace(/[\u200b\ufeff]/g, "");
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    if (node.matches(PAGE.ignore)) return "";
    if (node.tagName === "BR") return "\n";
    if (node.tagName === "IMG") return node.alt || "";
    const text = [...node.childNodes].map(textOf).join("");
    if (node.tagName !== "P") return text;
    return text.replace(/\n$/, "") + (node.nextElementSibling ? "\n" : "");
  }

  // The text box you last clicked in (used outside chat apps). Only ordinary text
  // boxes count, so password and email fields are never touched.
  let lastBox = null;
  function rememberBox(element) {
    const ordinary = element?.isContentEditable || element?.tagName === "TEXTAREA" ||
      (element?.tagName === "INPUT" && ["text", "search"].includes(element.type));
    if (ordinary) lastBox = element;
  }

  function findMessageBox() {
    if (ON_CHAT_APP) return document.querySelector(PAGE.messageBox);
    return lastBox?.isConnected ? lastBox : null;
  }

  // What is typed in a text box.
  function readBox(box) {
    if ("value" in box) return box.value.trim();
    return (ON_CHAT_APP ? textOf(box) : box.innerText).trim();
  }

  // Text you highlighted on the page to read, not text inside a text box.
  function selectedText() {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return "";
    const selection = getSelection();
    const start = selection.anchorNode;
    const element = start?.nodeType === Node.TEXT_NODE ? start.parentElement : start;
    if (element?.isContentEditable || float.contains(element)) return "";
    return selection.toString().trim();
  }

  // On other sites the whole site counts as one "chat".
  function findChatName() {
    if (!ON_CHAT_APP) return "site:" + location.hostname;
    // Telegram puts the open chat's number or name at the end of the page address.
    if (!PAGE.chatName) return location.hash.length > 1 ? "telegram:" + location.hash.split("?")[0] : "";
    for (const place of PAGE.chatName) {
      const element = document.querySelector(place);
      if (element) return textOf(element).trim();
    }
    return "";
  }

  // Every message on screen, newest first. Skips parts inside another message.
  function findMessages() {
    return [...document.querySelectorAll(PAGE.message)]
      .filter((message) => !message.parentElement.closest(PAGE.message))
      .filter((message) => !message.querySelector(PAGE.notAMessage))
      .reverse();
  }

  // The part of a message holding its text, ignoring a quoted earlier message.
  function findMessageText(message) {
    const parts = [...message.querySelectorAll(PAGE.messageText)]
      .filter((part) => !part.parentElement.closest(PAGE.messageText));
    const notQuoted = parts.find((part) => {
      const quote = part.closest(PAGE.quote);
      return !(quote && message.contains(quote));
    });
    // The quote comes first, so if unsure, the last part is the real message.
    return notQuoted ?? parts.at(-1) ?? message.querySelector(PAGE.bubble);
  }

  // Did the other person send this message? WhatsApp no longer labels this, so look
  // for signs first, then at which side of the chat the bubble is on.
  function isFromThem(message, element) {
    const has = (signs) => message.matches(signs) || message.querySelector(signs) !== null;
    if (has(PAGE.fromMe)) return false;
    if (has(PAGE.fromThem)) return true;
    const bubble = (element.closest(PAGE.bubble) ?? element).getBoundingClientRect();
    const panel = document.querySelector(PAGE.chat).getBoundingClientRect();
    const closerToLeft = bubble.left - panel.left < panel.right - bubble.right;
    // In a right-to-left page (such as Arabic menus) the sides are swapped.
    return closerToLeft === (getComputedStyle(document.documentElement).direction !== "rtl");
  }

  // ---------- 3. SAVED LANGUAGE CHOICES ----------

  // The language you read and write. The same for every chat and site.
  let mine = "en";
  async function loadMine() {
    const saved = (await chrome.storage.local.get("mine")).mine;
    if (LANGUAGES[saved]) mine = saved;
  }

  // A language only counts as "theirs" if it is not your own.
  const notMine = (code) => (code === mine ? "" : code);

  // Current chat.
  // "choice":   language you picked for their messages, "" = detect it.
  // "reply":    language you picked for your own messages, "" = same as theirs.
  // "detected": language worked out from their messages.
  let chat = { name: "", key: "", choice: "", reply: "", detected: "" };

  // Turns the chat name into a scrambled code, so no names are saved. "salt" is
  // a random value made once on this computer.
  async function makeKey(name) {
    let { salt } = await chrome.storage.local.get("salt");
    if (!salt) {
      salt = crypto.randomUUID();
      await chrome.storage.local.set({ salt });
    }
    const bytes = new TextEncoder().encode(salt + name);
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    return "chat:" + [...hash].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  const storagePlace = (key, setting) => (setting === "reply" ? key + ":reply" : key);

  // The language your own messages are translated into.
  const replyLanguage = () =>
    notMine(chat.reply) || notMine(chat.choice) || notMine(chat.detected);

  // Notices when you open another chat, and loads your choice for it.
  async function updateChat() {
    const name = findChatName();
    if (name === chat.name) return;
    const next = { name, key: "", choice: "", reply: "", detected: "" };
    if (name) {
      next.key = await makeKey(name);
      for (const setting of ["choice", "reply"]) {
        const place = storagePlace(next.key, setting);
        const saved = (await chrome.storage.local.get(place))[place];
        if (LANGUAGES[saved]) next[setting] = saved;
      }
    }
    chat = next;
    setStatus("");
  }

  // "setting" is "choice" (their messages) or "reply" (my messages).
  async function saveChoice(setting, language) {
    chat[setting] = language;
    if (!chat.key) return;
    const place = storagePlace(chat.key, setting);
    if (language) await chrome.storage.local.set({ [place]: language });
    else await chrome.storage.local.remove(place);
  }

  // ---------- 4. CHROME'S ON-DEVICE TRANSLATOR ----------

  const tools = new Map();    // translators already open, for reuse
  const waiting = new Map();  // tools that need one click from you: name -> start

  // Opens a detector or translator. Chrome may insist on a click first if it
  // has to download a language pack.
  async function openTool(name, api, options) {
    if (tools.has(name)) return tools.get(name);
    const state = await api.availability(options);
    if (state === "unavailable") throw new Error("Chrome cannot do this: " + name);
    if (state !== "available" && !navigator.userActivation.isActive) {
      waiting.set(name, () => openTool(name, api, options));
      throw new Error(NEEDS_CLICK);
    }
    const opening = api.create({
      ...options,
      monitor(m) {
        m.addEventListener("downloadprogress", (event) => {
          if (event.loaded < 1) setStatus(`Downloading ${name}: ${Math.round(event.loaded * 100)}%`);
        });
      },
    });
    tools.set(name, opening);
    try {
      const tool = await opening;
      waiting.delete(name);
      return tool;
    } catch (error) {
      tools.delete(name); // so it can be tried again
      throw error;
    }
  }

  // Best guess at a text's language: { language, sure }.
  async function detect(text) {
    const detector = await openTool("language detection", LanguageDetector);
    const [best] = await detector.detect(text);
    return { language: best?.detectedLanguage ?? "", sure: best?.confidence ?? 0 };
  }

  // Translates line by line, so line breaks stay where they were.
  async function translate(text, from, to) {
    const translator = await openTool(
      `${LANGUAGES[from]} to ${LANGUAGES[to]}`,
      Translator, { sourceLanguage: from, targetLanguage: to });
    const lines = [];
    for (const line of text.split("\n")) {
      lines.push(line.trim() ? await translator.translate(line) : "");
    }
    return lines.join("\n");
  }

  // ---------- 5. MESSAGES IN THE CHAT ----------

  // What we know about each message on screen. Memory only, never saved.
  const known = new WeakMap(); // message -> { text, guess, shown, note }

  // Which language to translate a message from. "" means leave it alone.
  function chooseSource(text, guess) {
    const sure = guess.sure >= SURE;
    if (sure && guess.language === mine) return "";
    if (sure && LANGUAGES[guess.language]) return guess.language;
    if (sure && !chat.choice) return text.length >= 20 ? UNSUPPORTED : "";
    // Not sure (often a short message): use the chat's language.
    const language = notMine(chat.choice) || notMine(chat.detected);
    const onlyLatin = !/[^\p{Script=Latin}\P{L}]/u.test(text);
    if (onlyLatin && NOT_LATIN.includes(language)) return ""; // such as "ok"
    const noLatin = !/\p{Script=Latin}/u.test(text);
    if (noLatin && !NOT_LATIN.includes(language)) return ""; // the reverse
    return language;
  }

  // Their main language, judged from all their messages on screen.
  function mainLanguage(messages) {
    const score = {};
    for (const { text, guess } of messages) {
      if (guess.sure < SURE || !LANGUAGES[guess.language] || guess.language === mine) continue;
      score[guess.language] = (score[guess.language] ?? 0) + guess.sure * Math.min(text.length, 50);
    }
    return Object.keys(score).sort((a, b) => score[b] - score[a])[0] ?? "";
  }

  // Which language one of your own messages is in. When unsure, it only trusts the
  // alphabet, so your short messages in your own language are left alone.
  function chooseOwnSource(text, guess) {
    if (guess.sure >= SURE) return guess.language !== mine && LANGUAGES[guess.language] ? guess.language : "";
    const language = replyLanguage();
    return NOT_LATIN.includes(language) && !/\p{Script=Latin}/u.test(text) ? language : "";
  }

  async function translateMessages() {
    // First work out the language of each message, newest first.
    const found = [];
    const messages = findMessages();
    for (const message of messages) {
      const element = findMessageText(message);
      const text = element ? textOf(element).trim() : "";
      if (!/\p{L}/u.test(text)) continue; // no letters, only emoji or numbers
      let info = known.get(message);
      if (info?.text !== text) {
        info?.note?.remove();
        const fromThem = isFromThem(message, element);
        const guess = await detect(text);
        info = { text, fromThem, guess, shown: "", note: null };
        known.set(message, info);
      }
      found.push({ ...info, info, element });
    }
    const theirs = found.filter(({ fromThem }) => fromThem);
    chat.detected = mainLanguage(theirs);
    updateFloat();

    // Then add the translation under each one. Your own sent messages get one too,
    // so you can still read what you said.
    for (const { info, element, text, guess, fromThem } of found) {
      const source = fromThem ? chooseSource(text, guess) : chooseOwnSource(text, guess);
      const target = mine;
      const result = source && `${source} to ${target}`;
      if (info.shown === result && (!info.note || info.note.isConnected)) continue;
      info.note?.remove();
      info.note = null;
      let translated = "";
      if (source === UNSUPPORTED) {
        translated = "(Chrome cannot translate this language yet)";
      } else if (source) {
        try {
          translated = await translate(text, source, target);
        } catch (error) {
          if (error.message === NEEDS_CLICK) continue; // a "Turn on" button appears
          translated = "(Could not translate this message)";
        }
      }
      info.shown = result;
      if (!translated || translated.trim() === text) continue;
      info.note = document.createElement("div");
      info.note.className = "wt-note";
      info.note.dir = "auto";
      info.note.textContent = translated;
      element.after(info.note);
    }

    // Shown at the bottom of the settings, to help find problems.
    const translated = theirs.filter(({ info }) => info.note).length;
    setLabel(counts, `On screen: ${messages.length} messages, ` +
      `${theirs.length} from them, ${translated} translated`);
  }

  // ---------- 6. THE FLOATING BUBBLE AND ITS SETTINGS ----------

  const make = (tag, className) => {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  };

  const float = make("div", "wt-float");               // holds everything below
  const bubbles = make("div", "wt-bubbles");           // the part you can drag
  const translateButton = make("button", "wt-main");
  const settingsButton = make("button", "wt-gear");
  const popups = make("div", "wt-popups");             // opens beside the bubble
  const status = make("div", "wt-status");             // short messages to you
  const allowButton = make("button", "wt-allow");      // shown when Chrome needs a click
  const settings = make("div", "wt-settings");
  const tabs = make("div", "wt-tabs");                 // "My messages" / "Their messages"
  const mineButton = make("button", "wt-mine");        // opens the "My language" list
  const lists = {
    reply: make("div", "wt-list"), choice: make("div", "wt-list"), mine: make("div", "wt-list"),
  };

  const counts = make("div", "wt-counts");             // how many messages were found

  status.dir = "auto";
  status.hidden = true;
  settings.hidden = true;
  translateButton.textContent = "文A";
  translateButton.title = "Translate selected text, or what I typed (does not send). Drag to move.";
  translateButton.setAttribute("aria-label", "Translate");
  settingsButton.textContent = "⚙";
  settingsButton.title = `Languages for this ${ON_CHAT_APP ? "chat" : "site"}`;
  settingsButton.setAttribute("aria-label", settingsButton.title);

  // Fills one list with a button per language. Labels are set in updateFloat.
  function fillList(setting, codes) {
    for (const code of codes) {
      const button = make("button", "wt-choice");
      button.dataset.code = code;
      button.addEventListener("click", async () => {
        if (setting === "mine") await saveMine(code);
        else await saveChoice(setting, code);
        settings.hidden = true;
        setStatus("");
        refreshSoon();
      });
      lists[setting].append(button);
    }
  }
  const codes = Object.keys(LANGUAGES);
  fillList("reply", ["", ...codes]); // "" is the automatic choice
  fillList("choice", ["", ...codes]);
  fillList("mine", codes);

  async function saveMine(code) {
    mine = code;
    waiting.clear();
    last = null;
    await chrome.storage.local.set({ mine });
  }
  mineButton.addEventListener("click", () => showTab(lists.mine.hidden ? "mine" : "reply"));

  // Two tabs, one for each direction.
  for (const [setting, label] of [["reply", "My messages"], ["choice", "Their messages"]]) {
    const tab = make("button", "wt-tab");
    tab.dataset.setting = setting;
    tab.textContent = label;
    tab.addEventListener("click", () => showTab(setting));
    tabs.append(tab);
  }
  function showTab(setting) {
    for (const tab of tabs.children) {
      tab.setAttribute("aria-pressed", String(tab.dataset.setting === setting));
    }
    for (const [name, list] of Object.entries(lists)) list.hidden = name !== setting;
    lists[setting].querySelector("[aria-pressed='true']")?.scrollIntoView({ block: "nearest" });
  }
  showTab("reply");

  // Opens the project page, only if you click it.
  const credit = make("a", "wt-credit");
  credit.textContent = "Made by faizan98x · your text stays in your browser";
  credit.href = "https://github.com/faizan98x-eng/private-translator";
  credit.target = "_blank";
  credit.rel = "noopener noreferrer";

  settings.append(settingsButton.title, mineButton, tabs, lists.reply, lists.choice, lists.mine, counts, credit);
  bubbles.append(translateButton, settingsButton);
  popups.append(status, allowButton, settings);
  float.append(bubbles, popups);
  // Keep key presses here from reaching the page.
  float.addEventListener("keydown", (event) => event.stopPropagation());

  // Shows a short message. It hides itself after "seconds", if given.
  let statusTimer = null;
  let meaningTimer = null; // used by showMeaning
  function setStatus(text, seconds) {
    clearTimeout(statusTimer);
    clearInterval(meaningTimer);
    status.textContent = text;
    status.hidden = !text;
    if (seconds) statusTimer = setTimeout(() => setStatus(""), seconds * 1000);
  }

  // Where you dragged the bubble to: { x, y }. Saved, and used on every site.
  let moved = null;
  async function loadPlace() {
    const { bubble } = await chrome.storage.local.get("bubble");
    if (!moved && Number.isFinite(bubble?.x) && Number.isFinite(bubble?.y)) moved = bubble;
  }

  // Puts the bubble in place, always fully inside the window.
  function placeFloat(x, y) {
    const size = 56, gap = 12;
    const left = Math.max(gap, Math.min(x, window.innerWidth - size - gap));
    const top = Math.max(gap, Math.min(y, window.innerHeight - size - gap));
    float.style.left = `${left}px`;
    float.style.top = `${top}px`;
    // Open the settings towards the side that has more room.
    float.classList.toggle("wt-open-down", top < window.innerHeight / 2);
    float.classList.toggle("wt-open-right", left < window.innerWidth / 2);
  }

  function setLabel(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  // Shows the bubble (in a chat app, only when a chat is open) and matches it to
  // that chat or site.
  let hidden = false; // the toolbar icon switches this
  function updateFloat() {
    const messageBox = findMessageBox();
    if (hidden || (ON_CHAT_APP && !messageBox)) return float.remove();
    if (!float.isConnected) document.body.append(float);
    if (moved) {
      placeFloat(moved.x, moved.y);
    } else if (!ON_CHAT_APP) {
      placeFloat(window.innerWidth - 90, window.innerHeight - 100);
    } else {
      // Starting place: just above the message box, on the right.
      const box = (messageBox.closest("footer") ?? messageBox).getBoundingClientRect();
      placeFloat(window.innerWidth - 136, box.top - 72);
    }

    // Label each choice, tick the current one, and hide your own language.
    const my = LANGUAGES[mine];
    const labels = {
      reply: (name) => `${my} to ${name}`,
      choice: (name) => `${name} to ${my}`,
      mine: (name) => name,
    };
    setLabel(mineButton, `My language: ${my} ▾`);
    for (const [setting, list] of Object.entries(lists)) {
      const current = setting === "mine" ? mine : notMine(chat[setting]);
      for (const button of list.children) {
        const { code } = button.dataset;
        if (code) setLabel(button, labels[setting](LANGUAGES[code]));
        button.hidden = setting !== "mine" && code === mine;
        const chosen = String(code === current);
        if (button.getAttribute("aria-pressed") !== chosen) button.setAttribute("aria-pressed", chosen);
      }
    }
    const inBrackets = (code) => (code ? ` (${LANGUAGES[code]})` : "");
    setLabel(lists.reply.firstChild, "Same as theirs" + inBrackets(notMine(chat.choice) || notMine(chat.detected)));
    setLabel(lists.choice.firstChild, "Detect language" + inBrackets(notMine(chat.detected)));

    const [next] = waiting.keys();
    allowButton.hidden = !next;
    if (next && allowButton.textContent !== `Turn on ${next}`) {
      allowButton.textContent = `Turn on ${next}`;
    }
  }
  window.addEventListener("resize", updateFloat);

  // Dragging. A small movement still counts as a normal click.
  let drag = null;
  let justDragged = false;

  bubbles.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const place = float.getBoundingClientRect();
    justDragged = false;
    drag = { startX: event.clientX, startY: event.clientY, left: place.left, top: place.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag) return;
    if (event.buttons === 0) return stopDrag();
    const x = event.clientX - drag.startX;
    const y = event.clientY - drag.startY;
    if (!justDragged && Math.hypot(x, y) < 6) return;
    justDragged = true;
    float.classList.add("wt-dragging");
    moved = { x: drag.left + x, y: drag.top + y };
    placeFloat(moved.x, moved.y);
  });
  function stopDrag() {
    if (drag && justDragged) {
      const { left, top } = float.getBoundingClientRect();
      moved = { x: left, y: top };
      chrome.storage.local.set({ bubble: moved });
    }
    drag = null;
    float.classList.remove("wt-dragging");
  }
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  // Pressing the bubble must not clear your selected text or leave the text box.
  bubbles.addEventListener("mousedown", (event) => event.preventDefault());
  // Letting go after a drag must not count as a click.
  bubbles.addEventListener("click", (event) => {
    if (justDragged) event.stopPropagation();
    justDragged = false;
  }, true);

  settingsButton.addEventListener("click", () => {
    settings.hidden = !settings.hidden;
    if (!settings.hidden) showTab("reply");
  });
  // Clicking anywhere else closes the settings and any message.
  document.addEventListener("pointerdown", (event) => {
    if (float.contains(event.target)) return;
    settings.hidden = true;
    // Clicking in the message box keeps the meaning check open.
    if (stillInBox() && findMessageBox().contains(event.target)) return;
    if (!translateButton.disabled) setStatus("");
  }, true);

  allowButton.addEventListener("click", async () => {
    const [start] = waiting.values();
    if (!start) return;
    allowButton.disabled = true;
    try {
      await start();
      setStatus("");
      if (stillInBox()) await showMeaning();
    } catch (error) {
      setStatus("Could not turn it on: " + error.message);
    }
    allowButton.disabled = false;
    refreshSoon();
  });

  // ---------- 7. TRANSLATING WHEN YOU CLICK THE BUBBLE ----------

  // Shows text you selected in your language. The page itself is not changed.
  async function translateSelection(text) {
    setStatus("Translating...");
    const source = chooseSource(text, await detect(text));
    if (source === UNSUPPORTED) return setStatus("Chrome cannot translate this language yet.", 6);
    if (!source) {
      return setStatus(`This looks like ${LANGUAGES[mine]} already. If not, choose the language under ⚙, Their messages.`, 8);
    }
    if (!ON_CHAT_APP) chat.detected = source;
    setStatus(await translate(text, source, mine));
  }

  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  const tidy = (text) => text.replace(/\s+/g, " ").trim();

  // The last reply put in the box: { text, language }. Memory only, never saved.
  let last = null;
  function stillInBox() {
    const messageBox = findMessageBox();
    return Boolean(last && messageBox && tidy(readBox(messageBox)) === tidy(last.text));
  }

  // Meaning check: translates your reply back into your language, so you can see
  // what it says before you send it. The message box is not changed.
  async function showMeaning() {
    const { text, language } = last;
    const done = `Now in ${LANGUAGES[language]}. Check it, then press Send.`;
    setStatus(done + "\nChecking the meaning...");
    let meaning = "";
    let problem = "";
    try {
      meaning = await translate(text, language, mine);
    } catch (error) {
      problem = error.message === NEEDS_CLICK
        ? "To see what it says, click the Turn on button."
        : "Chrome could not check the meaning.";
    }
    if (!stillInBox()) return setStatus(""); // you sent or changed it meanwhile
    setStatus(problem ? done + "\n" + problem : done);
    if (meaning) {
      const label = make("div", "wt-meaning-label");
      const words = make("div", "wt-meaning");
      label.textContent = `What it says in ${LANGUAGES[mine]}:`;
      words.dir = "auto";
      words.textContent = meaning;
      status.append(label, words);
    }
    // Close it once you send or edit the text, so it never describes other text.
    meaningTimer = setInterval(() => { if (!stillInBox()) setStatus(""); }, 400);
  }

  // Replaces the text in the message box so the page treats it as typed.
  // Returns true only if the box really contains the new text afterwards.
  async function replaceDraft(messageBox, text) {
    const worked = () => tidy(readBox(messageBox)) === tidy(text);
    const simpleBox = "value" in messageBox; // a plain text box, not a rich editor
    const selectAll = async () => {
      messageBox.focus();
      if (simpleBox) messageBox.select();
      else document.execCommand("selectAll");
      await pause(60); // lets the page notice the selection
    };

    // Way 1: act like a paste. This uses its own data, not your clipboard.
    if (!simpleBox) {
      await selectAll();
      const data = new DataTransfer();
      data.setData("text/plain", text);
      messageBox.dispatchEvent(new ClipboardEvent("paste", {
        clipboardData: data, bubbles: true, cancelable: true,
      }));
      await pause(150);
      if (worked()) return true;
    }

    // Way 2: act like typing. In rich editors, single lines only, so that a
    // line break can never be mistaken for the Enter key.
    if (!simpleBox && text.includes("\n")) return false;
    await selectAll();
    document.execCommand("insertText", false, text);
    await pause(150);
    return worked();
  }

  async function translateDraft() {
    const messageBox = findMessageBox();
    const draft = messageBox ? readBox(messageBox) : "";
    const chatName = findChatName();
    if (!draft) {
      return setStatus(ON_CHAT_APP
        ? `Type your message in ${LANGUAGES[mine]} first.`
        : `Select text to read it in ${LANGUAGES[mine]}, or type ${LANGUAGES[mine]} in a text box.`, 6);
    }
    if (stillInBox()) return showMeaning(); // already translated: show it again
    await updateChat();
    const language = replyLanguage();
    if (!language) {
      showTab("reply");
      settings.hidden = false;
      return setStatus("Choose a language first.", 5);
    }

    setStatus("Translating...");
    const translated = await translate(draft, mine, language);

    // Stop if you changed chat or kept typing in the meantime.
    if (findChatName() !== chatName || findMessageBox() !== messageBox ||
        readBox(messageBox) !== draft) {
      return setStatus("The chat or text changed, so nothing was replaced.", 6);
    }
    if (await replaceDraft(messageBox, translated)) {
      last = { text: translated, language };
      await showMeaning();
    } else {
      setStatus("Could not fill the box. Check it, or copy this: " + translated);
    }
  }

  translateButton.addEventListener("click", async () => {
    translateButton.disabled = true;
    try {
      const selected = selectedText();
      if (selected) await translateSelection(selected);
      else await translateDraft();
    } catch (error) {
      setStatus(error.message === NEEDS_CLICK
        ? "Click the Turn on button, then try again."
        : "Could not translate: " + error.message);
    }
    translateButton.disabled = false;
    updateFloat();
  });

  // ---------- 8. WATCHING FOR NEW MESSAGES ----------

  let timer = null;
  let busy = false;
  let again = false;

  async function refresh() {
    timer = null;
    if (busy) { again = true; return; }
    busy = true;
    try {
      await updateChat();
      updateFloat();
      if (ON_CHAT_APP) await translateMessages();
    } catch (error) {
      if (error.message !== NEEDS_CLICK) setStatus("Problem: " + error.message);
    }
    updateFloat();
    busy = false;
    if (again) { again = false; refreshSoon(); }
  }

  // Waits a moment, so many page changes cause only one refresh.
  function refreshSoon() {
    timer ??= setTimeout(refresh, 300);
  }

  globalThis.privateTranslatorToggle = () => {
    hidden = !hidden;
    refreshSoon();
  };

  if (ON_CHAT_APP) {
    new MutationObserver(refreshSoon).observe(document.body, {
      childList: true, subtree: true, characterData: true,
    });
  } else {
    rememberBox(document.activeElement);
    document.addEventListener("focusin", (event) => rememberBox(event.composedPath()[0]), true);
  }
  Promise.all([loadPlace(), loadMine()]).finally(refreshSoon);
})();
