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
