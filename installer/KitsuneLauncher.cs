using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Kitsune Académie")]
[assembly: AssemblyDescription("Serveur local et lanceur auto-updaté Kitsune Académie")]
[assembly: AssemblyProduct("Kitsune Académie")]

namespace KitsuneLauncher
{
    public class UpdateCandidate
    {
        public string VersionString;
        public Version ParsedVersion;
        public string DownloadUrl;
        public string AssetFileName;
        public string ReleaseNotes;
    }

    /// <summary>
    /// Vérificateur et téléchargeur de mises à jour via l'API officielle GitHub Releases :
    /// https://api.github.com/repos/{GitHubRepo}/releases/latest
    /// </summary>
    public static class GitHubReleaseUpdater
    {
        private const string UserAgent = "KitsuneAcademieUpdater/1.1 (Windows NT 10.0; Win64; x64)";

        public static void ConfigureTls()
        {
            try
            {
                // Autoriser uniquement TLS 1.2 (3072) et TLS 1.3 (12288) — refuser TLS 1.0/1.1
                ServicePointManager.SecurityProtocol = (SecurityProtocolType)12288 | (SecurityProtocolType)3072;
            }
            catch
            {
                ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072;
            }
        }

        public static bool IsTrustedGitHubAssetUrl(string url)
        {
            if (string.IsNullOrEmpty(url) || string.IsNullOrEmpty(KitsuneBuildInfo.GitHubRepo)) return false;
            Uri parsed;
            if (!Uri.TryCreate(url, UriKind.Absolute, out parsed)) return false;
            if (!string.Equals(parsed.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase)) return false;

            string expectedPrefix = "/" + KitsuneBuildInfo.GitHubRepo.Trim('/') + "/releases/download/";
            if (string.Equals(parsed.Host, "github.com", StringComparison.OrdinalIgnoreCase))
            {
                return parsed.AbsolutePath.StartsWith(expectedPrefix, StringComparison.OrdinalIgnoreCase) &&
                       parsed.AbsolutePath.EndsWith(".exe", StringComparison.OrdinalIgnoreCase);
            }
            return false;
        }

        public static Version NormalizeVersion(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return new Version(0, 0, 0, 0);
            string clean = raw.Trim().TrimStart('v', 'V');
            Match m = Regex.Match(clean, @"^(\d+)\.(\d+)(?:\.(\d+))?(?:\.(\d+))?");
            if (!m.Success) return new Version(0, 0, 0, 0);

            int major = int.Parse(m.Groups[1].Value);
            int minor = int.Parse(m.Groups[2].Value);
            int build = m.Groups[3].Success ? int.Parse(m.Groups[3].Value) : 0;
            int rev = m.Groups[4].Success ? int.Parse(m.Groups[4].Value) : 0;
            return new Version(major, minor, build, rev);
        }

        public static bool HasNetworkConnection()
        {
            try
            {
                return NetworkInterface.GetIsNetworkAvailable();
            }
            catch
            {
                return true;
            }
        }

        private static string UnescapeJsonString(string raw)
        {
            if (string.IsNullOrEmpty(raw)) return "";
            return raw
                .Replace("\\r\\n", "\n")
                .Replace("\\n", "\n")
                .Replace("\\r", "")
                .Replace("\\\"", "\"")
                .Replace("\\/", "/")
                .Replace("\\\\", "\\")
                .Trim();
        }

        public static UpdateCandidate CheckForUpdate(int timeoutMs = 3800)
        {
            if (string.IsNullOrEmpty(KitsuneBuildInfo.GitHubRepo)) return null;
            if (!HasNetworkConnection()) return null;

            ConfigureTls();

            string apiUrl = "https://api.github.com/repos/" + KitsuneBuildInfo.GitHubRepo.Trim('/') + "/releases/latest";
            HttpWebRequest req = (HttpWebRequest)WebRequest.Create(apiUrl);
            req.Method = "GET";
            req.UserAgent = UserAgent;
            req.Accept = "application/vnd.github+json";
            req.Timeout = timeoutMs;
            req.ReadWriteTimeout = timeoutMs;
            req.AllowAutoRedirect = true;

            string json;
            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
            using (Stream s = resp.GetResponseStream())
            using (StreamReader sr = new StreamReader(s, Encoding.UTF8))
            {
                json = sr.ReadToEnd();
            }

            if (string.IsNullOrEmpty(json)) return null;

            // Extraire tag_name (ex: "v1.2.0" ou "1.2.0")
            Match mTag = Regex.Match(json, @"""tag_name""\s*:\s*""([^""]+)""");
            if (!mTag.Success) return null;

            string rawTag = mTag.Groups[1].Value.Trim();
            string cleanVerStr = rawTag.TrimStart('v', 'V');
            Version remoteVersion = NormalizeVersion(cleanVerStr);
            Version currentVersion = NormalizeVersion(KitsuneBuildInfo.Version);

            if (remoteVersion <= currentVersion)
            {
                return null;
            }

            // Extraire browser_download_url pointant vers l'installateur .exe
            MatchCollection assetUrls = Regex.Matches(
                json,
                @"""browser_download_url""\s*:\s*""(https://[^""]+\.exe)"""
            );

            string chosenUrl = null;
            string chosenName = null;
            foreach (Match m in assetUrls)
            {
                string url = UnescapeJsonString(m.Groups[1].Value);
                if (!IsTrustedGitHubAssetUrl(url)) continue;
                string fileName = Path.GetFileName(new Uri(url).AbsolutePath);
                if (fileName.IndexOf("Uninstall", StringComparison.OrdinalIgnoreCase) >= 0) continue;
                chosenUrl = url;
                chosenName = fileName;
                if (fileName.IndexOf("Setup", StringComparison.OrdinalIgnoreCase) >= 0) break;
            }

            if (string.IsNullOrEmpty(chosenUrl)) return null;

            string notes = null;
            Match mBody = Regex.Match(json, @"""body""\s*:\s*""((?:[^""\\]|\\.)*)""");
            if (mBody.Success)
            {
                notes = UnescapeJsonString(mBody.Groups[1].Value);
                if (notes.Length > 180) notes = notes.Substring(0, 177) + "...";
            }

            return new UpdateCandidate
            {
                VersionString = cleanVerStr,
                ParsedVersion = remoteVersion,
                DownloadUrl = chosenUrl,
                AssetFileName = chosenName,
                ReleaseNotes = notes
            };
        }

        public static void DownloadInstaller(string downloadUrl, string destPath, Action<int, string> onProgress)
        {
            if (!IsTrustedGitHubAssetUrl(downloadUrl))
            {
                throw new InvalidOperationException("URL de mise à jour non autorisée.");
            }
            ConfigureTls();
            string partPath = destPath + ".part";
            if (File.Exists(partPath)) File.Delete(partPath);

            if (onProgress != null) onProgress(5, "Connexion à GitHub Releases...");

            HttpWebRequest req = (HttpWebRequest)WebRequest.Create(downloadUrl);
            req.Method = "GET";
            req.UserAgent = UserAgent;
            req.AllowAutoRedirect = true;
            req.Timeout = 20000;
            req.ReadWriteTimeout = 30000;

            using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
            {
                long totalBytes = resp.ContentLength;
                using (Stream netStream = resp.GetResponseStream())
                using (FileStream fs = new FileStream(partPath, FileMode.Create, FileAccess.Write, FileShare.None))
                {
                    byte[] buffer = new byte[16384];
                    long downloaded = 0;
                    int read;
                    while ((read = netStream.Read(buffer, 0, buffer.Length)) > 0)
                    {
                        fs.Write(buffer, 0, read);
                        downloaded += read;

                        if (onProgress != null)
                        {
                            int kb = (int)(downloaded / 1024);
                            if (totalBytes > 0)
                            {
                                int pct = (int)Math.Min(98, (downloaded * 96L) / totalBytes);
                                int totalKb = (int)(totalBytes / 1024);
                                onProgress(pct, "Téléchargement de la mise à jour... (" + kb + " Ko / " + totalKb + " Ko)");
                            }
                            else
                            {
                                int pseudoPct = Math.Min(90, 15 + kb / 10);
                                onProgress(pseudoPct, "Téléchargement de la mise à jour... (" + kb + " Ko)");
                            }
                        }
                    }
                }
            }

            // Vérification de l'en-tête exécutable Windows PE ("MZ")
            FileInfo fi = new FileInfo(partPath);
            if (!fi.Exists || fi.Length < 80 * 1024)
            {
                if (fi.Exists) fi.Delete();
                throw new InvalidOperationException("Le fichier téléchargé depuis GitHub Releases est incomplet.");
            }

            byte[] magic = new byte[2];
            using (FileStream checkFs = new FileStream(partPath, FileMode.Open, FileAccess.Read, FileShare.Read))
            {
                checkFs.Read(magic, 0, 2);
            }
            if (magic[0] != 0x4D || magic[1] != 0x5A)
            {
                File.Delete(partPath);
                throw new InvalidOperationException("Le fichier reçu n'est pas un exécutable Windows valide.");
            }

            if (File.Exists(destPath)) File.Delete(destPath);
            File.Move(partPath, destPath);
            if (onProgress != null) onProgress(100, "Téléchargement terminé et vérifié !");
        }
    }

    /// <summary>
    /// Fenêtre proposant le téléchargement et l'installation transparente d'une nouvelle version GitHub Release.
    /// </summary>
    public class UpdateDialogForm : Form
    {
        private readonly UpdateCandidate _candidate;
        private readonly Button _updateBtn;
        private readonly Button _skipBtn;
        private readonly ProgressBar _progressBar;
        private readonly Label _statusLabel;
        public string DownloadedInstallerPath { get; private set; }

        public UpdateDialogForm(UpdateCandidate candidate, Icon appIcon)
        {
            _candidate = candidate;

            Text = "Mise à jour disponible — Kitsune Académie";
            Size = new Size(500, 310);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            TopMost = true;
            BackColor = Color.FromArgb(255, 253, 249);
            if (appIcon != null) Icon = appIcon;

            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 72,
                BackColor = Color.FromArgb(79, 70, 229)
            };

            Label title = new Label
            {
                Text = "Nouvelle version disponible (v" + candidate.VersionString + ")",
                Font = new Font("Segoe UI", 14f, FontStyle.Bold),
                ForeColor = Color.White,
                AutoSize = true,
                Location = new Point(20, 12)
            };
            Label sub = new Label
            {
                Text = "Version installée : v" + KitsuneBuildInfo.Version + "   →   Nouvelle version : v" + candidate.VersionString,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Regular),
                ForeColor = Color.FromArgb(224, 231, 255),
                AutoSize = true,
                Location = new Point(22, 42)
            };
            header.Controls.Add(title);
            header.Controls.Add(sub);
            Controls.Add(header);

            string descText = "Une nouvelle version de Kitsune Académie est disponible.\n" +
                              "Toute la progression, les étoiles et les réglages parents sont conservés.";
            if (!string.IsNullOrEmpty(candidate.ReleaseNotes))
            {
                descText = candidate.ReleaseNotes;
            }

            Label descLabel = new Label
            {
                Text = descText,
                Font = new Font("Segoe UI", 9.2f),
                ForeColor = Color.FromArgb(51, 65, 85),
                Size = new Size(444, 54),
                Location = new Point(22, 86)
            };
            Controls.Add(descLabel);

            _statusLabel = new Label
            {
                Text = "Voulez-vous installer cette mise à jour avant de lancer l'application ?",
                Font = new Font("Segoe UI", 9f, FontStyle.Bold),
                ForeColor = Color.FromArgb(79, 70, 229),
                AutoSize = true,
                Location = new Point(22, 148)
            };
            Controls.Add(_statusLabel);

            _progressBar = new ProgressBar
            {
                Location = new Point(22, 174),
                Size = new Size(440, 20),
                Minimum = 0,
                Maximum = 100,
                Value = 0
            };
            Controls.Add(_progressBar);

            _updateBtn = new Button
            {
                Text = "Mettre à jour maintenant",
                Font = new Font("Segoe UI", 10f, FontStyle.Bold),
                BackColor = Color.FromArgb(22, 163, 74),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Size = new Size(245, 42),
                Location = new Point(217, 212),
                Cursor = Cursors.Hand
            };
            _updateBtn.FlatAppearance.BorderSize = 0;
            _updateBtn.Click += OnUpdateNowClick;
            Controls.Add(_updateBtn);

            _skipBtn = new Button
            {
                Text = "Plus tard (Lancer)",
                Font = new Font("Segoe UI", 9.5f),
                BackColor = Color.FromArgb(241, 245, 249),
                ForeColor = Color.FromArgb(71, 85, 105),
                FlatStyle = FlatStyle.Flat,
                Size = new Size(180, 42),
                Location = new Point(22, 212),
                Cursor = Cursors.Hand
            };
            _skipBtn.FlatAppearance.BorderColor = Color.FromArgb(203, 213, 225);
            _skipBtn.Click += (s, e) =>
            {
                DialogResult = DialogResult.Cancel;
                Close();
            };
            Controls.Add(_skipBtn);
        }

        private void OnUpdateNowClick(object sender, EventArgs e)
        {
            _updateBtn.Enabled = false;
            _skipBtn.Enabled = false;
            TopMost = false;

            string tempPath = Path.Combine(
                Path.GetTempPath(),
                "KitsuneAcademie_Update_v" + _candidate.VersionString + ".exe"
            );

            Thread worker = new Thread(() =>
            {
                try
                {
                    GitHubReleaseUpdater.DownloadInstaller(
                        _candidate.DownloadUrl,
                        tempPath,
                        (pct, msg) =>
                        {
                            try
                            {
                                BeginInvoke((Action)(() =>
                                {
                                    _progressBar.Value = Math.Max(0, Math.Min(100, pct));
                                    _statusLabel.Text = msg;
                                }));
                            }
                            catch { }
                        }
                    );

                    BeginInvoke((Action)(() =>
                    {
                        _progressBar.Value = 100;
                        _statusLabel.Text = "Lancement de l'installation transparente...";
                        DownloadedInstallerPath = tempPath;
                        DialogResult = DialogResult.OK;
                        Close();
                    }));
                }
                catch (Exception ex)
                {
                    try
                    {
                        BeginInvoke((Action)(() =>
                        {
                            MessageBox.Show(
                                "La mise à jour n'a pas pu être téléchargée :\n" + ex.Message +
                                "\n\nLa version actuelle (v" + KitsuneBuildInfo.Version + ") va démarrer normalement.",
                                "Mise à jour Kitsune Académie",
                                MessageBoxButtons.OK,
                                MessageBoxIcon.Warning
                            );
                            DialogResult = DialogResult.Cancel;
                            Close();
                        }));
                    }
                    catch { }
                }
            });
            worker.IsBackground = true;
            worker.Start();
        }
    }

    public class StaticHttpServer
    {
        private readonly string _rootDir;
        private readonly string _storageDir;
        private readonly string _storageFilePath;
        private readonly string _storageBackupPath;
        private readonly string _storageTmpPath;
        private static readonly object StorageLock = new object();
        private bool _storageLoaded = false;
        private long _storageRevision = 0;
        private string _storageUpdatedAt = null;
        private Dictionary<string, string> _storageEntries = new Dictionary<string, string>(StringComparer.Ordinal);
        private static readonly HashSet<string> DeviceLocalKeys = new HashSet<string>(StringComparer.Ordinal)
        {
            "kitsune_active_profile_id",
            "kitsune_active_level",
            "kitsune_preferred_voice",
            "kitsune_last_updated_at"
        };
        private const int MaxStoragePayloadBytes = 5 * 1024 * 1024; // 5 Mo
        private TcpListener _listener;
        private Thread _acceptThread;
        private volatile bool _running;
        public int Port { get; private set; }

        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".htm",  "text/html; charset=utf-8" },
            { ".js",   "application/javascript; charset=utf-8" },
            { ".mjs",  "application/javascript; charset=utf-8" },
            { ".css",  "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".svg",  "image/svg+xml" },
            { ".png",  "image/png" },
            { ".jpg",  "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".gif",  "image/gif" },
            { ".ico",  "image/x-icon" },
            { ".woff", "font/woff" },
            { ".woff2","font/woff2" },
            { ".ttf",  "font/ttf" },
            { ".txt",  "text/plain; charset=utf-8" }
        };

        public StaticHttpServer(string rootDir, string customStorageDir = null)
        {
            string full = Path.GetFullPath(rootDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
            _rootDir = full + Path.DirectorySeparatorChar;
            _storageDir = !string.IsNullOrEmpty(customStorageDir)
                ? customStorageDir
                : Path.Combine(
                    Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                        "KitsuneAcademie"
                    ),
                    "data"
                );
            _storageFilePath = Path.Combine(_storageDir, "kitsune_state.json");
            _storageBackupPath = Path.Combine(_storageDir, "kitsune_state.backup.json");
            _storageTmpPath = Path.Combine(_storageDir, "kitsune_state.json.tmp");
            try
            {
                Directory.CreateDirectory(_storageDir);
            }
            catch { }
        }

        public static bool IsAllowedLocalOrPrivateLanIp(IPAddress addr)
        {
            if (addr == null) return false;
            if (IPAddress.IsLoopback(addr)) return true;

            if (addr.AddressFamily == AddressFamily.InterNetworkV6)
            {
                if (addr.IsIPv6LinkLocal || addr.IsIPv6SiteLocal) return true;
                byte[] b6 = addr.GetAddressBytes();
                // IPv4-mapped IPv6 ::ffff:a.b.c.d
                if (b6.Length == 16 &&
                    b6[0] == 0 && b6[1] == 0 && b6[2] == 0 && b6[3] == 0 &&
                    b6[4] == 0 && b6[5] == 0 && b6[6] == 0 && b6[7] == 0 &&
                    b6[8] == 0 && b6[9] == 0 && b6[10] == 0xFF && b6[11] == 0xFF)
                {
                    addr = new IPAddress(new byte[] { b6[12], b6[13], b6[14], b6[15] });
                }
                else
                {
                    // Unique Local Address fc00::/7
                    return b6.Length == 16 && ((b6[0] & 0xFE) == 0xFC);
                }
            }

            if (addr.AddressFamily == AddressFamily.InterNetwork)
            {
                byte[] b = addr.GetAddressBytes();
                if (b[0] == 127) return true;                                  // 127.0.0.0/8
                if (b[0] == 10) return true;                                   // 10.0.0.0/8
                if (b[0] == 192 && b[1] == 168) return true;                   // 192.168.0.0/16
                if (b[0] == 172 && b[1] >= 16 && b[1] <= 31) return true;      // 172.16.0.0/12
                if (b[0] == 169 && b[1] == 254) return true;                   // 169.254.0.0/16
            }

            return false;
        }

        public static string DetectPrimaryLanIPv4()
        {
            try
            {
                string fallbackIp = null;
                foreach (NetworkInterface ni in NetworkInterface.GetAllNetworkInterfaces())
                {
                    if (ni.OperationalStatus != OperationalStatus.Up) continue;
                    if (ni.NetworkInterfaceType == NetworkInterfaceType.Loopback ||
                        ni.NetworkInterfaceType == NetworkInterfaceType.Tunnel) continue;

                    string desc = (ni.Description + " " + ni.Name).ToLowerInvariant();
                    if (desc.Contains("virtual") || desc.Contains("vmware") || desc.Contains("vbox") ||
                        desc.Contains("hyper-v") || desc.Contains("wsl")) continue;

                    IPInterfaceProperties props = ni.GetIPProperties();
                    bool hasGateway = props.GatewayAddresses != null && props.GatewayAddresses.Count > 0;

                    foreach (UnicastIPAddressInformation ua in props.UnicastAddresses)
                    {
                        if (ua.Address.AddressFamily != AddressFamily.InterNetwork) continue;
                        byte[] b = ua.Address.GetAddressBytes();
                        bool isPrivate = (b[0] == 192 && b[1] == 168) ||
                                         (b[0] == 10) ||
                                         (b[0] == 172 && b[1] >= 16 && b[1] <= 31);
                        if (!isPrivate) continue;

                        if (hasGateway && b[0] == 192 && b[1] == 168)
                        {
                            return ua.Address.ToString();
                        }
                        if (hasGateway && fallbackIp == null)
                        {
                            fallbackIp = ua.Address.ToString();
                        }
                        else if (fallbackIp == null)
                        {
                            fallbackIp = ua.Address.ToString();
                        }
                    }
                }
                return fallbackIp;
            }
            catch
            {
                return null;
            }
        }

        public int Start(int preferredPort)
        {
            int[] candidates = new int[] { preferredPort, 5174, 5175, 5176, 5177, 5178, 0 };
            Exception lastErr = null;

            foreach (int p in candidates)
            {
                try
                {
                    // Écoute double pile IPv6 + IPv4 (DualMode) sur toutes les interfaces locales :
                    // - répond à localhost en IPv6 (::1) ET IPv4 (127.0.0.1) ainsi qu'aux tablettes Wi-Fi (192.168.x.x)
                    // - détecte tout conflit de port même si un autre serveur n'occupe que ::1 (ex: Vite dev)
                    // Filtrage strict dans HandleClient aux seules IP privées du réseau local (RFC 1918 / Loopback).
                    TcpListener l;
                    try
                    {
                        l = new TcpListener(IPAddress.IPv6Any, p);
                        l.Server.DualMode = true;
                        l.Server.ExclusiveAddressUse = true;
                    }
                    catch
                    {
                        l = new TcpListener(IPAddress.Any, p);
                        l.Server.ExclusiveAddressUse = true;
                    }
                    l.Start();
                    _listener = l;
                    Port = ((IPEndPoint)l.LocalEndpoint).Port;
                    _running = true;
                    _acceptThread = new Thread(AcceptLoop) { IsBackground = true };
                    _acceptThread.Start();
                    return Port;
                }
                catch (Exception ex)
                {
                    lastErr = ex;
                }
            }

            throw new InvalidOperationException("Impossible de démarrer le serveur local : " + (lastErr != null ? lastErr.Message : ""));
        }

        public void Stop()
        {
            _running = false;
            try { if (_listener != null) _listener.Stop(); } catch { }
        }

        private void AcceptLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(HandleClient, client);
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static bool ReadHttpRequest(
            NetworkStream stream,
            out string method,
            out string rawUrl,
            out int contentLength,
            out byte[] initialBodyBytes
        )
        {
            method = null;
            rawUrl = null;
            contentLength = 0;
            initialBodyBytes = new byte[0];

            const int maxHeaderBytes = 64 * 1024;
            using (MemoryStream headerMem = new MemoryStream())
            {
                byte[] buf = new byte[4096];
                int headerEndIdx = -1;

                while (headerMem.Length < maxHeaderBytes)
                {
                    int read = stream.Read(buf, 0, buf.Length);
                    if (read <= 0) break;
                    headerMem.Write(buf, 0, read);

                    byte[] current = headerMem.ToArray();
                    for (int i = 0; i <= current.Length - 4; i++)
                    {
                        if (current[i] == 13 && current[i + 1] == 10 && current[i + 2] == 13 && current[i + 3] == 10)
                        {
                            headerEndIdx = i;
                            break;
                        }
                    }
                    if (headerEndIdx >= 0)
                    {
                        int bodyStart = headerEndIdx + 4;
                        int leftover = current.Length - bodyStart;
                        if (leftover > 0)
                        {
                            initialBodyBytes = new byte[leftover];
                            Buffer.BlockCopy(current, bodyStart, initialBodyBytes, 0, leftover);
                        }
                        string headerText = Encoding.ASCII.GetString(current, 0, headerEndIdx);
                        string[] lines = headerText.Split(new string[] { "\r\n" }, StringSplitOptions.None);
                        if (lines.Length == 0 || string.IsNullOrEmpty(lines[0])) return false;

                        string[] parts = lines[0].Split(' ');
                        if (parts.Length < 2) return false;
                        method = parts[0].ToUpperInvariant();
                        rawUrl = parts[1];

                        for (int l = 1; l < lines.Length; l++)
                        {
                            int colon = lines[l].IndexOf(':');
                            if (colon <= 0) continue;
                            string hName = lines[l].Substring(0, colon).Trim();
                            string hVal = lines[l].Substring(colon + 1).Trim();
                            if (hName.Equals("Content-Length", StringComparison.OrdinalIgnoreCase))
                            {
                                int parsedLen;
                                if (int.TryParse(hVal, out parsedLen))
                                {
                                    contentLength = parsedLen;
                                }
                                else
                                {
                                    return false;
                                }
                            }
                        }
                        return true;
                    }
                }
            }
            return false;
        }

        private static byte[] ReadExactBody(NetworkStream stream, byte[] initialBodyBytes, int contentLength)
        {
            byte[] result = new byte[contentLength];
            int copied = Math.Min(initialBodyBytes.Length, contentLength);
            if (copied > 0)
            {
                Buffer.BlockCopy(initialBodyBytes, 0, result, 0, copied);
            }
            int offset = copied;
            while (offset < contentLength)
            {
                int read = stream.Read(result, offset, contentLength - offset);
                if (read <= 0) break;
                offset += read;
            }
            if (offset < contentLength)
            {
                return null;
            }
            return result;
        }

        private static bool IsSyncableKitsuneKey(string key)
        {
            if (string.IsNullOrEmpty(key)) return false;
            if (!key.StartsWith("kitsune_", StringComparison.Ordinal)) return false;
            return !DeviceLocalKeys.Contains(key);
        }

        private static string EscapeJsonString(string s)
        {
            if (s == null) return "null";
            StringBuilder sb = new StringBuilder(s.Length + 16);
            sb.Append('"');
            for (int i = 0; i < s.Length; i++)
            {
                char c = s[i];
                switch (c)
                {
                    case '"': sb.Append("\\\""); break;
                    case '\\': sb.Append("\\\\"); break;
                    case '\b': sb.Append("\\b"); break;
                    case '\f': sb.Append("\\f"); break;
                    case '\n': sb.Append("\\n"); break;
                    case '\r': sb.Append("\\r"); break;
                    case '\t': sb.Append("\\t"); break;
                    default:
                        if (c < 0x20)
                        {
                            sb.Append("\\u").Append(((int)c).ToString("x4"));
                        }
                        else
                        {
                            sb.Append(c);
                        }
                        break;
                }
            }
            sb.Append('"');
            return sb.ToString();
        }

        private sealed class MiniJsonParser
        {
            private readonly string _s;
            private int _pos;

            private MiniJsonParser(string s)
            {
                _s = s;
                _pos = 0;
            }

            public static object Parse(string json)
            {
                if (string.IsNullOrEmpty(json)) return null;
                MiniJsonParser p = new MiniJsonParser(json);
                object val = p.ParseValue();
                p.SkipWhitespace();
                if (p._pos != p._s.Length) return null;
                return val;
            }

            private void SkipWhitespace()
            {
                while (_pos < _s.Length)
                {
                    char c = _s[_pos];
                    if (c == ' ' || c == '\t' || c == '\r' || c == '\n') _pos++;
                    else break;
                }
            }

            private object ParseValue()
            {
                SkipWhitespace();
                if (_pos >= _s.Length) return null;
                char c = _s[_pos];
                if (c == '{') return ParseObject();
                if (c == '[') return ParseArray();
                if (c == '"') return ParseString();
                if (c == 't' && _s.Length - _pos >= 4 && _s.Substring(_pos, 4) == "true") { _pos += 4; return true; }
                if (c == 'f' && _s.Length - _pos >= 5 && _s.Substring(_pos, 5) == "false") { _pos += 5; return false; }
                if (c == 'n' && _s.Length - _pos >= 4 && _s.Substring(_pos, 4) == "null") { _pos += 4; return null; }
                if (c == '-' || (c >= '0' && c <= '9')) return ParseNumber();
                throw new FormatException("Unexpected JSON token");
            }

            private Dictionary<string, object> ParseObject()
            {
                Dictionary<string, object> dict = new Dictionary<string, object>(StringComparer.Ordinal);
                _pos++; // '{'
                SkipWhitespace();
                if (_pos < _s.Length && _s[_pos] == '}')
                {
                    _pos++;
                    return dict;
                }
                while (true)
                {
                    SkipWhitespace();
                    if (_pos >= _s.Length || _s[_pos] != '"') throw new FormatException("Expected string key");
                    string key = ParseString();
                    SkipWhitespace();
                    if (_pos >= _s.Length || _s[_pos] != ':') throw new FormatException("Expected ':'");
                    _pos++;
                    object val = ParseValue();
                    dict[key] = val;
                    SkipWhitespace();
                    if (_pos >= _s.Length) throw new FormatException("Unterminated object");
                    if (_s[_pos] == ',') { _pos++; continue; }
                    if (_s[_pos] == '}') { _pos++; break; }
                    throw new FormatException("Expected ',' or '}'");
                }
                return dict;
            }

            private List<object> ParseArray()
            {
                List<object> list = new List<object>();
                _pos++; // '['
                SkipWhitespace();
                if (_pos < _s.Length && _s[_pos] == ']')
                {
                    _pos++;
                    return list;
                }
                while (true)
                {
                    list.Add(ParseValue());
                    SkipWhitespace();
                    if (_pos >= _s.Length) throw new FormatException("Unterminated array");
                    if (_s[_pos] == ',') { _pos++; continue; }
                    if (_s[_pos] == ']') { _pos++; break; }
                    throw new FormatException("Expected ',' or ']'");
                }
                return list;
            }

            private string ParseString()
            {
                _pos++; // '"'
                StringBuilder sb = new StringBuilder();
                while (_pos < _s.Length)
                {
                    char c = _s[_pos++];
                    if (c == '"') return sb.ToString();
                    if (c == '\\')
                    {
                        if (_pos >= _s.Length) throw new FormatException("Unterminated escape");
                        char esc = _s[_pos++];
                        switch (esc)
                        {
                            case '"': sb.Append('"'); break;
                            case '\\': sb.Append('\\'); break;
                            case '/': sb.Append('/'); break;
                            case 'b': sb.Append('\b'); break;
                            case 'f': sb.Append('\f'); break;
                            case 'n': sb.Append('\n'); break;
                            case 'r': sb.Append('\r'); break;
                            case 't': sb.Append('\t'); break;
                            case 'u':
                                if (_pos + 4 > _s.Length) throw new FormatException("Invalid unicode escape");
                                int code = Convert.ToInt32(_s.Substring(_pos, 4), 16);
                                _pos += 4;
                                sb.Append((char)code);
                                break;
                            default:
                                throw new FormatException("Invalid escape char");
                        }
                    }
                    else
                    {
                        sb.Append(c);
                    }
                }
                throw new FormatException("Unterminated string");
            }

            private object ParseNumber()
            {
                int start = _pos;
                if (_s[_pos] == '-') _pos++;
                while (_pos < _s.Length && _s[_pos] >= '0' && _s[_pos] <= '9') _pos++;
                bool isFloat = false;
                if (_pos < _s.Length && _s[_pos] == '.')
                {
                    isFloat = true;
                    _pos++;
                    while (_pos < _s.Length && _s[_pos] >= '0' && _s[_pos] <= '9') _pos++;
                }
                if (_pos < _s.Length && (_s[_pos] == 'e' || _s[_pos] == 'E'))
                {
                    isFloat = true;
                    _pos++;
                    if (_pos < _s.Length && (_s[_pos] == '+' || _s[_pos] == '-')) _pos++;
                    while (_pos < _s.Length && _s[_pos] >= '0' && _s[_pos] <= '9') _pos++;
                }
                string numStr = _s.Substring(start, _pos - start);
                if (!isFloat)
                {
                    long lVal;
                    if (long.TryParse(numStr, System.Globalization.NumberStyles.Integer, System.Globalization.CultureInfo.InvariantCulture, out lVal))
                    {
                        return lVal;
                    }
                }
                double dVal;
                if (double.TryParse(numStr, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out dVal))
                {
                    return dVal;
                }
                throw new FormatException("Invalid number");
            }
        }

        private bool TryLoadSnapshotFile(string path)
        {
            if (!File.Exists(path)) return false;
            try
            {
                string raw = File.ReadAllText(path, Encoding.UTF8);
                Dictionary<string, object> root = MiniJsonParser.Parse(raw) as Dictionary<string, object>;
                if (root == null) return false;

                object entriesObj;
                if (!root.TryGetValue("entries", out entriesObj)) return false;
                Dictionary<string, object> entriesDict = entriesObj as Dictionary<string, object>;
                if (entriesDict == null) return false;

                Dictionary<string, string> loadedEntries = new Dictionary<string, string>(StringComparer.Ordinal);
                foreach (KeyValuePair<string, object> kv in entriesDict)
                {
                    string strVal = kv.Value as string;
                    if (strVal != null && IsSyncableKitsuneKey(kv.Key))
                    {
                        loadedEntries[kv.Key] = strVal;
                    }
                }

                long loadedRev = 0;
                object revObj;
                if (root.TryGetValue("revision", out revObj))
                {
                    if (revObj is long) loadedRev = (long)revObj;
                    else if (revObj is double) loadedRev = (long)(double)revObj;
                }
                if (loadedRev <= 0 && loadedEntries.Count > 0)
                {
                    loadedRev = 1;
                }

                string loadedUpdatedAt = null;
                object updObj;
                if (root.TryGetValue("updatedAt", out updObj))
                {
                    loadedUpdatedAt = updObj as string;
                }
                if (string.IsNullOrEmpty(loadedUpdatedAt))
                {
                    loadedUpdatedAt = DateTime.UtcNow.ToString("o");
                }

                _storageEntries = loadedEntries;
                _storageRevision = loadedRev;
                _storageUpdatedAt = loadedUpdatedAt;
                return true;
            }
            catch
            {
                return false;
            }
        }

        private void EnsureStorageLoadedLocked()
        {
            if (_storageLoaded) return;
            if (!TryLoadSnapshotFile(_storageFilePath))
            {
                TryLoadSnapshotFile(_storageBackupPath);
            }
            _storageLoaded = true;
        }

        private string SerializeCurrentSnapshotLocked()
        {
            StringBuilder sb = new StringBuilder(4096);
            sb.Append("{\"schemaVersion\":1,\"revision\":");
            sb.Append(_storageRevision.ToString(System.Globalization.CultureInfo.InvariantCulture));
            sb.Append(",\"updatedAt\":");
            sb.Append(EscapeJsonString(_storageUpdatedAt ?? DateTime.UtcNow.ToString("o")));
            sb.Append(",\"entries\":{");
            bool first = true;
            foreach (KeyValuePair<string, string> kv in _storageEntries)
            {
                if (!first) sb.Append(',');
                first = false;
                sb.Append(EscapeJsonString(kv.Key));
                sb.Append(':');
                sb.Append(EscapeJsonString(kv.Value));
            }
            sb.Append("}}");
            return sb.ToString();
        }

        private void PersistCurrentSnapshotLocked()
        {
            Directory.CreateDirectory(_storageDir);
            string serialized = SerializeCurrentSnapshotLocked();
            UTF8Encoding utf8NoBom = new UTF8Encoding(false);
            File.WriteAllText(_storageTmpPath, serialized, utf8NoBom);

            if (File.Exists(_storageFilePath))
            {
                File.Copy(_storageFilePath, _storageBackupPath, true);
                try
                {
                    File.Replace(_storageTmpPath, _storageFilePath, null, true);
                }
                catch
                {
                    File.Delete(_storageFilePath);
                    File.Move(_storageTmpPath, _storageFilePath);
                }
            }
            else
            {
                File.Move(_storageTmpPath, _storageFilePath);
            }
        }

        private static bool TryParseQueryRev(string queryString, out long rev)
        {
            rev = -1;
            if (string.IsNullOrEmpty(queryString)) return false;
            string[] pairs = queryString.Split('&');
            foreach (string pair in pairs)
            {
                int eq = pair.IndexOf('=');
                if (eq <= 0) continue;
                string k = pair.Substring(0, eq);
                if (!string.Equals(k, "rev", StringComparison.OrdinalIgnoreCase)) continue;
                string v = Uri.UnescapeDataString(pair.Substring(eq + 1));
                return long.TryParse(v, System.Globalization.NumberStyles.Integer, System.Globalization.CultureInfo.InvariantCulture, out rev);
            }
            return false;
        }

        private void HandleStorageApi(NetworkStream stream, string method, string queryString, int contentLength, byte[] initialBodyBytes)
        {
            if (method == "GET" || method == "HEAD")
            {
                long clientRev;
                bool hasClientRev = TryParseQueryRev(queryString, out clientRev);
                byte[] existingBytes = null;
                bool notModified = false;

                lock (StorageLock)
                {
                    EnsureStorageLoadedLocked();
                    if (_storageEntries.Count > 0 || _storageRevision > 0)
                    {
                        if (hasClientRev && clientRev == _storageRevision)
                        {
                            notModified = true;
                        }
                        else
                        {
                            existingBytes = Encoding.UTF8.GetBytes(SerializeCurrentSnapshotLocked());
                        }
                    }
                }

                if (notModified)
                {
                    WriteResponse(stream, "304 Not Modified", "application/json; charset=utf-8", new byte[0], true, true);
                    return;
                }

                if (existingBytes == null)
                {
                    WriteResponse(stream, "204 No Content", "application/json; charset=utf-8", new byte[0], true, true);
                    return;
                }

                WriteResponse(stream, "200 OK", "application/json; charset=utf-8", existingBytes, method == "HEAD", true);
                return;
            }

            if (method == "POST")
            {
                if (contentLength <= 0)
                {
                    WriteResponse(stream, "400 Bad Request", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Empty body\"}"), false, true);
                    return;
                }
                if (contentLength > MaxStoragePayloadBytes)
                {
                    WriteResponse(stream, "413 Payload Too Large", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Payload exceeds 5 MB limit\"}"), false, true);
                    return;
                }

                byte[] bodyBytes = ReadExactBody(stream, initialBodyBytes, contentLength);
                if (bodyBytes == null)
                {
                    WriteResponse(stream, "400 Bad Request", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Incomplete body\"}"), false, true);
                    return;
                }

                string rawJson = Encoding.UTF8.GetString(bodyBytes);
                Dictionary<string, object> payload = null;
                try
                {
                    payload = MiniJsonParser.Parse(rawJson) as Dictionary<string, object>;
                }
                catch
                {
                    payload = null;
                }

                if (payload == null)
                {
                    WriteResponse(stream, "400 Bad Request", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Invalid JSON object\"}"), false, true);
                    return;
                }

                object modeObj;
                string mode = payload.TryGetValue("mode", out modeObj) ? (modeObj as string) : null;

                long resultRev;
                string resultUpdatedAt;

                lock (StorageLock)
                {
                    EnsureStorageLoadedLocked();
                    bool changed = false;

                    if (string.Equals(mode, "patch", StringComparison.OrdinalIgnoreCase))
                    {
                        object setObj;
                        if (payload.TryGetValue("set", out setObj))
                        {
                            Dictionary<string, object> setDict = setObj as Dictionary<string, object>;
                            if (setDict != null)
                            {
                                foreach (KeyValuePair<string, object> kv in setDict)
                                {
                                    string strVal = kv.Value as string;
                                    if (strVal == null || !IsSyncableKitsuneKey(kv.Key)) continue;
                                    string prevVal;
                                    if (!_storageEntries.TryGetValue(kv.Key, out prevVal) || !string.Equals(prevVal, strVal, StringComparison.Ordinal))
                                    {
                                        _storageEntries[kv.Key] = strVal;
                                        changed = true;
                                    }
                                }
                            }
                        }

                        object removeObj;
                        if (payload.TryGetValue("remove", out removeObj))
                        {
                            List<object> removeList = removeObj as List<object>;
                            if (removeList != null)
                            {
                                foreach (object item in removeList)
                                {
                                    string keyToRemove = item as string;
                                    if (IsSyncableKitsuneKey(keyToRemove) && _storageEntries.Remove(keyToRemove))
                                    {
                                        changed = true;
                                    }
                                }
                            }
                        }
                    }
                    else if (string.Equals(mode, "replace", StringComparison.OrdinalIgnoreCase))
                    {
                        object entriesObj;
                        Dictionary<string, object> entriesDict = payload.TryGetValue("entries", out entriesObj)
                            ? (entriesObj as Dictionary<string, object>)
                            : null;
                        if (entriesDict == null)
                        {
                            WriteResponse(stream, "400 Bad Request", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Missing entries\"}"), false, true);
                            return;
                        }

                        Dictionary<string, string> nextEntries = new Dictionary<string, string>(StringComparer.Ordinal);
                        foreach (KeyValuePair<string, object> kv in entriesDict)
                        {
                            string strVal = kv.Value as string;
                            if (strVal != null && IsSyncableKitsuneKey(kv.Key))
                            {
                                nextEntries[kv.Key] = strVal;
                            }
                        }

                        if (nextEntries.Count == 0)
                        {
                            WriteResponse(stream, "400 Bad Request", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Refusing empty replace snapshot\"}"), false, true);
                            return;
                        }

                        _storageEntries = nextEntries;
                        changed = true;
                    }
                    else
                    {
                        // Compatibilité ascendante avec d'anciens clients envoyant { entries: {...} } sans mode :
                        // fusion non-destructive par clé afin qu'un onglet obsolète n'efface pas les clés d'un autre profil.
                        object entriesObj;
                        Dictionary<string, object> entriesDict = payload.TryGetValue("entries", out entriesObj)
                            ? (entriesObj as Dictionary<string, object>)
                            : null;
                        if (entriesDict == null)
                        {
                            WriteResponse(stream, "400 Bad Request", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Missing entries or patch\"}"), false, true);
                            return;
                        }

                        foreach (KeyValuePair<string, object> kv in entriesDict)
                        {
                            string strVal = kv.Value as string;
                            if (strVal == null || !IsSyncableKitsuneKey(kv.Key)) continue;
                            string prevVal;
                            if (!_storageEntries.TryGetValue(kv.Key, out prevVal) || !string.Equals(prevVal, strVal, StringComparison.Ordinal))
                            {
                                _storageEntries[kv.Key] = strVal;
                                changed = true;
                            }
                        }
                    }

                    if (changed)
                    {
                        _storageRevision++;
                        _storageUpdatedAt = DateTime.UtcNow.ToString("o");
                        PersistCurrentSnapshotLocked();
                    }
                    else if (string.IsNullOrEmpty(_storageUpdatedAt))
                    {
                        _storageUpdatedAt = DateTime.UtcNow.ToString("o");
                    }

                    resultRev = _storageRevision;
                    resultUpdatedAt = _storageUpdatedAt;
                }

                string respJson = "{\"ok\":true,\"revision\":" +
                    resultRev.ToString(System.Globalization.CultureInfo.InvariantCulture) +
                    ",\"updatedAt\":" + EscapeJsonString(resultUpdatedAt) + "}";
                WriteResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes(respJson), false, true);
                return;
            }

            WriteResponse(stream, "405 Method Not Allowed", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("Method Not Allowed"), false, true);
        }

        private void HandleClient(object state)
        {
            using (TcpClient client = (TcpClient)state)
            {
                client.ReceiveTimeout = 8000;
                client.SendTimeout = 8000;
                try
                {
                    IPEndPoint remoteEp = client.Client.RemoteEndPoint as IPEndPoint;
                    if (remoteEp == null || !IsAllowedLocalOrPrivateLanIp(remoteEp.Address))
                    {
                        return;
                    }

                    using (NetworkStream stream = client.GetStream())
                    {
                        string method;
                        string rawUrl;
                        int contentLength;
                        byte[] initialBodyBytes;

                        if (!ReadHttpRequest(stream, out method, out rawUrl, out contentLength, out initialBodyBytes))
                        {
                            return;
                        }

                        int qIdx = rawUrl.IndexOf('?');
                        string urlPath = qIdx >= 0 ? rawUrl.Substring(0, qIdx) : rawUrl;
                        string queryString = qIdx >= 0 ? rawUrl.Substring(qIdx + 1) : "";
                        urlPath = Uri.UnescapeDataString(urlPath);

                        if (urlPath == "/api/storage")
                        {
                            HandleStorageApi(stream, method, queryString, contentLength, initialBodyBytes);
                            return;
                        }

                        if (method != "GET" && method != "HEAD")
                        {
                            WriteResponse(stream, "405 Method Not Allowed", "text/plain", Encoding.UTF8.GetBytes("Method Not Allowed"), false);
                            return;
                        }

                        if (urlPath == "/__kitsune_ping")
                        {
                            WriteResponse(stream, "200 OK", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("KITSUNE_OK:" + KitsuneBuildInfo.Version), method == "HEAD", true);
                            return;
                        }

                        if (urlPath == "/" || string.IsNullOrEmpty(urlPath))
                        {
                            urlPath = "/index.html";
                        }

                        string relativePath = urlPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                        string candidatePath = Path.GetFullPath(Path.Combine(_rootDir, relativePath));

                        if (!candidatePath.StartsWith(_rootDir, StringComparison.OrdinalIgnoreCase))
                        {
                            WriteResponse(stream, "403 Forbidden", "text/plain", Encoding.UTF8.GetBytes("Forbidden"), method == "HEAD");
                            return;
                        }

                        if (!File.Exists(candidatePath))
                        {
                            if (string.IsNullOrEmpty(Path.GetExtension(candidatePath)))
                            {
                                candidatePath = Path.Combine(_rootDir, "index.html");
                            }
                        }

                        if (!File.Exists(candidatePath))
                        {
                            WriteResponse(stream, "404 Not Found", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("404 Not Found"), method == "HEAD");
                            return;
                        }

                        byte[] body = File.ReadAllBytes(candidatePath);
                        string ext = Path.GetExtension(candidatePath);
                        string mime;
                        if (!MimeTypes.TryGetValue(ext, out mime))
                        {
                            mime = "application/octet-stream";
                        }

                        bool noCache = ext.Equals(".html", StringComparison.OrdinalIgnoreCase);
                        WriteResponse(stream, "200 OK", mime, body, method == "HEAD", noCache);
                    }
                }
                catch
                {
                }
            }
        }

        private static void WriteResponse(NetworkStream stream, string status, string contentType, byte[] body, bool headOnly, bool noCache = false)
        {
            bool isNoBodyStatus = status.StartsWith("204 ", StringComparison.Ordinal) || status.StartsWith("304 ", StringComparison.Ordinal);
            StringBuilder sb = new StringBuilder();
            sb.Append("HTTP/1.1 ").Append(status).Append("\r\n");
            if (!isNoBodyStatus)
            {
                sb.Append("Content-Type: ").Append(contentType).Append("\r\n");
                sb.Append("Content-Length: ").Append(body.Length).Append("\r\n");
            }
            sb.Append("X-Content-Type-Options: nosniff\r\n");
            sb.Append("X-Frame-Options: DENY\r\n");
            sb.Append("Referrer-Policy: no-referrer\r\n");
            sb.Append("Cache-Control: ").Append(noCache ? "no-cache, no-store, must-revalidate" : "public, max-age=3600").Append("\r\n");
            sb.Append("Connection: close\r\n\r\n");

            byte[] headerBytes = Encoding.ASCII.GetBytes(sb.ToString());
            stream.Write(headerBytes, 0, headerBytes.Length);
            if (!headOnly && !isNoBodyStatus && body.Length > 0)
            {
                stream.Write(body, 0, body.Length);
            }
            stream.Flush();
        }
    }

    public class LauncherForm : Form
    {
        private readonly StaticHttpServer _server;
        private readonly string _serverUrl;
        private readonly Icon _appIcon;
        private readonly NotifyIcon _trayIcon;
        private bool _allowClose = false;

        public LauncherForm(StaticHttpServer server, string serverUrl, Icon appIcon, bool justUpdated)
        {
            _server = server;
            _serverUrl = serverUrl;
            _appIcon = appIcon;

            string lanIp = StaticHttpServer.DetectPrimaryLanIPv4();
            string tabletUrl = !string.IsNullOrEmpty(lanIp)
                ? "http://" + lanIp + ":" + server.Port + "/"
                : "http://<IP-du-PC>:" + server.Port + "/";

            Text = "Kitsune Académie v" + KitsuneBuildInfo.Version + " — Serveur actif";
            Size = new Size(476, 336);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(255, 253, 249);
            if (appIcon != null) Icon = appIcon;

            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 68,
                BackColor = Color.FromArgb(249, 115, 22)
            };

            Label titleLabel = new Label
            {
                Text = "Kitsune Académie  v" + KitsuneBuildInfo.Version,
                Font = new Font("Segoe UI", 14.5f, FontStyle.Bold),
                ForeColor = Color.White,
                AutoSize = true,
                Location = new Point(20, 11)
            };
            Label subLabel = new Label
            {
                Text = justUpdated
                    ? "Mise à jour installée avec succès • PC & Tablette Wi-Fi prêts !"
                    : "Serveur éducatif actif (PC & Tablette sur réseau local)",
                Font = new Font("Segoe UI", 9f, FontStyle.Regular),
                ForeColor = Color.FromArgb(255, 237, 213),
                AutoSize = true,
                Location = new Point(22, 41)
            };
            header.Controls.Add(titleLabel);
            header.Controls.Add(subLabel);
            Controls.Add(header);

            Label urlInfo = new Label
            {
                Text = "Sur ce PC :  " + _serverUrl,
                Font = new Font("Segoe UI", 9.8f, FontStyle.Bold),
                ForeColor = Color.FromArgb(21, 128, 61),
                AutoSize = true,
                Location = new Point(22, 79)
            };
            Controls.Add(urlInfo);

            Label tabletInfo = new Label
            {
                Text = "Sur Tablette / Wi-Fi :  " + tabletUrl,
                Font = new Font("Segoe UI", 9.8f, FontStyle.Bold),
                ForeColor = Color.FromArgb(3, 105, 161),
                AutoSize = true,
                Location = new Point(22, 102)
            };
            Controls.Add(tabletInfo);

            Label noteLabel = new Label
            {
                Text = "Si la tablette ne charge pas la page, cliquez une fois sur « Autoriser Tablette (Pare-feu) ».",
                Font = new Font("Segoe UI", 8.3f, FontStyle.Regular),
                ForeColor = Color.FromArgb(100, 116, 139),
                AutoSize = true,
                Location = new Point(22, 126)
            };
            Controls.Add(noteLabel);

            Button openBtn = new Button
            {
                Text = "Ouvrir Kitsune Académie dans le navigateur",
                Font = new Font("Segoe UI", 10.5f, FontStyle.Bold),
                BackColor = Color.FromArgb(234, 88, 12),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Size = new Size(416, 42),
                Location = new Point(22, 150),
                Cursor = Cursors.Hand
            };
            openBtn.FlatAppearance.BorderSize = 0;
            openBtn.Click += (s, e) => Program.OpenBrowser(_serverUrl);
            Controls.Add(openBtn);

            Button checkUpdateBtn = new Button
            {
                Text = "Mises à jour (GitHub)",
                Font = new Font("Segoe UI", 8.6f, FontStyle.Bold),
                BackColor = Color.FromArgb(238, 242, 255),
                ForeColor = Color.FromArgb(67, 56, 202),
                FlatStyle = FlatStyle.Flat,
                Size = new Size(198, 32),
                Location = new Point(22, 200),
                Cursor = Cursors.Hand
            };
            checkUpdateBtn.FlatAppearance.BorderColor = Color.FromArgb(199, 210, 254);
            checkUpdateBtn.Click += (s, e) => ManualUpdateCheck();
            Controls.Add(checkUpdateBtn);

            Button firewallBtn = new Button
            {
                Text = "Autoriser Tablette (Pare-feu)",
                Font = new Font("Segoe UI", 8.6f, FontStyle.Bold),
                BackColor = Color.FromArgb(224, 242, 254),
                ForeColor = Color.FromArgb(3, 105, 161),
                FlatStyle = FlatStyle.Flat,
                Size = new Size(208, 32),
                Location = new Point(230, 200),
                Cursor = Cursors.Hand
            };
            firewallBtn.FlatAppearance.BorderColor = Color.FromArgb(125, 211, 252);
            firewallBtn.Click += (s, e) => AllowTabletInWindowsFirewall();
            Controls.Add(firewallBtn);

            Button hideBtn = new Button
            {
                Text = "Réduire en barre système",
                Font = new Font("Segoe UI", 9f, FontStyle.Regular),
                BackColor = Color.FromArgb(241, 245, 249),
                ForeColor = Color.FromArgb(51, 65, 85),
                FlatStyle = FlatStyle.Flat,
                Size = new Size(198, 34),
                Location = new Point(22, 242),
                Cursor = Cursors.Hand
            };
            hideBtn.FlatAppearance.BorderColor = Color.FromArgb(203, 213, 225);
            hideBtn.Click += (s, e) => MinimizeToTray();
            Controls.Add(hideBtn);

            Button quitBtn = new Button
            {
                Text = "Arrêter le serveur && Quitter",
                Font = new Font("Segoe UI", 9f, FontStyle.Bold),
                BackColor = Color.FromArgb(254, 226, 226),
                ForeColor = Color.FromArgb(185, 28, 28),
                FlatStyle = FlatStyle.Flat,
                Size = new Size(208, 34),
                Location = new Point(230, 242),
                Cursor = Cursors.Hand
            };
            quitBtn.FlatAppearance.BorderColor = Color.FromArgb(252, 165, 165);
            quitBtn.Click += (s, e) => QuitServer();
            Controls.Add(quitBtn);

            ContextMenu trayMenu = new ContextMenu();
            trayMenu.MenuItems.Add("Ouvrir Kitsune Académie (v" + KitsuneBuildInfo.Version + ")", (s, e) => Program.OpenBrowser(_serverUrl));
            trayMenu.MenuItems.Add("Adresse Tablette : " + tabletUrl, (s, e) =>
            {
                try { Clipboard.SetText(tabletUrl); } catch { }
                MessageBox.Show("Adresse Tablette copiée dans le presse-papiers :\n\n" + tabletUrl, "Accès Tablette Wi-Fi", MessageBoxButtons.OK, MessageBoxIcon.Information);
            });
            trayMenu.MenuItems.Add("Autoriser l'accès Tablette dans le Pare-feu Windows...", (s, e) => AllowTabletInWindowsFirewall());
            trayMenu.MenuItems.Add("Vérifier les mises à jour...", (s, e) => ManualUpdateCheck());
            trayMenu.MenuItems.Add("Afficher la fenêtre du serveur", (s, e) => RestoreFromTray());
            trayMenu.MenuItems.Add("-");
            trayMenu.MenuItems.Add("Arrêter le serveur & Quitter", (s, e) => QuitServer());

            _trayIcon = new NotifyIcon
            {
                Text = "Kitsune Académie v" + KitsuneBuildInfo.Version + " (" + _serverUrl + ")",
                Icon = appIcon ?? SystemIcons.Application,
                ContextMenu = trayMenu,
                Visible = true
            };
            _trayIcon.DoubleClick += (s, e) => RestoreFromTray();

            if (justUpdated)
            {
                _trayIcon.ShowBalloonTip(
                    3000,
                    "Kitsune Académie v" + KitsuneBuildInfo.Version,
                    "La mise à jour a été installée avec succès !",
                    ToolTipIcon.Info
                );
            }
        }

        private void AllowTabletInWindowsFirewall()
        {
            try
            {
                string exePath = Application.ExecutablePath.Replace("\"", "");
                string ruleName = "Kitsune Academie (Reseau local Tablette)";
                string cmdArgs = "/C netsh advfirewall firewall delete rule name=\"" + ruleName + "\" >nul 2>&1 & " +
                                 "netsh advfirewall firewall add rule name=\"" + ruleName + "\" dir=in action=allow program=\"" + exePath + "\" protocol=TCP remoteip=localsubnet profile=private,public,domain";

                ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", cmdArgs)
                {
                    Verb = "runas",
                    WindowStyle = ProcessWindowStyle.Hidden,
                    UseShellExecute = true
                };

                using (Process p = Process.Start(psi))
                {
                    if (p != null)
                    {
                        p.WaitForExit(8000);
                        if (p.ExitCode == 0)
                        {
                            string lanIp = StaticHttpServer.DetectPrimaryLanIPv4() ?? "192.168.x.x";
                            MessageBox.Show(
                                "Le Pare-feu Windows autorise désormais les connexions de votre réseau local (sous-réseau local uniquement) !\n\n" +
                                "Vous pouvez ouvrir sur votre tablette :\nhttp://" + lanIp + ":" + _server.Port + "/",
                                "Accès Tablette activé",
                                MessageBoxButtons.OK,
                                MessageBoxIcon.Information
                            );
                        }
                        else
                        {
                            MessageBox.Show(
                                "La règle de pare-feu n'a pas pu être créée (code " + p.ExitCode + ").",
                                "Pare-feu Windows",
                                MessageBoxButtons.OK,
                                MessageBoxIcon.Warning
                            );
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Opération annulée ou refusée : " + ex.Message,
                    "Pare-feu Windows",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
            }
        }

        private void ManualUpdateCheck()
        {
            if (string.IsNullOrEmpty(KitsuneBuildInfo.GitHubRepo))
            {
                MessageBox.Show(
                    "Aucun dépôt GitHub de mise à jour n'est encore configuré dans cette version (v" + KitsuneBuildInfo.Version + ").",
                    "Mise à jour Kitsune Académie",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
                return;
            }

            Cursor = Cursors.WaitCursor;
            UpdateCandidate candidate = null;
            Exception checkError = null;
            try
            {
                candidate = GitHubReleaseUpdater.CheckForUpdate(5000);
            }
            catch (Exception ex)
            {
                checkError = ex;
            }
            finally
            {
                Cursor = Cursors.Default;
            }

            if (candidate == null)
            {
                string msg = checkError != null
                    ? "Impossible de joindre GitHub Releases actuellement.\nVersion installée : v" + KitsuneBuildInfo.Version
                    : "Vous disposez déjà de la dernière version disponible (v" + KitsuneBuildInfo.Version + ") !";
                MessageBox.Show(
                    msg,
                    "Mise à jour Kitsune Académie",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
                return;
            }

            string exeDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
            using (UpdateDialogForm dlg = new UpdateDialogForm(candidate, _appIcon))
            {
                if (dlg.ShowDialog(this) == DialogResult.OK && !string.IsNullOrEmpty(dlg.DownloadedInstallerPath))
                {
                    Program.LaunchSeamlessInstaller(dlg.DownloadedInstallerPath, exeDir);
                    QuitServer();
                }
            }
        }

        private void MinimizeToTray()
        {
            Hide();
            _trayIcon.ShowBalloonTip(
                2000,
                "Kitsune Académie v" + KitsuneBuildInfo.Version,
                "Le serveur continue de tourner en arrière-plan.",
                ToolTipIcon.Info
            );
        }

        private void RestoreFromTray()
        {
            Show();
            WindowState = FormWindowState.Normal;
            Activate();
        }

        private void QuitServer()
        {
            _allowClose = true;
            _trayIcon.Visible = false;
            _trayIcon.Dispose();
            _server.Stop();
            Application.Exit();
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (!_allowClose && e.CloseReason == CloseReason.UserClosing)
            {
                var res = MessageBox.Show(
                    "Voulez-vous arrêter le serveur Kitsune Académie ?\n\n(Cliquez sur « Non » pour simplement réduire la fenêtre près de l'horloge.)",
                    "Kitsune Académie",
                    MessageBoxButtons.YesNoCancel,
                    MessageBoxIcon.Question
                );

                if (res == DialogResult.Yes)
                {
                    QuitServer();
                }
                else if (res == DialogResult.No)
                {
                    e.Cancel = true;
                    MinimizeToTray();
                }
                else
                {
                    e.Cancel = true;
                }
                return;
            }
            base.OnFormClosing(e);
        }
    }

    public static class Program
    {
        private static string GetStateFilePath()
        {
            string dir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "KitsuneAcademie"
            );
            Directory.CreateDirectory(dir);
            return Path.Combine(dir, "active_server.txt");
        }

        public static bool IsSafeLocalServerUrl(string url)
        {
            if (string.IsNullOrEmpty(url)) return false;
            return Regex.IsMatch(url, @"^http://(localhost|127\.0\.0\.1):\d{2,5}/$");
        }

        public static void OpenBrowser(string url)
        {
            if (!IsSafeLocalServerUrl(url))
            {
                MessageBox.Show("URL locale non valide bloquée par sécurité.", "Kitsune Académie", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            try
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch (Exception ex)
            {
                MessageBox.Show("Impossible d'ouvrir le navigateur : " + ex.Message, "Kitsune Académie", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        public static void LaunchSeamlessInstaller(string installerPath, string targetInstallDir)
        {
            string cleanDir = targetInstallDir.TrimEnd('\\', '/');
            string args = "/UPDATE \"/D=" + cleanDir + "\" \"/CLEANUP=" + installerPath + "\"";
            Process.Start(new ProcessStartInfo
            {
                FileName = installerPath,
                Arguments = args,
                UseShellExecute = true
            });
        }

        private static bool WaitUntilServerResponds(string baseUrl, int timeoutMs)
        {
            Stopwatch sw = Stopwatch.StartNew();
            while (sw.ElapsedMilliseconds < timeoutMs)
            {
                try
                {
                    HttpWebRequest req = (HttpWebRequest)WebRequest.Create(baseUrl + "__kitsune_ping");
                    req.Timeout = 600;
                    using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                    {
                        if (resp.StatusCode == HttpStatusCode.OK)
                        {
                            return true;
                        }
                    }
                }
                catch
                {
                    Thread.Sleep(60);
                }
            }
            return false;
        }

        [STAThread]
        public static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool skipUpdateCheck = false;
            bool justUpdated = false;
            string cleanupFile = null;

            if (args != null)
            {
                foreach (string a in args)
                {
                    if (a.Equals("--skip-update-check", StringComparison.OrdinalIgnoreCase))
                    {
                        skipUpdateCheck = true;
                    }
                    else if (a.StartsWith("--updated-from=", StringComparison.OrdinalIgnoreCase))
                    {
                        skipUpdateCheck = true;
                        justUpdated = true;
                        cleanupFile = a.Substring("--updated-from=".Length).Trim('"');
                    }
                }
            }

            if (!string.IsNullOrEmpty(cleanupFile))
            {
                try
                {
                    string tempRoot = Path.GetFullPath(Path.GetTempPath()).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
                    string candidateFull = Path.GetFullPath(cleanupFile);
                    string candidateName = Path.GetFileName(candidateFull);
                    if (candidateFull.StartsWith(tempRoot, StringComparison.OrdinalIgnoreCase) &&
                        Regex.IsMatch(candidateName, @"^KitsuneAcademie_Update_v[0-9A-Za-z._\-]+\.exe$"))
                    {
                        ThreadPool.QueueUserWorkItem(_ =>
                        {
                            for (int i = 0; i < 10; i++)
                            {
                                Thread.Sleep(600);
                                try
                                {
                                    if (File.Exists(candidateFull)) File.Delete(candidateFull);
                                    if (!File.Exists(candidateFull)) break;
                                }
                                catch { }
                            }
                        });
                    }
                }
                catch { }
            }

            bool createdNew;
            using (Mutex singleInstanceMutex = new Mutex(true, @"Local\KitsuneAcademieLauncherSingleInstance", out createdNew))
            {
                string stateFile = GetStateFilePath();

                if (!createdNew)
                {
                    string existingUrl = "http://localhost:5173/";
                    try
                    {
                        if (File.Exists(stateFile))
                        {
                            string read = File.ReadAllText(stateFile).Trim();
                            if (IsSafeLocalServerUrl(read)) existingUrl = read;
                        }
                    }
                    catch { }

                    OpenBrowser(existingUrl);
                    return;
                }

                Icon appIcon = null;
                try
                {
                    appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                }
                catch { }

                string exeDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);

                // Vérification automatique GitHub Releases au démarrage si connecté à Internet
                if (!skipUpdateCheck &&
                    !string.IsNullOrEmpty(KitsuneBuildInfo.GitHubRepo) &&
                    GitHubReleaseUpdater.HasNetworkConnection())
                {
                    UpdateCandidate candidate = null;
                    try
                    {
                        candidate = GitHubReleaseUpdater.CheckForUpdate(3800);
                    }
                    catch
                    {
                        // Démarrage normal en cas d'absence de réseau ou de limite d'API
                    }

                    if (candidate != null)
                    {
                        using (UpdateDialogForm updateForm = new UpdateDialogForm(candidate, appIcon))
                        {
                            if (updateForm.ShowDialog() == DialogResult.OK &&
                                !string.IsNullOrEmpty(updateForm.DownloadedInstallerPath))
                            {
                                try
                                {
                                    LaunchSeamlessInstaller(updateForm.DownloadedInstallerPath, exeDir);
                                    return;
                                }
                                catch (Exception ex)
                                {
                                    MessageBox.Show(
                                        "Impossible de lancer la mise à jour :\n" + ex.Message,
                                        "Kitsune Académie",
                                        MessageBoxButtons.OK,
                                        MessageBoxIcon.Warning
                                    );
                                }
                            }
                        }
                    }
                }

                string wwwDir = Path.Combine(exeDir, "www");
                if (!Directory.Exists(wwwDir) || !File.Exists(Path.Combine(wwwDir, "index.html")))
                {
                    MessageBox.Show(
                        "Dossier de l'application introuvable :\n" + wwwDir + "\n\nVeuillez réinstaller Kitsune Académie.",
                        "Erreur Kitsune Académie",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Error
                    );
                    return;
                }

                StaticHttpServer server = new StaticHttpServer(wwwDir);
                int port;
                try
                {
                    port = server.Start(5173);
                }
                catch (Exception ex)
                {
                    MessageBox.Show("Erreur au démarrage du serveur : " + ex.Message, "Kitsune Académie", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return;
                }

                string url = "http://localhost:" + port + "/";
                try { File.WriteAllText(stateFile, url, Encoding.UTF8); } catch { }

                ThreadPool.QueueUserWorkItem(_ =>
                {
                    WaitUntilServerResponds(url, 3000);
                    OpenBrowser(url);
                });

                Application.Run(new LauncherForm(server, url, appIcon, justUpdated));

                try { if (File.Exists(stateFile)) File.Delete(stateFile); } catch { }
            }
        }
    }
}
