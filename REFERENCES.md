# 借景 · 画风和交互参考

十种画风由项目的场景代码绘制。以下案例用于研究画面构成和交互，没有复制案例的图像、角色或品牌。

## 三个新方向

| 画风 | 视觉研究 | 在场景中的处理 |
|---|---|---|
| 落日存档 | [It’s Nice That · Lauren Cory 的像素风景与织物图案](https://www.itsnicethat.com/articles/lauren-cory-homestead-illustration-project-150524) | 统一的低分辨率网格，傍晚从葡萄紫过渡到杏黄。屋檐、城市、船灯、水纹都在格点上绘制。 |
| 琉光花窗 | [Colossal · Neile Cooper 的林间彩玻璃小屋](https://www.thisiscolossal.com/2017/04/a-stained-glass-cabin-hidden-in-the-woods-by-neile-cooper/) | 让自然景物进入彩玻璃。暗色铅条分隔湖面和山体，花瓣状玻璃围绕琥珀色果肉转动。 |
| 纸间春汐 | [It’s Nice That · Petra Börner 的植物剪纸](https://www.itsnicethat.com/articles/petra-borner-1) | 花与叶从画面两角斜向伸入。山岸叠成五层，前景花藤和折纸果瓣分别投影。 |

[Codrops 对 PortalGL 的介绍](https://tympanus.net/codrops/discover/portalgl/) 讨论了网页元素与三维场景对齐、多个 WebGL 上下文的开销。借景共用一套世界坐标，同画风的取景框从同一帧中裁切内容。窗口栈由项目独立实现，没有引入 PortalGL。

## 技术与工具

在下列项目中，本项目实际使用了 [Three.js](https://github.com/mrdoob/three.js)（[MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)）渲染主场景和立体瓷玩。表中的项目与示例仅供设计和技术选型参考，未引入其代码或素材。

## 画风与运动

| 画风 | 项目 | 许可 | 值得研究的效果与取舍 |
|---|---|---|---|
| 朱墨流火 | [THREE.Watercolor](https://github.com/mattatz/THREE.Watercolor) | MIT | 用纸纹和水彩晕染表现山雾，保留门柱的硬边，便于看清选区两侧的轮廓。旧版加载接口需要适配。 |
| 朱墨流火 | [THREE.Fire](https://github.com/mattatz/THREE.Fire) | MIT | 观察体积火焰的火芯、火舌和明暗分层。只在两道金弧前端画火焰，以控制渲染成本。 |
| 雪国来信 | [A Cozy Little Christmas](https://github.com/cconsta1/christmas-scene) | MIT | 借鉴程序化雪景和灯笼受触后的发光反馈，让暖色从玻璃橘内部亮起。 |
| 绯色分镜 | [Inkwell](https://github.com/VelkinaStudio/inkwell) | MIT | 参考漫画网点、墨线和印刷错位。将错版效果集中在流星尾迹，文字和门柱保持清晰。 |
| 釉色行星 | [drei-vanilla](https://github.com/pmndrs/drei-vanilla) | MIT | 研究反射与透光材质。釉面保留柔和高光，透光仅用于小珠，十瓣果肉靠轮廓和接触阴影分开。 |
| 日轮印刷所 | [flowshape](https://github.com/Jossifresben/flowshape) | MIT | 参考 Bauhaus Tiles 的几何拼接，让红黄蓝色片绕同一轴心错动，给橘子和门柱留出完整轮廓。 |
| 霓虹潮汐 | [Threejs-Punk](https://github.com/ektogamat/threejs-conference) | MIT | 借鉴霓虹倒影和屋檐遮雨。优先表现湿地反光，保留现有镜头，省去第一人称漫游和碰撞系统。 |
| 雾中日食 | [flowshape](https://github.com/Jossifresben/flowshape) | MIT | 参考圆弧拼接和图形留白，让一线日食余晖与几只飞雁承担动势，保持湖面安静。 |
| 主场景星云 | [Starflow](https://github.com/Win-Hao/starflow) | MIT | 研究曲线聚形、指针推斥与粒子回流。仅让果身和少量断弧缓转，固定远景与旋转中心。 |

## 长按选区与局部换景

| 项目 | 许可 | 值得研究的效果与取舍 |
|---|---|---|
| [Three.js 双场景比较](https://threejs.org/examples/webgl_multiple_scenes_comparison.html) · [源码](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_multiple_scenes_comparison.html) | MIT | 示例通过 `setScissor` 分区绘制。可将左右分割改成矩形选区，两套画面共用镜头、时间和物体坐标。 |
| [Selecto](https://github.com/daybrush/selecto) | MIT | 参考鼠标与触屏框选事件，长按成立后再接管拖动，普通滑动仍交给页面滚动。画布只需选区坐标，可省去元素命中检测。 |
| [Moveable](https://github.com/daybrush/moveable) | MIT | 参考选区移动和边角缩放。关闭选框旋转与变形，让窗内外门柱始终接得上。 |