<img src="icons/icon128.png" width="96" alt="Private Translator icon">

# Private Translator

**English** · [العربية](README.ar.md) · [简体中文](README.zh-CN.md)

**Translate chats and websites without giving your messages to anyone.**

A free Chrome extension that uses the translator built into Chrome. We take none of your
data. Your text stays in your browser.

Made by **faizan98x**. If it helps you, please give it a ⭐

![Demo: English appears under Arabic and Chinese messages, then an English reply is turned into Arabic and its meaning is shown back in English](docs/demo.gif)

*Illustration on a demo page, with made-up messages and translations.*

## What it does

**On WhatsApp Web and Telegram Web** (starts by itself)

- Shows your language under messages written in other languages. The original stays visible.
- Type in your language and click the bubble. Your text changes to theirs.
- **Meaning check:** see what the translated reply says in your own language before you send it.
- **Your sent messages too:** the meaning also appears under messages you sent in another
  language, so you can still read your side of the chat.

**On other websites** (click the toolbar icon to start it)

- Select any text and click the bubble to read it in your language.
- Type in a text box and click the bubble to translate what you wrote, with the same meaning check.

It never sends a message for you. You check the translation and press Send yourself.

## Install

You need Chrome 138 or newer on a computer.

1. Download **private-translator.zip** from the
   [latest release](https://github.com/faizan98x-eng/private-translator/releases/latest) and unzip it.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped **private-translator** folder. Keep that
   folder, because Chrome runs the extension from it.
5. Click the puzzle icon in Chrome's toolbar and pin **Private Translator**.

## Use

- **文A bubble:** translate. Drag it anywhere you like. It stays there after a refresh.
- **Meaning check:** appears after your reply is translated, and closes when you send or edit it.
  Click the bubble again to bring it back.
- **⚙ bubble, My language:** the language you read and write. It starts as English, and you
  can change it to any language below.
- **⚙ bubble, My messages and Their messages:** choose languages, such as **English to Arabic** or **Chinese to English**,
  or let it detect the language. Each chat and each website keeps its own choice.
- **Turn on button:** appears when Chrome needs one click before it downloads a language.

## Privacy

- **No data taken.** The extension has no server, no analytics and no network requests.
- **Your text is never saved.**
- **What is saved, only on your computer:** your language choices, stored under scrambled
  codes instead of chat or site names, the random value used to make those codes, and
  where you put the bubble on the screen.
- **Chrome itself** downloads language packs from the internet when they are first needed.
- **You can check.** The code is short, commented plain JavaScript with no build step.

| Permission | Why |
| --- | --- |
| `web.whatsapp.com`, `web.telegram.org` | To start by itself on WhatsApp Web and Telegram Web |
| `activeTab`, `scripting` | To start on another site, only in the tab where you click the icon |
| `storage` | To remember your language choices and the bubble's place |

## Languages

Arabic, Bengali, Bulgarian, Chinese (Simplified and Traditional),
Croatian, Czech, Danish, Dutch, Finnish, French, German, Greek, Hebrew, Hindi, Hungarian,
Indonesian, Italian, Japanese, Kannada, Korean, Lithuanian, Marathi, Norwegian, Polish,
Portuguese, Romanian, Russian, Slovak, Slovenian, Spanish, Swedish, Tamil, Telugu, Thai,
Turkish, Ukrainian and Vietnamese, as well as English. Chrome decides which pairs are
available, so a few pairs without English may not work.

Malay and Urdu are not available yet, because Chrome has no language pack for them.

## Limits

- Translations can be wrong. Check anything important.
- The meaning check is also a translation. It helps you spot mistakes, but it can miss some, and
  it can look a little odd when the reply is fine.
- Very short messages can be detected as the wrong language.
- It cannot run on Chrome's own pages, and may not work in some special editors, such as
  Google Docs.
- Telegram Web support is new. It was built from Telegram's public code and tested on practice
  pages, so please [report](https://github.com/faizan98x-eng/private-translator/issues/new/choose) anything that looks wrong.
- Chat apps sometimes change their pages, which can stop messages being found. The places to
  fix are in the `CHAT_APPS` list in `content.js`.

## ⚠️ Before you use it on a chat app

This is an unofficial project. It is not made, approved or supported by WhatsApp,
Telegram or Google. WhatsApp's [terms](https://www.whatsapp.com/legal/terms-of-service) forbid modifying its
service and allow it to suspend accounts. They do not mention browser extensions, but using
this could put your account at risk. Use it at your own risk.

## Help and ideas

Found a problem or want a feature? [Tell us here](https://github.com/faizan98x-eng/private-translator/issues/new/choose).
Please do not post private messages or names. Corrections to the Arabic and Chinese pages are
very welcome.

## License

[MIT](LICENSE): free to use, change and share.
