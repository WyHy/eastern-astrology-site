# Eastern Astrology 出海独立站 — 项目启动说明

## 1. 核心目标
面向海外英文及繁体中文用户，打造一个高颜值、确定性排盘 + 深度解读的 **东方命理 / 八字（BaZi）& 紫微斗数（Zi Wei Dou Shu）出海独立站**，探索海外自然流量（SEO / Pinterest / TikTok / Reddit）与变现路径（免费基础排盘引流 + 高价值深度报告/广告/订阅）。

## 2. 铁律约束：零额外费用
与之前做的免费游戏站保持一致，**不花任何额外的服务器/域名/SaaS 费用**：
- **纯前端确定性排盘优先**：在浏览器本地直接跑 `iztro`（紫微斗数，原生多语言支持 EN/ZH-TW/JA/KO）+ `lunar-javascript`（四柱八字、十神、五行、大运、节气），**计算成本为 0**！
- **部署托管零成本**：
  - 方案 A：直接静态托管到现有腾讯云服务器 `ubuntu@150.158.102.56`（Caddy 自动 HTTPS，复用 `imsowise.top` 子域名，0 成本）；
  - 方案 B：GitHub Pages / Cloudflare Pages / Vercel 免费层（海外 CDN 极速访问，0 成本）。
- **AI 深度解读（可选）**：前期可用纯规则库 + 结构化模板做到 0 成本高质量报告；如需接入 LLM，优先用免费额度或用户 BYOK / 付费解锁覆盖成本。

## 3. 工作目录
`/Users/wangying/developments/my-ai-projects/eastern-astrology-site`
