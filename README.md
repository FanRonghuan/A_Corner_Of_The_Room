# A Corner of the Room

一间可以自己放唱片的 3D 小房间。拨动唱针、点亮台灯，或者在便签板上给今天留一句话。

**[进入唱片室 ↗](https://fanronghuan.github.io/A_Corner_Of_The_Room/room07/)** · [素材与授权](docs/room07/ASSETS.md)

## 进屋后可以做什么

- **选一张唱片。** 点柜子上的封面切换曲目，操作唱针或播放控件，拖动进度条听到想听的地方。
- **看看房间的两面。** 拖动画面换角度，切换昼夜，看窗景和台灯改变房间的光线。
- **留一句话。** 从「便签」打开编辑框，把手写纸条贴回房间。部分曲目也有随播放出现的短句。

## 关于这版

Room 07 使用 **Three.js / WebGL** 呈现房间与实体控件，采用 GitHub Pages 部署。公开体验版包含 7 段原创试音、7 张原创封面、配合播放出现的原创短句，以及采用 SIL OFL 1.1 的「霞鹜文楷」手写字体，不包含本地原曲、原封面或原歌词。

## 本地运行

Room 07 是独立的静态页面，不需要安装 npm 依赖。在仓库根目录运行：

~~~bash
python -m http.server 8000 --bind 127.0.0.1 --directory docs
~~~

打开 [本地唱片室](http://127.0.0.1:8000/room07/)。源码入口：[docs/room07/index.html](docs/room07/index.html)。

<details>
<summary>仓库里的早期 Retro Cyber Radio 原型</summary>

仓库根目录保留了 Vite + Three.js 的独立收音机原型。使用 `npm install`、`npm run dev` 启动，使用 `npm run build` 构建。该原型的音频目录与 Room 07 公开版分开，见 [早期音频说明](docs/AUDIO_SYSTEM.md)和 [开发交接](docs/HANDOFF.md)。

</details>
