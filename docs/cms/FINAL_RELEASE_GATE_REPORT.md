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
