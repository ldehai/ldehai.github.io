
**最后更新日期 / Last Updated**: 2026-11-29

---

## 中文说明

**LinguaMark**（以下简称“本扩展”）是一款面向 Chrome 与 Microsoft Edge 浏览器的双语网页翻译与分级生词学习工具。我们高度重视用户隐私，遵循“本地存储优先、最小数据外发、零开发者服务端”的设计原则。

### 1. 我们存储哪些数据及存储位置
本扩展**没有开发者自建后台服务器**，也不会注册账号或追踪用户身份。以下数据**100% 存储在您本地浏览器的存储空间**（`chrome.storage.local` 与浏览器内置 `IndexedDB`）：
- 您自行填写的 API Key、所选 AI 服务商（如 DeepSeek、OpenAI、Google Gemini、Anthropic Claude 或自定义兼容接口）及模型名称；
- 阅读偏好（词汇分级基准、界面主题、站点阅读模式规则、自定义快捷键）；
- 您收藏或查询过的生词、熟词状态、关联原句及网页来源链接（仅在您主动收藏时记录以便复习回溯）；
- 本地翻译与释义缓存（用于减少重复 API 调用并加速页面恢复，可随时在设置页一键清空）；
- **可选的用户自有网盘同步（BYOC）**：只有当您在设置页主动连接自己的网盘时，本扩展才会把生词本、原句、删除记录与基础阅读偏好同步到该网盘里的一个文件。**您的 AI API Key 绝不会写入云端同步文件**。
  - **Dropbox**：通过 OAuth 2.0 PKCE 授权，文件位于您 Dropbox 下的隔离应用目录（`/Apps/LinguaMark/sync-v1.json`），无权访问网盘内任何其他文件。
  - **WebDAV（坚果云、Nextcloud、群晖等 NAS）**：您填写的服务器地址、账号和应用密码只保存在本地浏览器，只发送给您填写的那台服务器，用于读写其中的 `LinguaMark/sync-v1.json`。建议使用网盘提供的「应用密码」而不是登录密码；断开同步时会从本地删除这些信息。

### 2. 网页内容如何处理与传输
- 新安装后，**伴读模式**默认会在英文文章上自动开启（邮箱、在线文档、登录页等除外）。这种自动开启只使用扩展内置的本地词库显示释义，**不会把任何网页内容发送到网络**；只有当您自己切换阅读模式、为网站设定模式，或在设置中选择「自动显示整段译文」后，才会按下面的方式请求翻译。
- 当且仅当您主动开启网页的**双语模式**、**伴读模式（语境消歧）**或使用**划词/点词查询**功能时，本扩展会将当前待翻译的英文段落或选中的词句，直接从您的浏览器通过 HTTPS 发送至翻译服务接口：若您尚未配置 API Key 或选择了免费基础翻译，将优先使用浏览器本地内置 `Translator API` 或 Google 公共网页翻译接口（`translate.googleapis.com`）；若您已配置 AI API Key，则直接发往您所选的模型接口（DeepSeek、OpenAI、Google Gemini、Anthropic Claude 或自定义兼容接口）。
- 在**关闭模式**且未触发划词翻译时，本扩展不会向任何外部接口发送网页文本。
- 发往第三方模型接口的数据受您所选服务提供商自身隐私政策约束。

### 3. 我们绝不收集或共享的信息
- **不收集**您的浏览历史、Cookie、表单输入、密码、支付信息或个人身份信息；
- **不包含**任何第三方统计分析 SDK（如 Google Analytics）、遥测脚本或广告代码；
- **不出售、出租或向任何无关第三方传输**任何用户数据。

### 4. 数据控制与删除
您可以随时在扩展的「设置与快捷键」页面修改/移除 API Key、清空翻译缓存、导出备份或在侧边栏删除任意生词记录；卸载本扩展后，浏览器会自动清除本扩展存储在本地的全部 `chrome.storage` 与 `IndexedDB` 数据。

---

## English Version

**LinguaMark** ("the Extension") is a browser extension for Chrome and Microsoft Edge providing bilingual webpage translation and graded vocabulary learning. We follow a strict local-first, zero-telemetry architecture.

### 1. Local-Only Data Storage
LinguaMark operates **no developer backend servers** and requires no user account. All user data stays locally inside your browser (`chrome.storage.local` and `IndexedDB`):
- Your user-supplied API key, chosen AI provider (DeepSeek, OpenAI, Google Gemini, Anthropic Claude, or custom OpenAI-compatible endpoint), and model name;
- Reading preferences (vocabulary level baseline, UI theme, per-site mode rules, keyboard shortcuts);
- Saved/mastered vocabulary items, queried words, and captured example sentences (with source URL saved locally when you explicitly collect a word);
- Local translation cache (which you can clear at any time in Options);
- **Optional User-Owned Cloud Sync (BYOC)**: Only if you explicitly connect your own cloud storage in Options does the Extension sync your vocabulary book, example sentences, deletion tombstones, and reading preferences into a single file there. **Your AI API keys are never uploaded or included in sync snapshots.**
  - **Dropbox**: authorized via OAuth 2.0 PKCE; the file lives in your isolated `/Apps/LinguaMark/sync-v1.json` app folder, with zero access to any other Dropbox files.
  - **WebDAV (Nutstore/坚果云, Nextcloud, Synology and other NAS)**: the server address, account name and app password you enter are stored only in your browser and sent only to that server, to read and write `LinguaMark/sync-v1.json`. An app password rather than your login password is recommended; disconnecting removes these details from the browser.

### 2. Website Content Processing
- After installation, **Vocab Companion Mode** switches on by itself on English articles (not on mail, online documents or sign-in pages). In that automatic state it only uses the Extension's built-in local dictionary and **sends no page content over the network**. Translation requests as described below start only after you pick a reading mode yourself, set a mode for a site, or choose "show full translations automatically" in the settings.
- Only when you actively enable **Bilingual Mode**, **Vocab Companion Mode**, or trigger **Selection/Word Lookup** does your browser send the relevant English paragraphs or selected words/sentences over HTTPS to obtain translations: when no AI API key is configured (or Free Built-in Translation is selected), the Extension uses the browser's local `Translator` API or Google Translate (`translate.googleapis.com`); when an AI API key is configured, requests go directly to your chosen LLM provider (DeepSeek, OpenAI, Google Gemini, Anthropic Claude, or your custom endpoint).
- When reading mode is **Off** and no lookup is triggered, no webpage text leaves your browser.

### 3. Zero Tracking & No Data Sale
- We **do not** collect, log, sell, or share browsing history, cookies, personal identifiers, credentials, or analytics/telemetry data.
- No remote code, third-party analytics SDKs, or advertising trackers are included in the Extension.

### 4. User Control & Deletion
You may inspect, export, or delete your saved vocabulary, clear cached translations, or remove your API key at any time from the Side Panel and Options page. Uninstalling the Extension permanently removes all local data stored by the browser.
