# 借景 · Windows 无框窗口

可选宿主，面向 Windows x64。使用已安装的 PowerShell 7 x64、.NET Framework 4.x 和 WebView2 Runtime。网页版本可以单独运行。

在项目根目录运行以下命令。首次构建从 [微软 WebView2 SDK 的 NuGet 包](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4370.26) 取出所需组件，检查压缩包和三个程序集的 SHA-256，再编译本机启动器。已下载包时可给 Setup.ps1 传入 -Package 参数。

```powershell
pwsh -NoProfile -File .\desktop\Setup.ps1
```

双击 `desktop/ToriiLens.exe`。这是本地编译的未签名程序，保留同级源码、.sdk 和上层 index.html。也可以使用以下方式启动或执行离屏自检。

```powershell
pwsh -NoProfile -STA -File .\desktop\Atelier.ps1
pwsh -NoProfile -STA -File .\desktop\Atelier.ps1 -SmokeTest
```

1. 在任意画风内长按后拖出窗口，点击「移出」。独立子窗保留画风、栏目及取景区域。
2. 快速拖动移窗，长按后拖动可以在子窗内部再开窗。再点「移出」会创建另一个独立窗口。可以重复使用同一画风。
3. 双击子窗画面在屏幕全屏与原位置之间切换，Esc 逐层返回。关闭主窗时所有独立子窗一起退出。

主窗与子窗加载同一份本地 HTML，WebView2 仅接收内存中的页面。窗口交换镜头进度、流星相位与位置，子窗根据主窗内容区坐标重新绘制。仅与主窗重合的区域有对应景物。已在单屏 125% 缩放下测试。

启动器、.sdk、用户数据目录 .profile、自检目录 .profile-test 和自检截图均排除在 Git 和源码包之外。重新构建时使用本机 PowerShell 的路径，因此源码包适合在目标机器上自行构建。