// Setup.ps1 compiles this local GUI launcher with the installed x64 PowerShell path.
using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

static class Launcher {
    [STAThread]
    static int Main(string[] args) {
        string folder=AppDomain.CurrentDomain.BaseDirectory;
        string script=Path.Combine(folder,"Atelier.ps1");
        bool test=args.Length==1 && args[0]=="-SmokeTest";
        try {
            string shell=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"PowerShell",@"7\pwsh.exe");
            if(!File.Exists(shell))shell=@"__PWSH_PATH__";
            if(!File.Exists(shell))throw new FileNotFoundException("PowerShell 7 x64 is required.");
            if(!File.Exists(script)||!File.Exists(Path.Combine(folder,"Atelier.cs")))throw new FileNotFoundException("Keep ToriiLens.exe alongside Atelier.ps1 and Atelier.cs.");
            if(!File.Exists(Path.Combine(folder,"..","index.html")))throw new FileNotFoundException("Missing ../index.html");
            var start=new ProcessStartInfo(shell,"-NoLogo -NoProfile -STA -WindowStyle Hidden -File \""+script+"\""+(test?" -SmokeTest":"")){
                WorkingDirectory=folder,
                UseShellExecute=false,
                CreateNoWindow=true,
                WindowStyle=ProcessWindowStyle.Hidden
            };
            using(var child=Process.Start(start)){
                child.WaitForExit();
                if(child.ExitCode!=0&&!test) MessageBox.Show("启动失败。请在 PowerShell 7 下运行 Atelier.ps1 查看提示。","借景 · Torii Lens",MessageBoxButtons.OK,MessageBoxIcon.Warning);
                return child.ExitCode;
            }
        }catch(Exception ex){
            if(!test)MessageBox.Show(ex.Message,"借景 · Torii Lens",MessageBoxButtons.OK,MessageBoxIcon.Error);
            return 1;
        }
    }
}