# 实时天气看板 · Live Weather Dashboard

Build with Codex（GeeksforGeeks × OpenAI）今晚 90 分钟直播课的 starter 项目。

- 单页网页，无后端，不用 API Key
- 数据：Open-Meteo 免费接口，支持上海 / 北京 / 广州 / 深圳 / 成都切换
- 已有功能：当前温度、体感温度、湿度、风速、未来 24 小时温度折线图、刷新、10 分钟自动刷新

## 今晚在平板上怎么用（Codespaces）

1. 在 GitHub 新建一个仓库，例如 `weather-dashboard`
2. 把 `index.html`、`app.js`、`styles.css` 上传到仓库
3. 点 Code → Codespaces → Create codespace on main
4. 在 Codespace 终端里运行 `python3 -m http.server 8000`，点弹出的端口链接预览；或直接用 VS Code 的 Live Preview
5. 跟着直播走，让 Codex 接着做下面这些

## 今晚可以让 Codex 帮你做的事（直接复制给它）

1. 把折线图换成更漂亮的图表，加每天最高 / 最低温度
2. 加城市搜索框，不只限于这 5 个城市
3. 加深色模式切换
4. 加一个“过去 7 天”对比视图
5. 部署到 GitHub Pages，拿到一个能公开访问的链接
6. 完善 README，写清楚这个项目解决了什么问题、怎么跑起来

## 提交前检查

- [ ] 网页能打开，切换城市能刷新数据
- [ ] 有公开访问链接（GitHub Pages）
- [ ] README 写清楚了项目介绍和运行方法
- [ ] 仓库已提交，截图已保存

场次：2026-12-09 20:00 IST（北京时间 22:30），入场链接 22:15 开放。
