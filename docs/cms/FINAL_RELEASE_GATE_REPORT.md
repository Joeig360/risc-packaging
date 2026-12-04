# PR #3 最终发布决策（2026-12-04）

**建议：CONDITIONAL GO。** 云端浏览器访问验收已通过，本机代理超时保留为待观察风险，不再单独作为发布阻塞；正式发布前仍须完成下列条件。本结论以本节为准，后文保留历史阶段判断。

## 发布前尚未满足的条件

1. **Preview 询盘端到端实收：未验证。** 用户确认现有正式网站已成功收到询盘邮件；那是正式网站的证据，不能证明 PR #3 Deploy Preview 的 Turnstile、Resend、收件规则及实收链路。预览隔离状态尚未确认，不得向未知收件人提交。最小安全方案：由部署负责人仅确认 Deploy Preview 的 Turnstile、Resend 和发件配置可用，收件地址仅为已授权的专用测试邮箱，确认自动回复不会发送至真实客户且与 Production 隔离；不提供密钥值。配置若有变化须使 Preview 对应部署生效；随后在目标 Preview 用明确标记的虚构测试内容提交一次，在专用邮箱确认实收和 Reply-To，记录时间与脱敏结果。若不能隔离或无法确认收件，则保持此条件未满足，不发送。
2. **最终提交的 Netlify Preview 构建成功：待该文档提交后的状态确认。** 提交 `883f236bb8f77fbe250dfeb32b1a682847e4dff9` 的 GitHub `netlify/resilient-chebakia-ed30dd/deploy-preview` 状态本轮复核为 success；更新本报告产生新提交后，需以 PR 最新 HEAD 对应的 Netlify 状态为准。不得把旧提交的成功套用新提交。文档提交不改变网站代码。
3. **产品负责人确认尚存的素材展示意见。** 用户已确认 66 款产品主要图片验收完成；历史记录中的部分横图/细长图留白是否可接受尚无本轮独立签核证据。若此前已批准，以负责人确认记录为准；否则完成这项商业展示取舍，不要求重跑全量图片审计。

## 已有证据与残余风险

- **访问：** 2026-12-04 新加坡 Vercel Sandbox、Chromium Headless Shell 159.0.8154.6，浏览器配置不使用代理，三款产品各桌面与手机视口连续 10 次，共 **60/60 HTTP 200、标题正常、0 次超时**。测试仅覆盖单一区域、短时、复用组内页面，手机仅改变视口，不能证明真实手机及所有网络长期稳定。脱敏逐次结果见 [云端浏览器证据](evidence/cloud-browser-20261204.json)。
- **代理超时：** 本机显式代理下两款详情页曾在响应头前超时，本机直连及独立云端浏览器成功，说明代理路径是合理怀疑点，但不足以证明故障仅限该路径或定位根因。用户称 Netlify Function Logs 14:46:18 后未见对应函数执行；这不能证明请求未到 Netlify。本轮没有新增真实客户受影响的证据，因此不再单独作为阻塞，保留发布后的观察项；若独立客户网络再次复现，应重新阻塞并排查。
- **Sanity 与图片：** 用户确认隔离 Sanity 发布验证和 66 款主要图片验收完成；既有报告记录隔离发布、更新和清理，及浏览器抽查边界。本轮不重复，不将主要图片验收扩展为所有包装细字及尺寸均已独立审核。
- **正式询盘：** 用户确认正式网站邮件实收；本轮未重测或修改正式环境邮件配置。

**发布控制：** 未经另行授权，不合并 PR #3、不部署生产。PR 保持 draft；实际发布仍须上述条件满足并由负责人确认。

---

# 云端 Chromium 访问验收（2026-12-04）

**本轮指定浏览器访问检查通过：60/60 主文档 HTTP 200，标题可见且与产品匹配，超时 0 次。** 此结果覆盖单一区域、一次短时测试；既有本机代理故障根因仍未确认，不能推断所有客户网络或长期稳定性。本节更新下方 12 月 3 日记录中缺少独立浏览器验收的状态，并不自动批准合并或生产部署。

- 环境：Vercel Sandbox 新加坡 `sin1`，独立于本机网络和代理，Playwright Chromium Headless Shell 159.0.8154.6。启动参数 `--no-proxy-server`，进程代理环境变量清空；这是浏览器配置，无法证明云供应商基础设施内部每一跳的网络拓扑。使用同一浏览器进程；每产品/视口新建上下文，每组同一页面串行导航 10 次；桌面 1440×900、手机视口 390×844（仅视口变化，未模拟真实手机设备或 UA）；禁用 service worker；导航等待 DOMContentLoaded 12 秒上限，随后最多 5 秒等待可见 H1。
- 北京时间 09:12:18–09:12:53，Netlify Deploy Preview #3 规范 URL：Pink 桌面 10/10、手机 10/10；Glutathione 桌面 10/10、手机 10/10；GHK-Cu 对照桌面 10/10、手机 10/10。每组均 HTTP 200 10/10，H1 正常 10/10，超时和其他错误均为 0。
- 主文档从发起导航至响应头的时间范围：Pink 桌面 302–4072 ms、手机 300–755 ms；Glutathione 桌面 285–757 ms、手机 286–767 ms；GHK-Cu 桌面 284–746 ms、手机 283–758 ms。不是整页加载时间。逐次脱敏记录（时间、状态、响应时长、标题结果）见 `E:\CODEX包装\sooyan-image-audit\cloud-browser-20261204.json`；无异常需要保留错误证据。
- 用户此前确认正式网站询盘邮件实收；PR #3 Preview 询盘端到端链路仍未验证。本轮未重复图片、Sanity 发布或本机 curl 测试。PR #3 HEAD `883f236bb8f77fbe250dfeb32b1a682847e4dff9`，仍为 draft/open；未修改网站代码、合并 PR 或部署生产。云测试沙箱已停止。

---

# 上线前访问稳定性决策（2026-12-03）

**建议：PR #3 暂缓上线（NO-GO）**，直到独立网络真实浏览器复核完成；现有结果支持本机代理路径相关，但不足以证明故障仅限于该路径。不能确认存在广泛客户访问 P0，也不能排除。

- 原始异常：12 月 1 日显式本机代理冷启动，Pink Micro-Bead 与 Glutathione Balm Stick 桌面/手机 0/4，主文档请求发起后 8 秒内无响应头；对照 GHK-Cu 2/2 成功。本机直连三款两种视口重复两次 12/12 成功。用户补充：人工检查 Netlify Function Logs，14:46:18 后未看到对应函数执行；本轮未独立读取该日志。没有函数记录不能证明请求未到 Netlify，亦不能排除边缘、缓存、网络及日志覆盖差异。
- 本轮 12 月 3 日 10:48:42–10:48:53 北京时间，从独立 Vercel Sandbox 新加坡区域，curl `--noproxy '*'` 对三款规范 URL 串行请求，以桌面和手机 User-Agent 各重复两次：**12/12 HTTP 200**，收到首字节约 0.29–4.19 秒（两款异常页 0.29–0.80 秒）。这是两个 UA 的 HTTP 测试，不是手机设备或浏览器渲染测试；单区域、短时间小样本不能证明长期稳定。沙箱无 Chromium/Playwright，已停止。
- 缺少关键证据：独立网络的真实桌面及手机浏览器对三款规范 URL 的重复导航结果；异常时 Netlify 边缘/入口请求关联记录或可用请求 ID，以及必要时代理路径的脱敏网络诊断。已确认的直连及云端成功支持代理路径相关，但不排除间歇性服务端或其他网络问题。无需继续无限重复本机测试。
- 用户确认正式网站询盘邮件已实收，本轮未重复或修改正式邮件配置；**PR #3 Deploy Preview 的隔离询盘端到端链路仍未验证**，不能将正式网站结果直接套用于预览。用户确认 66 款主要图片验收、Sanity 隔离发布、Preview 构建及 Function Logs 人工检查已完成，本轮未重复。
- PR #3 检查时仍为 draft/open，HEAD `883f236bb8f77fbe250dfeb32b1a682847e4dff9`。未修改网站代码、合并 PR 或部署生产。下文为历史记录，涉及正式邮件与人工日志的旧状态以本节用户补充为准。

---

# 最终环境问题定位更新（2026-12-01，中国标准时间）

**建议：NO-GO。** 两款详情页在本机代理路径持续复现主文档无响应；绕过代理的多次小样本均成功，故已缩小到代理路径或其与上游的交互，但根因和真实客户影响范围尚未确认。Netlify 接收情况及隔离邮件投递仍未验证。下方 Stage 4.2 为历史记录；本节更新剩余阻塞状态。

## 浏览器与网络

- 目标为 PR #3、Deploy Preview；检查时 PR HEAD `883f236bb8f77fbe250dfeb32b1a682847e4dff9`，仍为 draft/open。产品为 Pink Micro-Bead、Glutathione Balm Stick，GHK-Cu Capsule Cream 为对照。均使用同一 Chrome 可执行文件、headless、相同安全设置与无查询参数 URL；桌面 1440×900、手机 390×900（仅视口不同，未模拟手机 UA），禁用 service worker；8 秒等待 DOMContentLoaded。
- 当前 HTTP_PROXY/HTTPS_PROXY 均指向无内嵌凭据的本机 `127.0.0.1:8800`；curl 默认实测 remote IP 是该本机代理，HTTP 200，2.46 秒；`--noproxy '*'` 单独直连对照页 HTTP 200，0.97 秒。Windows 用户代理启用并指向同一端口，WinHTTP 为直连；默认 Chrome 未传代理参数，使用系统配置，但未取得逐请求代理解析日志，因此不能把系统配置本身当成实际使用的最终证明。另做显式 `--proxy-server=http://127.0.0.1:8800` 与 `--no-proxy-server` 对照，未修改系统网络设置。
- 默认代理配置的冷启动串行组：对照桌面/手机 2/2 成功；两异常产品两种视口 0/4，均在 8.00–8.02 秒超时。显式代理冷启动串行组同样为对照 2/2、异常 0/4。浏览器 CDP 均记录主文档 requestWillBeSent，异常均未收到 responseReceived；错误为 `Page.goto: Timeout 8000ms exceeded`。这是浏览器发起请求的证据，不证明代理已转发到 Netlify；超时前没有响应头或可用请求 ID。
- 默认配置复用上下文串行组：三款、两个视口、每种两次共 12/12 成功，约 0.37–3.65 秒；6 路并发组对照 2/2 成功、异常 0/4 超时。冷启动串行也失败，因此并发并非必要条件；复用与冷启动之间有时间及缓存状态等混杂因素，不证明连接复用是根因。复用组曾与一轮直连测试同时运行，不能视作严格隔离的独立样本。
- 明确直连 `--no-proxy-server` 的后续完整串行组，每次全新浏览器，三款两个视口各重复两次，12/12 HTTP 200，约 0.53–1.43 秒。代理与直连未随机交错，数量有限；成功不能宣布故障解决。直连仍使用同一机器和本地网络，并非独立第二网络。外部网页工具对三地址均报告不可访问、无可用 HTTP 状态，不能作为第二网络验证。需在独立网络/受控云重复规范 URL 对照。
- 脱敏 CDP 事件摘要记录在 `E:\CODEX包装\sooyan-image-audit\final-env\results.jsonl`，仅含时间、公开路径、视口、请求/响应状态、耗时、错误及可用 Netlify 请求 ID；无请求头、Cookie 或代理凭据。示例：显式代理 Pink 桌面 14:46:20、手机 14:46:28；Glutathione 桌面 14:46:37、手机 14:46:45 均未收到响应头。对照 14:46:12 的 ID `01M8R5N7Q3E8EF6F9SRMM49JTZ`。未生成 HAR、NetLog 或 Playwright Trace：不能确保原始捕获在落盘前已移除 Cookie、代理凭据及其他敏感内容；上述最小事件记录不是 HAR/Trace，也无法提供网络层代理解析。

## Netlify 服务端与邮件

- 未找到 Netlify 连接器、已认证 CLI、Netlify token 环境变量或本项目本地 Netlify 状态；插件目录搜索无 Netlify 结果。未读到 Deploy Logs、Functions Logs、请求入口日志或服务端 Sanity 耗时/错误，因此 **无法判断 Netlify 是否收到失败请求**。响应成功的请求 ID 可关联，失败请求无响应 ID。代码中 catalog 请求设有 4 秒超时，但异常被 catch 并回退，未记录耗时或错误；即使取得常规函数日志，也可能没有所需 Sanity 明细，不能把无日志解释为无故障。
- Preview 环境中的 `RESEND_API_KEY`、`INQUIRY_TO_EMAIL`（及旧别名 `INQUIRY_EMAIL_TO`）、`INQUIRY_FROM_EMAIL`（及旧别名 `INQUIRY_EMAIL_FROM`）、`NEXT_PUBLIC_TURNSTILE_SITE_KEY`、`TURNSTILE_SECRET_KEY`、`INQUIRY_SEND_CONFIRMATION` 的实际存在、Deploy Preview/Production 上下文及 Builds/Functions 作用范围均 **未知**；测试收件规则及凭据是否与生产隔离亦未知。历史其他预览的未配置结论不能套用本部署。未发送询盘或邮件，端到端测试未完成。
- 需要有权限的负责人最少执行：① 在 Netlify 目标站点的 Deploys 打开 PR #3 对应 deploy，提供脱敏 Deploy Log、commit/deploy ID；在 Cloud compute → Functions 选择该 Deploy Preview 及相关函数，查看 2026-12-01 **14:44:17–14:47:00 CST**，提供请求/错误/时长和可用请求 ID（如有），并确认日志是否含 Sanity 调用耗时及错误。也可从预览 Netlify Drawer 的 Deploy logs / Function logs 查看；若日志不含入口请求或 Sanity 明细，请明确说明，勿将缺失视为未收到请求。② 在环境变量设置中仅核对上述变量是否存在、各自 context/scope，以及 Preview 是否采用独立测试 Resend、Turnstile、指定测试收件箱和不会发送给真实客户的收件/自动回复规则；只反馈存在/作用范围/隔离结论，不提供值。还需能访问测试收件箱的人确认实收。日志和配置均先移除密钥、Cookie、个人信息。Netlify 文档：[函数日志](https://docs.netlify.com/build/functions/logs/)、[环境变量上下文和作用范围](https://docs.netlify.com/build/environment-variables/overview/)。

**P0 状态：** 两款预览详情在当前代理路径可复现不可访问，属于潜在客户访问 P0；尚无证据证明它影响真实客户或已排除该影响。完成独立网络和服务端关联、必要修复及重复验证后再重评；邮件成功链路仍是上线阻塞。未合并 PR、修改正式 Sanity 数据或部署生产。

---

# Stage 4.2 专项排障更新（2026-12-01）

**NO-GO：两款产品未达到连续导航验收；第二网络、Netlify 函数日志和测试邮箱实际收件均未完成。** 以下结果是对 Stage 4.1 的更新，历史记录保留在后文。

## A. 主文档超时

- 基准：PR #3 报告提交 `d22a1deedc8603e1e3bde70f2aa19a21f91693cd`，网站代码 `81a65858c165c209eff429bc2eef3e962fe65a97`。本次没有修改网站代码。
- Chrome / Playwright 在同一测试环境中，每组连续 20 次导航、每次 12 秒超时：对照 GHK-Cu Capsule Cream 桌面/手机分别 **20/20、20/20**；Pink Micro-Bead 桌面/手机 **18/20、0/20**；Glutathione Balm Stick 桌面/手机 **0/20、0/20**。测试未达到所有组连续 20 次成功的标准。阶段 4.1 的细分诊断显示失败发生在主文档响应提交前，尚未进入图片加载；标题等待同样未完成。
- 同环境 `curl.exe` 对三款各执行 5 次，共 **15/15 HTTP 200**。计时原始值、各响应头与请求 ID 分别保存在 `curl-runs.jsonl` 和 `headers-*.txt`。
- **计时边界：**环境设置 HTTP(S) 本机代理 `127.0.0.1:8800`，curl 的 remote IP、DNS 和 TCP 连接时刻反映到代理的路径；不能把这些值声称为到 Netlify 的直连 DNS/TCP 数据。OS `nslookup` 单独记录在 `dns.txt`。示例响应为 HTTP 200、`Server: Netlify`、`Age: 0`、`Cache-Control: private,no-cache,no-store,max-age=0,must-revalidate`。
- 阶段 4.1 同一生产构建在本机 Chrome 可打开目标产品；预览带查询参数和规范 URL 都曾成功或超时。Sanity 公共 API 从本机连续 10/10 次返回 200（约 1.56–1.96 秒），这不是 Netlify 服务器访问 Sanity 的耗时，不能排除服务器端故障。
- **根因未确认。** 现有证据不能在代理/本机浏览器、外部网络、Netlify 平台与服务端应用之间定责；不得把查询参数成功当作修复。未实施猜测性修改。
- 第二独立网络无法使用；外部网页工具对三条地址均返回不可访问，不能作为其 HTTP 状态或第二网络验证。已请求提供第二网络。
- Netlify Deploy Preview GitHub 状态此前为 success；无 Netlify connector、认证 CLI 或可用的浏览器登录会话，部署日志、函数日志和服务端 Sanity 重试/超时日志 **未读取**。CLI 在本机默认 npm 镜像遇到 ETARGET；单独从官方 registry 尝试安装时下载未完成并中止，不代表官方 registry 出错。需要用户提供 Netlify Dashboard 访问或无密钥日志。

## B. 隔离的 Sanity 草稿与发布

- 先确认独立测试 ID 不存在，再创建仅 Deploy Preview 消费的 `sooyan-preview-product-test` 草稿并发布；没有修改任何 66 款正式产品。
- 首次发布后，预览真实返回测试文字。随后修改草稿，确认已发布内容尚未改变，再以版本保护发布；14:28:46 发布的更新于 14:33:19 首次观测到，约 **4 分 33 秒**（轮询间隔约 20 秒）。HTML `Cache-Control` 为 no-store 并不等于 Next.js 数据缓存没有生效。
- 已在核对文档 ID、名称与版本后清理测试文档及草稿；清理后预览一度仍显示缓存中的测试文字；14:38:30 轮询确认测试标记消失，恢复观测见 `sanity-cleanup-poll.jsonl`。这次通过 CLI 完成草稿与发布，不能视为本轮已验证 Studio 图形界面操作。

## C. 受控询盘和邮件

- 用户提供了专用测试收件地址；但隔离的 Deploy Preview Resend、Turnstile 凭据及测试收件配置尚未确认，本工具也没有该邮箱收件访问。**未提交真实询盘，未发送邮件，未能验证邮件实际投递。** 需要用户在 Netlify Preview 配置独立测试凭据及收件地址并确认，之后由有权访问测试邮箱的人核实收件；不得提供密钥。
- 历史检查中的空表单拦截、无效请求 HTTP 400 不能代替成功 Turnstile、Resend 接收和实收验证。

## 分级与下一步

- **P0：** 两款产品在当前环境无法完成连续规范 URL 导航验收；根因待查。先取得 Netlify deploy/function logs 和第二网络对照，再决定是否需要修复。
- **P1：** 部分比例极端的产品图有较多留白，是否影响商业展示仍待产品方判断；未取得全面逐像素包装文字结论。
- **P2：** 原始素材构图与轻微留白可在不重新生成图片的前提下后续优化。
- 原始测试数据与脚本保存在本机 `E:\CODEX包装\sooyan-image-audit\stage42`；包括连续导航、curl、响应头、DNS、Sanity API 和三阶段轮询日志。报告只提交结论，不提交凭据或完整日志。

---

# SOOYAN Stage 4.1 — Final Release Gate

**结论：NO-GO。** 两款产品在 Netlify 预览中存在可复现的浏览器主文档导航超时；线上实际询盘投递及本轮 Sanity 编辑发布仍未验证。建议解决并复测后再做发布决定。

- 代码基准：`81a65858c165c209eff429bc2eef3e962fe65a97`（本报告提交仅增加文档）。
- PR：https://github.com/Joeig360/risc-packaging/pull/3
- 预览：https://deploy-preview-3--resilient-chebakia-ed30dd.netlify.app/

## 66 款产品及截图

- 64 款已有 1440/390 px 详情截图；余下两款新增带 `?visual-check=1` 的两种尺寸截图，图片及标题可加载。**这不等于规范 URL 已通过**。
- 14 款重点产品现均有两种截图；Pink Micro-Bead 的带参数版本中细长图片完整，存在左右留白；规范 URL 仍有超时。其余 13 款主体缩略检查未见明显容器裁切，部分横图与细长图留白明显。
- 首页、目录、四个分类有 1440、1280、768、390、375px 截图；三个特殊模板有对应截图。实际抽查覆盖部分主要内容，未逐像素核查全部包装细字与全部尺寸。
- 本轮逐个滚动并等待可见图解码：首页 8 张、目录 17 张、Peptides 46 张、Skincare 56 张均成功；不可见/未遍历的内容不包含在结论内。
- Centella 的单张详情图修复后，桌面和手机已复核居中显示；多图情况本轮未构造新生产数据复验。
- 截图目录：`E:\CODEX包装\sooyan-image-audit\screenshots`；清单：`E:\CODEX包装\sooyan-image-audit\SOOYAN-66-product-image-checklist.csv`。文件以产品 slug 和宽度命名；带参数证据以 `-query-gate.png` 结尾。Centella 修复前后：`centella-asiatica-capsule-cream--1440.png`、`centella-after-gallery--1440.png`、`centella-after-gallery--390.png`。这些文件保存在本机，不包含在 Git 提交中。

## 两款超时：定位证据及状态

- 对照 GHK-Cu Capsule Cream，Chrome `domcontentloaded` 成功约 5–6 秒，标题与主图加载。
- Pink Micro-Bead Brightening Serum 与 Glutathione Brightening Balm Stick 的规范 URL 在 1440 和 390 px 上，`goto(..., wait_until="domcontentloaded")` 分别等待 25 秒超时；随后 `h1` 等待 7 秒也未完成。进一步单独等待 `commit`，Pink 的主文档请求发出后 12 秒内未收到响应；还未进入图片懒加载阶段。
- 带查询参数的两款地址曾正常返回并完成图片加载；后续同参数请求也出现超时。Glutathione 规范 URL 后续曾在 0.42 秒提交，随后的并发浏览器重试又超时。因此不能将问题归因于某个固定缓存键或宣称已经修复。
- 使用相同代码的本机 Next.js 生产构建，同一 Chrome 会话下对照产品及两款目标均返回 200、标题可见（约 1.8、0.04、0.06 秒）。这使产品组件固有渲染故障不太可能；Netlify 请求链路、缓存、网络或浏览器环境仍需继续排查，**根因未确认**。
- 为避免无证据地改动正式行为，本轮没有对超时实施猜测性修复；两款规范 URL 仍是阻塞项。

## 问题分级

- **P0（阻塞）**：两款产品的预览规范 URL 在浏览器中间歇性无法打开；影响详情页可用性。根因未确认。
- **P1（待判定）**：14 款重点素材中部分横向或细长图在固定容器内留白较多、主体偏小；需要产品方结合原图与商业展示标准确认是否严重。未完成所有包装细字的逐张判定，不能声称 P1 为零。
- **P2（后续优化）**：部分原图本身留白、深色背景与视觉风格不一致；不改变素材前提下可后续优化。

## CMS、询盘与回退

- Sanity 已发布图片：带参数的两款预览详情页实际加载了各自 Sanity 主图；代码使用 `published` 视角。对照产品有一次服务端回退到本地图，另一次使用 Sanity，说明预览读取存在波动，需进一步稳定性检查。
- 浏览器拦截 Sanity 图片请求后，目标产品确实切换到本地回退图，且图片完成加载。
- 本轮未修改生产 Sanity 内容，未执行编辑或 Publish，故本轮编辑发布能力为 **UNVERIFIED**；不能把历史记录当成本轮的端到端通过。
- 询盘入口实际可打开；空表单点击后显示必填提示且没有发送 POST，空 JSON 请求返回 HTTP 400。未发送真实询盘或邮件，Turnstile 成功验证、Resend 接收与投递及完整成功链路为 **UNVERIFIED**。
- 分类页面、部分产品卡片和详情内容可加载；两款规范链接导航异常仍未解决。

## 构建和部署

代码基准的 lint、TypeScript、生产构建通过；npm audit 0 vulnerabilities。Netlify 对代码基准报告 Deploy Preview success。未合并 PR、未部署生产网站、未修改生产 Sanity 数据。

**上线前需完成：**定位并解决两款规范 URL 的间歇性超时，在目标预览及真实浏览器上重复验证；核对重点素材 P1 留白；使用隔离的测试内容复验编辑发布；按用户授权的受控方案验证询盘成功与邮件投递。随后再对最终提交重新确认预览构建状态。
