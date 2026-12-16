using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Installation Kitsune Académie")]
[assembly: AssemblyDescription("Programme d'installation et de mise à jour de Kitsune Académie")]
[assembly: AssemblyProduct("Kitsune Académie")]

namespace KitsuneSetup
{
    public static class InstallerEngine
    {
        public static void CreateShortcut(string shortcutPath, string targetExe, string workingDir, string iconPath, string description)
        {
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            if (shellType == null) return;
            object shell = Activator.CreateInstance(shellType);
            object shortcut = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { shortcutPath });
            Type scType = shortcut.GetType();
            scType.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { targetExe });
            scType.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { workingDir });
            scType.InvokeMember("IconLocation", BindingFlags.SetProperty, null, shortcut, new object[] { iconPath + ",0" });
            scType.InvokeMember("Description", BindingFlags.SetProperty, null, shortcut, new object[] { description });
            scType.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
        }

        private static void CopyEntryWithRetry(ZipArchiveEntry entry, string fullDest)
        {
            Exception lastEx = null;
            for (int attempt = 0; attempt < 20; attempt++)
            {
                try
                {
                    using (Stream entryStream = entry.Open())
                    using (FileStream outStream = new FileStream(fullDest, FileMode.Create, FileAccess.Write, FileShare.None))
                    {
                        entryStream.CopyTo(outStream);
                    }
                    return;
                }
                catch (Exception ex)
                {
                    lastEx = ex;
                    Thread.Sleep(200);
                }
            }
            if (lastEx != null) throw lastEx;
        }

        public static void PerformInstall(string installDir, bool createDesktopIcon, bool createStartMenuIcon, Action<int, string> onProgress)
        {
            onProgress(10, "Fermeture des instances en cours...");
            try
            {
                int currentPid = Process.GetCurrentProcess().Id;
                foreach (var proc in Process.GetProcessesByName("KitsuneAcademie"))
                {
                    if (proc.Id == currentPid) continue;
                    try { proc.Kill(); proc.WaitForExit(3000); } catch { }
                }
            }
            catch { }

            onProgress(25, "Préparation du dossier d'installation...");
            Directory.CreateDirectory(installDir);

            string wwwDir = Path.Combine(installDir, "www");
            if (Directory.Exists(wwwDir))
            {
                for (int r = 0; r < 5; r++)
                {
                    try { Directory.Delete(wwwDir, true); break; }
                    catch { Thread.Sleep(200); }
                }
            }

            onProgress(45, "Extraction de Kitsune Académie v" + KitsuneBuildInfo.Version + "...");
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream resStream = asm.GetManifestResourceStream("KitsunePayload.zip"))
            {
                if (resStream == null)
                {
                    throw new InvalidOperationException("Archive embarquée KitsunePayload.zip introuvable.");
                }

                using (ZipArchive archive = new ZipArchive(resStream, ZipArchiveMode.Read))
                {
                    int total = Math.Max(1, archive.Entries.Count);
                    int idx = 0;
                    string normalizedInstallRoot = Path.GetFullPath(installDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar) + Path.DirectorySeparatorChar;
                    foreach (ZipArchiveEntry entry in archive.Entries)
                    {
                        idx++;
                        string fullDest = Path.GetFullPath(Path.Combine(normalizedInstallRoot, entry.FullName));
                        if (!fullDest.StartsWith(normalizedInstallRoot, StringComparison.OrdinalIgnoreCase))
                        {
                            continue;
                        }

                        if (string.IsNullOrEmpty(entry.Name))
                        {
                            Directory.CreateDirectory(fullDest);
                            continue;
                        }

                        Directory.CreateDirectory(Path.GetDirectoryName(fullDest));
                        CopyEntryWithRetry(entry, fullDest);

                        int pct = 45 + (int)((idx * 35.0) / total);
                        onProgress(pct, "Installation des fichiers (v" + KitsuneBuildInfo.Version + ")...");
                    }
                }
            }

            string launcherExe = Path.Combine(installDir, "KitsuneAcademie.exe");
            string iconFile = Path.Combine(installDir, "kitsune.ico");
            string uninstallExe = Path.Combine(installDir, "Uninstall_Kitsune_Academie.exe");

            if (createDesktopIcon)
            {
                onProgress(85, "Mise à jour de l'icône sur le Bureau...");
                string desktopShortcut = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                    "Kitsune Académie.lnk"
                );
                CreateShortcut(
                    desktopShortcut,
                    launcherExe,
                    installDir,
                    iconFile,
                    "Lancer le serveur et ouvrir Kitsune Académie"
                );
            }

            if (createStartMenuIcon)
            {
                onProgress(92, "Mise à jour du raccourci dans le Menu Démarrer...");
                string startMenuShortcut = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                    "Kitsune Académie.lnk"
                );
                CreateShortcut(
                    startMenuShortcut,
                    launcherExe,
                    installDir,
                    iconFile,
                    "Lancer le serveur et ouvrir Kitsune Académie"
                );
            }

            onProgress(96, "Enregistrement de la version v" + KitsuneBuildInfo.Version + " dans Windows...");
            try
            {
                using (RegistryKey key = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\KitsuneAcademie"))
                {
                    if (key != null)
                    {
                        key.SetValue("DisplayName", "Kitsune Académie");
                        key.SetValue("DisplayVersion", KitsuneBuildInfo.Version);
                        key.SetValue("Publisher", "Kitsune Académie");
                        key.SetValue("DisplayIcon", iconFile);
                        key.SetValue("InstallLocation", installDir);
                        key.SetValue("UninstallString", "\"" + uninstallExe + "\"");
                        key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                        key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                    }
                }
            }
            catch { }

            onProgress(100, "Mise à jour terminée avec succès !");
        }
    }

    /// <summary>
    /// Fenêtre légère et automatique affichée uniquement pendant une mise à jour transparente (/UPDATE)
    /// </summary>
    public class SeamlessUpdateForm : Form
    {
        private readonly string _targetDir;
        private readonly string _cleanupPath;
        private readonly ProgressBar _bar;
        private readonly Label _status;

        public SeamlessUpdateForm(string targetDir, string cleanupPath, Icon appIcon)
        {
            _targetDir = targetDir;
            _cleanupPath = cleanupPath;

            Text = "Mise à jour de Kitsune Académie v" + KitsuneBuildInfo.Version;
            Size = new Size(460, 175);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            ControlBox = false;
            MaximizeBox = false;
            MinimizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            TopMost = true;
            BackColor = Color.FromArgb(255, 253, 249);
            if (appIcon != null) Icon = appIcon;

            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 54,
                BackColor = Color.FromArgb(79, 70, 229)
            };

            Label title = new Label
            {
                Text = "Installation de Kitsune Académie v" + KitsuneBuildInfo.Version + "...",
                Font = new Font("Segoe UI", 12f, FontStyle.Bold),
                ForeColor = Color.White,
                AutoSize = true,
                Location = new Point(18, 15)
            };
            header.Controls.Add(title);
            Controls.Add(header);

            _status = new Label
            {
                Text = "Préparation des fichiers...",
                Font = new Font("Segoe UI", 9f),
                ForeColor = Color.FromArgb(71, 85, 105),
                AutoSize = true,
                Location = new Point(20, 70)
            };
            Controls.Add(_status);

            _bar = new ProgressBar
            {
                Location = new Point(20, 96),
                Size = new Size(405, 20),
                Minimum = 0,
                Maximum = 100,
                Value = 5
            };
            Controls.Add(_bar);

            Shown += OnShownRunUpdate;
        }

        private void OnShownRunUpdate(object sender, EventArgs e)
        {
            Thread worker = new Thread(() =>
            {
                try
                {
                    Thread.Sleep(350); // Laisser le lanceur précédent se fermer proprement
                    InstallerEngine.PerformInstall(
                        _targetDir,
                        false,
                        false,
                        (pct, msg) =>
                        {
                            try
                            {
                                BeginInvoke((Action)(() =>
                                {
                                    _bar.Value = Math.Max(0, Math.Min(100, pct));
                                    _status.Text = msg;
                                }));
                            }
                            catch { }
                        }
                    );

                    string launcherExe = Path.Combine(_targetDir, "KitsuneAcademie.exe");
                    if (File.Exists(launcherExe))
                    {
                        string launchArg = !string.IsNullOrEmpty(_cleanupPath)
                            ? "\"--updated-from=" + _cleanupPath + "\""
                            : "--skip-update-check";

                        Process.Start(new ProcessStartInfo
                        {
                            FileName = launcherExe,
                            Arguments = launchArg,
                            WorkingDirectory = _targetDir,
                            UseShellExecute = true
                        });
                    }
                }
                catch (Exception ex)
                {
                    try
                    {
                        BeginInvoke((Action)(() =>
                        {
                            MessageBox.Show(
                                "Erreur lors de l'installation de la mise à jour :\n" + ex.Message,
                                "Mise à jour Kitsune Académie",
                                MessageBoxButtons.OK,
                                MessageBoxIcon.Error
                            );
                        }));
                    }
                    catch { }
                }
                finally
                {
                    try { BeginInvoke((Action)(() => Close())); } catch { }
                }
            });
            worker.IsBackground = true;
            worker.Start();
        }
    }

    public class SetupForm : Form
    {
        private readonly TextBox _dirBox;
        private readonly CheckBox _chkDesktop;
        private readonly CheckBox _chkStartMenu;
        private readonly CheckBox _chkLaunchNow;
        private readonly ProgressBar _progressBar;
        private readonly Label _statusLabel;
        private readonly Button _installBtn;
        private readonly Button _browseBtn;

        public SetupForm(Icon appIcon)
        {
            Text = "Installation de Kitsune Académie v" + KitsuneBuildInfo.Version;
            Size = new Size(540, 415);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(255, 253, 249);
            if (appIcon != null) Icon = appIcon;

            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 76,
                BackColor = Color.FromArgb(249, 115, 22)
            };

            Label title = new Label
            {
                Text = "Installer Kitsune Académie  v" + KitsuneBuildInfo.Version,
                Font = new Font("Segoe UI", 15.5f, FontStyle.Bold),
                ForeColor = Color.White,
                AutoSize = true,
                Location = new Point(22, 12)
            };
            Label subtitle = new Label
            {
                Text = "Application éducative autonome • Mises à jour automatiques • Windows 10 / 11",
                Font = new Font("Segoe UI", 9.2f, FontStyle.Regular),
                ForeColor = Color.FromArgb(255, 237, 213),
                AutoSize = true,
                Location = new Point(24, 44)
            };
            header.Controls.Add(title);
            header.Controls.Add(subtitle);
            Controls.Add(header);

            Label dirLabel = new Label
            {
                Text = "Dossier d'installation :",
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                ForeColor = Color.FromArgb(30, 41, 59),
                AutoSize = true,
                Location = new Point(24, 94)
            };
            Controls.Add(dirLabel);

            string defaultDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Programs",
                "KitsuneAcademie"
            );

            _dirBox = new TextBox
            {
                Text = defaultDir,
                Font = new Font("Segoe UI", 9.5f),
                Size = new Size(370, 26),
                Location = new Point(24, 118)
            };
            Controls.Add(_dirBox);

            _browseBtn = new Button
            {
                Text = "Parcourir...",
                Font = new Font("Segoe UI", 9f),
                Size = new Size(100, 26),
                Location = new Point(402, 117),
                BackColor = Color.White,
                FlatStyle = FlatStyle.System
            };
            _browseBtn.Click += (s, e) =>
            {
                using (FolderBrowserDialog fbd = new FolderBrowserDialog())
                {
                    fbd.SelectedPath = _dirBox.Text;
                    if (fbd.ShowDialog() == DialogResult.OK)
                    {
                        _dirBox.Text = Path.Combine(fbd.SelectedPath, "KitsuneAcademie");
                    }
                }
            };
            Controls.Add(_browseBtn);

            _chkDesktop = new CheckBox
            {
                Text = "Créer une icône sur le Bureau (lance le serveur + le navigateur)",
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                ForeColor = Color.FromArgb(30, 41, 59),
                Checked = true,
                AutoSize = true,
                Location = new Point(24, 162)
            };
            Controls.Add(_chkDesktop);

            _chkStartMenu = new CheckBox
            {
                Text = "Créer un raccourci dans le Menu Démarrer",
                Font = new Font("Segoe UI", 9.5f),
                ForeColor = Color.FromArgb(51, 65, 85),
                Checked = true,
                AutoSize = true,
                Location = new Point(24, 192)
            };
            Controls.Add(_chkStartMenu);

            _chkLaunchNow = new CheckBox
            {
                Text = "Lancer Kitsune Académie dès la fin de l'installation",
                Font = new Font("Segoe UI", 9.5f),
                ForeColor = Color.FromArgb(51, 65, 85),
                Checked = true,
                AutoSize = true,
                Location = new Point(24, 222)
            };
            Controls.Add(_chkLaunchNow);

            _statusLabel = new Label
            {
                Text = "Prêt à installer (v" + KitsuneBuildInfo.Version + ").",
                Font = new Font("Segoe UI", 9f),
                ForeColor = Color.FromArgb(100, 116, 139),
                AutoSize = true,
                Location = new Point(24, 262)
            };
            Controls.Add(_statusLabel);

            _progressBar = new ProgressBar
            {
                Location = new Point(24, 285),
                Size = new Size(478, 20),
                Minimum = 0,
                Maximum = 100,
                Value = 0
            };
            Controls.Add(_progressBar);

            _installBtn = new Button
            {
                Text = "Installer maintenant",
                Font = new Font("Segoe UI", 11f, FontStyle.Bold),
                BackColor = Color.FromArgb(22, 163, 74),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Size = new Size(230, 42),
                Location = new Point(272, 320),
                Cursor = Cursors.Hand
            };
            _installBtn.FlatAppearance.BorderSize = 0;
            _installBtn.Click += OnInstallClick;
            Controls.Add(_installBtn);

            Button cancelBtn = new Button
            {
                Text = "Fermer",
                Font = new Font("Segoe UI", 9.5f),
                BackColor = Color.FromArgb(241, 245, 249),
                ForeColor = Color.FromArgb(71, 85, 105),
                FlatStyle = FlatStyle.Flat,
                Size = new Size(110, 42),
                Location = new Point(150, 320),
                Cursor = Cursors.Hand
            };
            cancelBtn.FlatAppearance.BorderColor = Color.FromArgb(203, 213, 225);
            cancelBtn.Click += (s, e) => Close();
            Controls.Add(cancelBtn);
        }

        private void OnInstallClick(object sender, EventArgs e)
        {
            string targetDir = _dirBox.Text.Trim();
            if (string.IsNullOrEmpty(targetDir))
            {
                MessageBox.Show("Veuillez choisir un dossier d'installation valide.", "Installation", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }

            _installBtn.Enabled = false;
            _browseBtn.Enabled = false;
            _dirBox.ReadOnly = true;

            try
            {
                InstallerEngine.PerformInstall(
                    targetDir,
                    _chkDesktop.Checked,
                    _chkStartMenu.Checked,
                    (pct, msg) =>
                    {
                        _progressBar.Value = Math.Min(100, Math.Max(0, pct));
                        _statusLabel.Text = msg;
                        Application.DoEvents();
                    }
                );

                string launcherPath = Path.Combine(targetDir, "KitsuneAcademie.exe");
                if (_chkLaunchNow.Checked && File.Exists(launcherPath))
                {
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = launcherPath,
                        Arguments = "--skip-update-check",
                        WorkingDirectory = targetDir,
                        UseShellExecute = true
                    });
                    Close();
                }
                else
                {
                    MessageBox.Show(
                        "Kitsune Académie v" + KitsuneBuildInfo.Version + " a été installé avec succès !\n\nVous pouvez maintenant le lancer depuis l'icône « Kitsune Académie » présente sur votre Bureau.",
                        "Installation réussie",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information
                    );
                    Close();
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Une erreur est survenue pendant l'installation :\n" + ex.Message,
                    "Erreur d'installation",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                _installBtn.Enabled = true;
                _browseBtn.Enabled = true;
                _dirBox.ReadOnly = false;
            }
        }
    }

    public static class Program
    {
        [STAThread]
        public static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            Icon appIcon = null;
            try { appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            string defaultTargetDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Programs",
                "KitsuneAcademie"
            );

            // Mode mise à jour transparente déclenchée par le lanceur : /UPDATE /D="..." [/CLEANUP="..."]
            if (args != null && args.Length > 0 && args[0].Equals("/UPDATE", StringComparison.OrdinalIgnoreCase))
            {
                string targetDir = defaultTargetDir;
                string cleanupPath = null;
                for (int i = 1; i < args.Length; i++)
                {
                    if (args[i].StartsWith("/D=", StringComparison.OrdinalIgnoreCase))
                    {
                        targetDir = args[i].Substring(3).Trim('"');
                    }
                    else if (args[i].StartsWith("/CLEANUP=", StringComparison.OrdinalIgnoreCase))
                    {
                        cleanupPath = args[i].Substring(9).Trim('"');
                    }
                }
                Application.Run(new SeamlessUpdateForm(targetDir, cleanupPath, appIcon));
                return;
            }

            // Mode silencieux CLI : Setup_Kitsune_Academie.exe /S [/D=C:\chemin]
            if (args != null && args.Length > 0 && args[0].Equals("/S", StringComparison.OrdinalIgnoreCase))
            {
                string targetDir = defaultTargetDir;
                bool createDesktop = true;
                for (int i = 1; i < args.Length; i++)
                {
                    if (args[i].StartsWith("/D=", StringComparison.OrdinalIgnoreCase))
                    {
                        targetDir = args[i].Substring(3).Trim('"');
                    }
                    else if (args[i].Equals("/NODESKTOP", StringComparison.OrdinalIgnoreCase))
                    {
                        createDesktop = false;
                    }
                }
                InstallerEngine.PerformInstall(targetDir, createDesktop, false, (p, m) => { });
                return;
            }

            Application.Run(new SetupForm(appIcon));
        }
    }
}
