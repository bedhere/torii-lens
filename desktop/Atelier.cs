using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

public sealed class Atelier : Form {
    const string Base = "https://torii-lens.invalid/index.html";
    const string Headers = "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nContent-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'\r\n";
    static readonly HashSet<string> Modes = new HashSet<string> { "ink","snow","manga","bauhaus","cyber","minimal","clay","pixel","glass","paper" };
    static readonly HashSet<string> Topics = new HashSet<string> { "none","about","timeline","categories","tags","friends" };
    static readonly List<Atelier> children = new List<Atelier>();
    static Atelier main;
    static bool smoke, actual;
    static string dir, failure;
    static byte[] html;
    static CoreWebView2Environment environment;
    static double progress, seconds;
    static JsonElement seeds;
    static bool haveSeeds;

    readonly string style, uri;
    readonly WebView2 web = new WebView2();
    readonly Timer clock = new Timer { Interval = 16 };
    Point pointer, initial;
    bool ready, dragging, full;
    Rectangle before;
    string last;
    double Density => DeviceDpi / 96.0;
    int Px(int v) => (int)Math.Round(v*Density);

    Atelier(string mode,string topic="none") {
        style = mode;
        uri = style == null ? Base : Base + "?floating=" + style + "&topic=" + topic;
        Text = style == null ? "借景 · Torii Lens" : "Torii Lens · " + mode;
        StartPosition = FormStartPosition.Manual;
        BackColor = Color.FromArgb(5,12,32);
        web.DefaultBackgroundColor = BackColor;
        web.Dock = DockStyle.Fill;
        web.AllowExternalDrop = false;
        Controls.Add(web);
        ShowInTaskbar = style == null && !smoke;
        if(style != null) FormBorderStyle = FormBorderStyle.None;
        var area = Screen.PrimaryScreen.WorkingArea;
        if(style == null) {
            Bounds = Rectangle.Inflate(area,-area.Width/18,-area.Height/16);
            MinimumSize = new Size(480,360);
            if (!smoke) WindowState=FormWindowState.Maximized;
        } else {
            area=Screen.FromControl(main).WorkingArea;
            var origin=main.web.PointToScreen(Point.Empty);
            int w=Math.Min(main.Px(470),area.Width-32), h=Math.Min(main.Px(610),area.Height-32);
            Bounds = new Rectangle(
                Math.Clamp(origin.X+main.web.Width-w-main.Px(32),area.Left+10,area.Right-w-10),
                Math.Clamp(origin.Y+(main.web.Height-h)/2,area.Top+10,area.Bottom-h-10),w,h);
            clock.Tick += (s,e)=>UpdateCrop();
        }
        if(smoke) {
            Bounds=mode==null?new Rectangle(-9000,-8100,1340,830):new Rectangle(-8300,-8000,440,610);
            ShowInTaskbar=false;
        }
        Shown += (s,e)=>StartWebView();
        FormClosed += (s,e)=>{
            clock.Stop();clock.Dispose();
            if(mode!=null) children.Remove(this);
        };
    }

    async void StartWebView() {
        try {
            if(environment==null)
                environment = await CoreWebView2Environment.CreateAsync(null, Path.Combine(dir,smoke?".profile-test":".profile"));
            if(IsDisposed)return;
            await web.EnsureCoreWebView2Async(environment);
            if(IsDisposed)return;
            var core=web.CoreWebView2;
            var options=core.Settings;
            options.AreDefaultContextMenusEnabled=false;
            options.AreDevToolsEnabled=false;
            options.IsStatusBarEnabled=false;
            options.IsZoomControlEnabled=false;
            options.IsPinchZoomEnabled=false;
            options.AreBrowserAcceleratorKeysEnabled=false;
            options.AreDefaultScriptDialogsEnabled=false;
            options.AreHostObjectsAllowed=false;
            options.IsWebMessageEnabled=true;
            core.NewWindowRequested += (s,e)=>e.Handled=true;
            core.DownloadStarting += (s,e)=>e.Cancel=true;
            core.PermissionRequested += (s,e)=>e.State=CoreWebView2PermissionState.Deny;
            core.NavigationStarting += (s,e)=>e.Cancel=e.Uri!=uri;
            core.FrameNavigationStarting += (s,e)=>e.Cancel=true;
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s,e)=>{
                var req=e.Request;
                // Serve only the single in-memory document. No folder mapping or local HTTP service.
                e.Response=req.Uri==uri && req.Method=="GET" && e.ResourceContext==CoreWebView2WebResourceContext.Document
                    ?environment.CreateWebResourceResponse(new MemoryStream(html,false),200,"OK",Headers)
                    :environment.CreateWebResourceResponse(new MemoryStream(),403,"Forbidden","Cache-Control: no-store");
            };
            core.WebMessageReceived += Message;
            core.NavigationCompleted += (s,e)=>{
                if(!e.IsSuccess){Fail(e.WebErrorStatus.ToString());return;}
                ready=true;
                if(style!=null){clock.Start();UpdateCrop();}
                else if(smoke)Check();
            };
            core.Navigate(uri);
        }catch(Exception ex){Fail(ex.ToString());}
    }
    static void Fail(string why){
        failure=why;
        if(!smoke)MessageBox.Show(why,"Atelier");
        main.Close();
    }

    void Message(object sender, CoreWebView2WebMessageReceivedEventArgs e){
        if(e.Source!=uri || IsDisposed) return;
        var raw=e.WebMessageAsJson;
        if(raw.Length>262144)return;
        try {
            using var doc=JsonDocument.Parse(raw);
            var msg=doc.RootElement;
            if(msg.ValueKind!=JsonValueKind.Object||!msg.TryGetProperty("kind",out var k)||k.ValueKind!=JsonValueKind.String)return;
            var kind=k.GetString();
            if(style==null&&kind=="frame"){
                if(msg.TryGetProperty("p",out var p)&&p.ValueKind==JsonValueKind.Number&&p.TryGetDouble(out var v)&&double.IsFinite(v))progress=Math.Clamp(v,0,1);
                if(msg.TryGetProperty("t",out var t)&&t.ValueKind==JsonValueKind.Number&&t.TryGetDouble(out v)&&double.IsFinite(v))seconds=v;
                if(msg.TryGetProperty("speedSeeds",out var sp)&&sp.ValueKind==JsonValueKind.Array){
                    seeds=sp.Clone();
                    haveSeeds=true;
                }
            } else if(kind=="detach"&&msg.TryGetProperty("style",out var choice)&&choice.ValueKind==JsonValueKind.String&&Modes.Contains(choice.GetString())){
                    string name=choice.GetString();
                    string topic=msg.TryGetProperty("topic",out var label)&&label.ValueKind==JsonValueKind.String?label.GetString():"none";
                    if(!Topics.Contains(topic))return;
                    Rectangle? bounds=null;
                    if(msg.TryGetProperty("region",out var region)&&region.ValueKind==JsonValueKind.Array&&region.GetArrayLength()==4){
                        var r=new double[4];
                        for(int i=0;i<4;i++){
                            if(region[i].ValueKind!=JsonValueKind.Number||!region[i].TryGetDouble(out r[i])||!double.IsFinite(r[i]))return;
                            r[i]=Math.Clamp(r[i],0,1);
                        }
                        var origin=web.PointToScreen(Point.Empty);
                        int w=Math.Clamp((int)Math.Round(r[2]*web.Width),Math.Min(web.Width,Px(185)),web.Width);
                        int h=Math.Clamp((int)Math.Round(r[3]*web.Height),Math.Min(web.Height,Px(110)),web.Height);
                        bounds=new Rectangle(origin.X+Math.Min(web.Width-w,(int)Math.Round(r[0]*web.Width)),origin.Y+Math.Min(web.Height-h,(int)Math.Round(r[1]*web.Height)),w,h);
                    }
                    BeginInvoke(new Action(()=>{
                        if(main.IsDisposed)return;
                        var lens=new Atelier(name,topic);
                        if(bounds.HasValue)lens.Bounds=bounds.Value;
                        children.Add(lens);
                        lens.Show(main);
                    }));
            } else if(style!=null&&kind=="scroll"&&msg.TryGetProperty("dy",out var dy)&&dy.ValueKind==JsonValueKind.Number&&dy.TryGetDouble(out var delta)&&double.IsFinite(delta)){
                main.web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new {kind="scroll",dy=Math.Clamp(delta,-1600,1600)}));
            } else if(style!=null&&kind=="close")BeginInvoke(new Action(Close));
            else if(style!=null&&kind=="maximize")Toggle();
            else if(style!=null&&kind=="drag"){
                dragging=!full;pointer=Cursor.Position;initial=Location;
            }
        } catch(JsonException){ }
    }
    void Toggle(){
        dragging=false;
        if(!full)before=Bounds;
        full=!full;
        Bounds=full?(smoke?main.Bounds:Screen.FromControl(this).Bounds):before;
        UpdateCrop();
    }
    void UpdateCrop(){
        if(!ready||IsDisposed||main.IsDisposed)return;
        if(dragging){
            if((MouseButtons&MouseButtons.Left)==0)dragging=false;
            else {
                var pt=Cursor.Position;
                var area=Screen.FromPoint(pt).WorkingArea;
                Location=new Point(Math.Clamp(initial.X+pt.X-pointer.X,area.Left-Width+Px(84),area.Right-Px(84)),
                                   Math.Clamp(initial.Y+pt.Y-pointer.Y,area.Top,area.Bottom-Px(48)));
            }
        }
        var a=main.web.PointToScreen(Point.Empty);
        var b=web.PointToScreen(Point.Empty);
        var d=main.Density;
        var payload=JsonSerializer.Serialize(new {
            kind="crop",x=(b.X-a.X)/d,y=(b.Y-a.Y)/d,w=main.web.Width/d,h=main.web.Height/d,
            p=progress,t=seconds,full,speedSeeds=haveSeeds?(JsonElement?)seeds:null,zoom=Density/d
        });
        if(payload==last)return;
        web.CoreWebView2.PostWebMessageAsJson(payload);
        last=payload;
    }

    async Task SavePreview(string name){
        using var file = File.Create(Path.Combine(dir,"smoke-"+name+".png"));
        await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
    }
    async void Check(){
        try{
            await Task.Delay(actual?2100:500);
            if(actual){
                await SavePreview("main");
                string status=await web.ExecuteScriptAsync("({title:document.title,webgl:document.querySelector('#error')?.hidden,controls:document.querySelector('#palette')?.children.length})");
                Console.WriteLine(status);
                if(JsonDocument.Parse(status).RootElement.GetProperty("controls").GetInt32()==0)throw new Exception("Main UI absent");
            }
            await web.ExecuteScriptAsync(actual?
                "document.querySelector('#palette button').click();const sel=document.querySelector('.active select');sel.value='timeline';sel.dispatchEvent(new Event('change'));document.querySelector('.active [data-act=detach]').click()":
                "window.chrome.webview.postMessage({kind:'detach',style:'ink',topic:'timeline'})");
            for(int i=0;i<120&&(children.Count==0||!children[0].ready);i++)await Task.Delay(80);
            var child=children[0];
            if(!child.ready||child.FormBorderStyle!=FormBorderStyle.None)throw new Exception("Child did not initialize");
            await child.web.ExecuteScriptAsync("window.chrome.webview.addEventListener('message',e=>window.testCrop=e.data)");
            if(actual){
                await Task.Delay(740);
                if(await child.web.ExecuteScriptAsync("document.querySelector('.lens[data-topic=timeline] .imprint')?.hidden")!="false")throw new Exception("Caption did not persist");
                if(Math.Abs(child.Width-web.Height*.58)>3)throw new Exception("Selected width not preserved");
                await child.SavePreview("child");
                await child.web.ExecuteScriptAsync("document.querySelector('#add').click();document.querySelectorAll('.lens.active [data-act=more]')[0].click()");
                if(await child.web.ExecuteScriptAsync("document.querySelectorAll('.lens').length")!="2")throw new Exception("Nested lens absent");
                // Cycle back to the parent style, then detach a duplicate from this child.
                await child.web.ExecuteScriptAsync("for(let i=0;i<8;i++)document.querySelector('.lens.active [data-act=more]').click();document.querySelector('.lens.active [data-act=detach]').click()");
                for(int i=0;i<120&&(children.Count<2||!children[1].ready);i++)await Task.Delay(80);
                if(children.Count!=2||children[1].style!=child.style||children[1].FormBorderStyle!=FormBorderStyle.None||!children[1].ready)
                    throw new Exception("Second identical native lens failed");
                children[1].Close();
                if(children.Count!=1||children[0]!=child)throw new Exception("Closing a duplicate affected the wrong lens");
                Console.WriteLine("Nested child and two independent windows of the same style PASS");
            }
            else await web.ExecuteScriptAsync("window.chrome.webview.postMessage({kind:'frame',p:0.35,t:1.23,speedSeeds:[1.5,4]})");
            child.last=null; child.UpdateCrop();
            await Task.Delay(150);
            string first=await child.web.ExecuteScriptAsync("JSON.stringify(window.testCrop)");
            if(!actual && JsonDocument.Parse(JsonSerializer.Deserialize<string>(first)).RootElement.GetProperty("speedSeeds").GetArrayLength()!=2)
                throw new Exception("Missing meteor phase array");
            child.Left+=87;
            child.UpdateCrop();
            await Task.Delay(160);
            string moved=await child.web.ExecuteScriptAsync("JSON.stringify(window.testCrop)");
            double offset(string data)=>JsonDocument.Parse(JsonSerializer.Deserialize<string>(data)).RootElement.GetProperty("x").GetDouble();
            if(Math.Abs(offset(moved)-offset(first)-87/main.Density)>.01)throw new Exception("Window offset mismatch");
            await child.web.ExecuteScriptAsync("window.chrome.webview.postMessage({kind:'maximize'})");
            await Task.Delay(250);
            if(!child.full)throw new Exception("Full mode did not activate");
            if(actual){await Task.Delay(500);await child.SavePreview("full");}
            await child.web.ExecuteScriptAsync("window.chrome.webview.postMessage({kind:'maximize'})");
            await Task.Delay(150);
            if(child.full)throw new Exception("Restore failed");
            string check=await child.web.ExecuteScriptAsync("({w:innerWidth,h:innerHeight,path:location.pathname+location.search,canvas:document.querySelectorAll('canvas').length})");
            await child.web.ExecuteScriptAsync("window.chrome.webview.postMessage({kind:'close'})");
            await Task.Delay(180);
            if(children.Count!=0)throw new Exception("Close failed");
            Console.WriteLine("WebView2 native crop PASS, 87px physical move, full, restore, close. "+check);
            main.Close();
        } catch(Exception ex){Fail(ex.ToString());}
    }
    public static void Run(string folder,bool test){
        dir=folder;smoke=test;
        var source=Path.Combine(Path.GetDirectoryName(folder),"index.html");
        actual=File.Exists(source);
        if(!actual&&test)html=Encoding.UTF8.GetBytes("<!doctype html><title>Bridge self-test</title>");
        else html=File.ReadAllBytes(source);
        Application.SetHighDpiMode(HighDpiMode.PerMonitorV2);
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(main=new Atelier(null));
        if(failure!=null)throw new Exception(failure);
    }
}