# 提瓦特消消乐

一个浏览器里的三消小游戏原型。主题是公开粉丝向原型，不包含原神官方图片、Logo 或商标素材。

## 运行

在另一台电脑下载项目后，先安装 Node.js，然后在项目目录执行：

```bash
npm install
npm run dev
```

浏览器打开终端里显示的本地地址，通常是 `http://127.0.0.1:5173/`。

`node_modules/` 不需要上传，`npm install` 会根据 `package-lock.json` 自动安装相同依赖。

## 使用自备角色头像

把自备图片放到 `public/characters/`，并按角色 id 命名：

- `aether.png`
- `lumine.png`
- `paimon.png`
- `venti.png`
- `zhongli.png`
- `raiden.png`
- `nahida.png`
- `furina.png`
- `hutao.png`
- `ganyu.png`
- `klee.png`

如果没有对应图片，游戏会自动显示文字和元素色占位。
