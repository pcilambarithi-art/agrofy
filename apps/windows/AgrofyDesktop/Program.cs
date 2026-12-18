using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Threading.Tasks;

namespace AgrofyDesktop;

internal static class Program
{
    private const string DefaultUrl = "http://localhost:8080";

    [STAThread]
    private static void Main(string[] args)
    {
        RunAsync(args).GetAwaiter().GetResult();
    }

    private static async Task RunAsync(string[] args)
    {
        var targetUrl = Environment.GetEnvironmentVariable("AGROFY_APP_URL") ?? DefaultUrl;
        var projectDir = ResolveProjectDirectory();

        if (!await IsServerHealthyAsync(targetUrl))
        {
            TryStartLocalServer(projectDir);
            for (var i = 0; i < 20; i++)
            {
                await Task.Delay(300);
                if (await IsServerHealthyAsync(targetUrl))
                {
                    break;
                }
            }
        }

        LaunchStandaloneBrowserWindow(targetUrl);
    }

    private static string? ResolveProjectDirectory()
    {
        var candidates = new[]
        {
            AppContext.BaseDirectory,
            Directory.GetCurrentDirectory(),
            Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..")),
            @"D:\agrofy-main",
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".gemini", "antigravity", "scratch", "agrofy-main")
        };

        foreach (var dir in candidates)
        {
            if (!string.IsNullOrWhiteSpace(dir) && File.Exists(Path.Combine(dir, "server.js")))
            {
                return dir;
            }
        }

        return null;
    }

    private static async Task<bool> IsServerHealthyAsync(string baseUrl)
    {
        try
        {
            using var client = new HttpClient { Timeout = TimeSpan.FromMilliseconds(900) };
            var resp = await client.GetAsync(baseUrl.TrimEnd('/') + "/api/health");
            return resp.IsSuccessStatusCode;
        }
        catch
        {
            return false;
        }
    }

    private static void TryStartLocalServer(string? projectDir)
    {
        if (string.IsNullOrWhiteSpace(projectDir)) return;

        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "node",
                Arguments = "server.js",
                WorkingDirectory = projectDir,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            Process.Start(psi);
        }
        catch
        {
            // Ignore if Node is unavailable; fallback opens hosted or default browser URL
        }
    }

    private static void LaunchStandaloneBrowserWindow(string url)
    {
        var browserPaths = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft", "Edge", "Application", "msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft", "Edge", "Application", "msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google", "Chrome", "Application", "chrome.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google", "Chrome", "Application", "chrome.exe")
        };

        var profileDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AgrofyDesktopProfile");

        foreach (var browser in browserPaths)
        {
            if (File.Exists(browser))
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = browser,
                    Arguments = $"--app={url} --user-data-dir=\"{profileDir}\" --window-size=1320,860",
                    UseShellExecute = false
                });
                return;
            }
        }

        Process.Start(new ProcessStartInfo
        {
            FileName = url,
            UseShellExecute = true
        });
    }
}
