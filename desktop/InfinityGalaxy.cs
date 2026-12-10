using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Principal;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

[assembly: AssemblyTitle("Infinity Galaxy")]
[assembly: AssemblyProduct("Math Adventure")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Program
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr FindWindow(string className, string windowTitle);
    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(IntPtr handle);
    [DllImport("user32.dll")]
    private static extern bool IsIconic(IntPtr handle);
    [DllImport("user32.dll")]
    private static extern bool ShowWindow(IntPtr handle, int command);

    [STAThread]
    private static void Main()
    {
        bool firstInstance;
        using (var instance = new Mutex(true, @"Local\MathAdventure.InfinityGalaxy.v1." +
            WindowsIdentity.GetCurrent().User.Value, out firstInstance))
        {
            if (!firstInstance)
            {
                var existing = FindWindow(null, GameWindow.WindowTitle);
                if (existing != IntPtr.Zero)
                {
                    if (IsIconic(existing)) ShowWindow(existing, 9);
                    SetForegroundWindow(existing);
                }
                return;
            }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new GameWindow());
        }
    }
}

internal sealed class GameWindow : Form
{
    internal const string WindowTitle = "Math Adventure — Infinity Galaxy";
    private const string GameUrl = "https://game.math-adventure.invalid/index.html";
    private const string GameBlobOrigin = "blob:https://game.math-adventure.invalid/";
    private CoreWebView2Controller controller;
    private readonly Label status;
    private readonly byte[] game;

    internal GameWindow()
    {
        Text = WindowTitle;
        BackColor = Color.FromArgb(12, 25, 48);
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 13f);
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(420, 400);
        var desktop = Screen.FromPoint(Cursor.Position).WorkingArea;
        Size = new Size(Math.Min(1140, desktop.Width), Math.Min(850, desktop.Height));
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        status = new Label { Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleCenter,
            ForeColor = ForeColor, BackColor = BackColor, Text = "Math Adventure\nInfinity Galaxy" };
        Controls.Add(status);
        using (var resource = typeof(GameWindow).Assembly.GetManifestResourceStream("MathAdventure.Game"))
        using (var bytes = new MemoryStream())
        {
            resource.CopyTo(bytes);
            game = bytes.ToArray();
        }
        Shown += StartGame;
        Resize += (sender, args) => FitGame();
        LocationChanged += (sender, args) => { if (controller != null) controller.NotifyParentWindowPositionChanged(); };
        Activated += (sender, args) => { if (controller != null) controller.MoveFocus(CoreWebView2MoveFocusReason.Programmatic); };
        FormClosed += (sender, args) =>
        {
            if (controller != null) { controller.Close(); controller = null; }
        };
    }

    private void FitGame()
    {
        if (controller == null) return;
        controller.IsVisible = WindowState != FormWindowState.Minimized;
        if (controller.IsVisible) controller.Bounds = new Rectangle(Point.Empty, ClientSize);
    }

    private async void StartGame(object sender, EventArgs args)
    {
        try
        {
            CoreWebView2Environment.SetLoaderDllFolderPath(AppDomain.CurrentDomain.BaseDirectory);
            var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "MathAdventure", "InfinityGalaxy", "WebView");
            var options = new CoreWebView2EnvironmentOptions();
            options.AdditionalBrowserArguments = "--disable-background-networking";
            options.IsCustomCrashReportingEnabled = true;
            var environment = await CoreWebView2Environment.CreateAsync(null, profile, options);
            if (IsDisposed) return;
            var next = await environment.CreateCoreWebView2ControllerAsync(Handle);
            if (IsDisposed) { next.Close(); return; }
            controller = next;
            controller.AllowExternalDrop = false;
            controller.DefaultBackgroundColor = BackColor;
            var view = controller.CoreWebView2;
            view.Settings.AreDevToolsEnabled = false;
            view.Settings.AreHostObjectsAllowed = false;
            view.Settings.IsWebMessageEnabled = false;
            view.Settings.AreDefaultContextMenusEnabled = false;
            view.Settings.AreDefaultScriptDialogsEnabled = false;
            view.Settings.AreBrowserAcceleratorKeysEnabled = false;
            view.Settings.IsGeneralAutofillEnabled = false;
            view.Settings.IsPasswordAutosaveEnabled = false;
            view.Settings.IsStatusBarEnabled = false;
            view.NavigationStarting += (s, e) => { if (e.Uri != GameUrl) e.Cancel = true; };
            view.FrameNavigationStarting += (s, e) => e.Cancel = true;
            view.NewWindowRequested += (s, e) => e.Handled = true;
            view.LaunchingExternalUriScheme += (s, e) => e.Cancel = true;
            view.DownloadStarting += ChooseBackupPath;
            view.PermissionRequested += (s, e) => e.State = CoreWebView2PermissionState.Deny;
            view.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            view.WebResourceRequested += (s, e) =>
            {
                if (e.Request.Uri == GameUrl && e.Request.Method == "GET")
                {
                    e.Response = environment.CreateWebResourceResponse(new MemoryStream(game, false), 200, "OK",
                        "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer");
                }
                else
                {
                    e.Response = environment.CreateWebResourceResponse(null, 403, "Blocked", "Cache-Control: no-store");
                }
            };
            view.NavigationCompleted += (s, e) =>
            {
                if (IsDisposed) return;
                if (!e.IsSuccess) { ShowError(); return; }
                status.Visible = false;
                FitGame();
                controller.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
            };
            view.ProcessFailed += (s, e) =>
            {
                if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                    e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) ShowError();
            };
            FitGame();
            view.Navigate(GameUrl);
        }
        catch (Exception)
        {
            if (!IsDisposed) ShowError();
        }
    }

    private void ChooseBackupPath(object sender, CoreWebView2DownloadStartingEventArgs args)
    {
        args.Handled = true;
        args.Cancel = true;
        var download = args.DownloadOperation;
        var checkpoint = Regex.Match(Path.GetFileName(args.ResultFilePath),
            @"\AInfinity-Galaxy-((?:IG1-[HV]|IG2-E|IG3-[TG])-[A-Z0-9-]{1,26})(?: \([0-9]{1,5}\))?\.txt\z");
        if (controller == null || controller.CoreWebView2.Source != GameUrl ||
            !download.Uri.StartsWith(GameBlobOrigin, StringComparison.Ordinal) ||
            !String.Equals(download.MimeType.Split(';')[0].Trim(), "text/plain", StringComparison.OrdinalIgnoreCase) ||
            !checkpoint.Success) return;

        // The bundled game puts its exact encoded position in the suggested name.
        // Let the browser cancel its download and open the picker after this callback.
        string code = checkpoint.Groups[1].Value;
        if (!IsDisposed) BeginInvoke(new Action(delegate { if (!IsDisposed) SaveBackup(code); }));
    }

    private void SaveBackup(string code)
    {
        try
        {
            using (var dialog = new SaveFileDialog {
                FileName = "Infinity-Galaxy-" + code + ".txt", Filter = "Flight checkpoint (*.txt)|*.txt",
                DefaultExt = "txt", AddExtension = true, CheckPathExists = true, OverwritePrompt = true, RestoreDirectory = true
            })
            {
                dialog.FileOk += (s, e) => {
                    if (String.Equals(Path.GetExtension(dialog.FileName), ".txt", StringComparison.OrdinalIgnoreCase)) return;
                    e.Cancel = true;
                    MessageBox.Show(this, "Save the flight checkpoint with a .txt extension.", WindowTitle);
                };
                if (dialog.ShowDialog(this) != DialogResult.OK) return;
                WriteCheckpoint(dialog.FileName, code);
            }
        }
        catch (Exception) {
            MessageBox.Show(this, "Windows could not save this flight checkpoint. Choose a writable folder and try again.",
                WindowTitle, MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private static void WriteCheckpoint(string destination, string code)
    {
        string temporary = Path.Combine(Path.GetDirectoryName(destination), Path.GetRandomFileName());
        var bytes = Encoding.ASCII.GetBytes(code + "\n");
        var stream = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None);
        try
        {
            using (stream) { stream.Write(bytes, 0, bytes.Length); stream.Flush(true); }
            if (File.Exists(destination)) File.Replace(temporary, destination, null);
            else File.Move(temporary, destination);
        }
        finally { if (File.Exists(temporary)) File.Delete(temporary); }
    }

    private void ShowError()
    {
        if (controller != null) { controller.Close(); controller = null; }
        status.Text = "The game window could not open.\n\nExtract all files from the ZIP into one folder, then open InfinityGalaxy.exe.\nMicrosoft Edge WebView2 Runtime must be available on this PC.";
        status.Visible = true;
    }
}
