<img src="icons/icon128.png" width="96" alt="Private Translator 图标">

# Private Translator：私密翻译

[English](README.md) · [العربية](README.ar.md) · **简体中文**

**翻译聊天和网页，不把你的消息交给任何人。**

这是一款免费的 Chrome 扩展，使用 Chrome 自带的翻译功能。我们不收集你的任何数据，你的文字只留在你的浏览器里。

开发者：**faizan98x**。如果它对你有帮助，欢迎点一颗 ⭐

![演示：阿拉伯语和中文消息下方显示英文，随后英文回复被翻译成阿拉伯语，并用英文显示其含义](docs/demo.gif)

*以上为演示页面，消息和译文均为虚构。*

> 扩展的按钮目前是英文，因此下文按屏幕上显示的英文名称来写。

## 功能

**在 WhatsApp Web 和 Telegram Web 上**（自动启动）

- 在其他语言的消息下方显示你的语言，原文保持不变。
- 用你的语言输入，再点击气泡，文字就会变成对方的语言。
- **含义检查：** 发送之前，先用你的语言看看译文说的是什么。
- **已发送的消息：** 你用其他语言发出的消息下方也会显示含义。

**在其他网站上**（点击工具栏图标启动）

- 选中任意文字，再点击气泡，即可用你的语言阅读。
- 在文本框中输入，再点击气泡，即可翻译你写的内容。

它绝不会替你发送消息。请你自己检查译文，再按发送。

## 安装

需要电脑版 Chrome 138 或更高版本。

1. 从[最新版本](https://github.com/faizan98x-eng/private-translator/releases/latest)下载 **private-translator.zip** 并解压。
2. 在 Chrome 中打开 `chrome://extensions`。
3. 打开右上角的 **Developer mode**（开发者模式）。
4. 点击 **Load unpacked**（加载未打包的扩展程序），选择解压后的 **private-translator** 文件夹。请保留该文件夹，因为 Chrome 会从那里运行扩展。
5. 点击工具栏上的拼图图标，固定 **Private Translator**。

## 设置为中文

1. 点击气泡旁的齿轮 **⚙**。
2. 点击 **My language**（我的语言），选择 **Chinese (Simplified)**。
3. 在 **My messages**（我的消息）和 **Their messages**（对方的消息）中选择语言，或保留自动检测。

如果出现 **Turn on** 按钮，请点击一次，让 Chrome 下载所需语言。气泡可以拖到任意位置。

## 隐私

- **不收集数据。** 没有服务器，没有统计分析，扩展也不发出任何网络请求。
- **绝不保存你的文字。**
- **只保存在你电脑上的内容：** 语言选择（用加扰代码代替聊天和网站名称）、生成这些代码所用的随机值，以及气泡在屏幕上的位置。
- **Chrome 本身**会在首次需要时从网上下载语言包。

## ⚠️ 在聊天应用中使用之前

- 这是非官方项目，并非由 WhatsApp、Telegram 或 Google 制作、认可或支持。
- WhatsApp 的[条款](https://www.whatsapp.com/legal/terms-of-service)禁止修改其服务，并允许其停用账号。条款没有提到浏览器扩展，但使用本扩展仍可能给你的账号带来风险，请自行承担。
- 译文可能有误，含义检查同样是机器翻译。重要内容请务必核实。
- Telegram Web 支持是新功能，目前只在练习页面上测试过。

完整说明请看[英文页面](README.md)。如果发现本页翻译有误，欢迎[告诉我们](https://github.com/faizan98x-eng/private-translator/issues/new/choose)。

许可证：[MIT](LICENSE)
