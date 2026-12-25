using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Désinstallation Kitsune Académie")]
[assembly: AssemblyProduct("Kitsune Académie")]
[assembly: AssemblyVersion("1.1.0.0")]

namespace KitsuneUninstaller
{
    public static class Program
    {
        [STAThread]
        public static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            bool silent = args != null && args.Length > 0 && args[0].Equals("/S", StringComparison.OrdinalIgnoreCase);

            string appDir = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
            string launcherExe = Path.Combine(appDir, "KitsuneAcademie.exe");
            string wwwDir = Path.Combine(appDir, "www");
            string iconFile = Path.Combine(appDir, "kitsune.ico");
            string selfExe = Application.ExecutablePath;

            // Garde-fou de sécurité : vérifier qu'on est bien dans un dossier d'installation Kitsune Académie
            if (!File.Exists(launcherExe) && !Directory.Exists(wwwDir))
            {
                if (!silent)
                {
                    MessageBox.Show(
                        "Ce programme de désinstallation ne se trouve pas dans un dossier d'installation Kitsune Académie valide.",
                        "Désinstallation annulée",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning
                    );
                }
                return;
            }

            if (!silent)
            {
                var res = MessageBox.Show(
                    "Voulez-vous désinstaller Kitsune Académie de cet ordinateur ?",
                    "Désinstallation — Kitsune Académie",
                    MessageBoxButtons.YesNo,
                    MessageBoxIcon.Question
                );
                if (res != DialogResult.Yes) return;
            }

            // Arrêter le serveur s'il est ouvert
            try
            {
                foreach (var proc in Process.GetProcessesByName("KitsuneAcademie"))
                {
                    try { proc.Kill(); proc.WaitForExit(2000); } catch { }
                }
            }
            catch { }

            // Supprimer raccourcis Bureau et Menu Démarrer
            try
            {
                string desktopShortcut = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                    "Kitsune Académie.lnk"
                );
                if (File.Exists(desktopShortcut)) File.Delete(desktopShortcut);

                string startMenuShortcut = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                    "Kitsune Académie.lnk"
                );
                if (File.Exists(startMenuShortcut)) File.Delete(startMenuShortcut);
            }
            catch { }

            // Supprimer clé registre Uninstall
            try
            {
                Registry.CurrentUser.DeleteSubKeyTree(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\KitsuneAcademie", false);
            }
            catch { }

            // Supprimer uniquement les fichiers appartenant à Kitsune Académie (sans rmdir /S sur un dossier parent arbitraire)
            try { if (Directory.Exists(wwwDir)) Directory.Delete(wwwDir, true); } catch { }
            try { if (File.Exists(launcherExe)) File.Delete(launcherExe); } catch { }
            try { if (File.Exists(iconFile)) File.Delete(iconFile); } catch { }

            // Protection du coffre-fort de données enfants (%LOCALAPPDATA%\KitsuneAcademie\data) :
            // Ne jamais supprimer silencieusement ; conserver par défaut ou demander confirmation explicite séparée.
            string dataDir = Path.Combine(
                Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "KitsuneAcademie"
                ),
                "data"
            );

            bool deletedUserData = false;
            if (!silent && Directory.Exists(dataDir))
            {
                var dataRes = MessageBox.Show(
                    "Voulez-vous également supprimer les profils enfants et sauvegardes de progression stockés sur cet ordinateur ?\n\n" +
                    "Dossier : " + dataDir + "\n\n" +
                    "• Cliquez sur « Non » (recommandé) pour conserver vos sauvegardes en cas de réinstallation.\n" +
                    "• Cliquez sur « Oui » pour tout effacer définitivement.",
                    "Conserver les sauvegardes enfants ?",
                    MessageBoxButtons.YesNo,
                    MessageBoxIcon.Question,
                    MessageBoxDefaultButton.Button2
                );
                if (dataRes == DialogResult.Yes)
                {
                    try
                    {
                        Directory.Delete(dataDir, true);
                        deletedUserData = true;
                    }
                    catch { }
                }
            }

            if (!silent)
            {
                string finalMsg = deletedUserData
                    ? "Kitsune Académie et les sauvegardes locales ont été désinstallés avec succès."
                    : "Kitsune Académie a été désinstallé avec succès.\n\nLes profils enfants et sauvegardes ont été conservés dans :\n" + dataDir;
                MessageBox.Show(
                    finalMsg,
                    "Kitsune Académie",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
            }

            // Suppression différée uniquement de l'exécutable de désinstallation et du dossier s'il est vide (sans /S ni concaténation shell non échappée)
            try
            {
                string safeSelf = selfExe.Replace("\"", "");
                string safeDir = appDir.Replace("\"", "");
                ProcessStartInfo psi = new ProcessStartInfo(
                    "cmd.exe",
                    "/C ping 127.0.0.1 -n 2 > nul & del /F /Q \"" + safeSelf + "\" > nul 2>&1 & rmdir \"" + safeDir + "\" > nul 2>&1"
                )
                {
                    WindowStyle = ProcessWindowStyle.Hidden,
                    CreateNoWindow = true,
                    UseShellExecute = false
                };
                Process.Start(psi);
            }
            catch { }
        }
    }
}
