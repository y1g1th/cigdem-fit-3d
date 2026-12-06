using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace CigdemFit3D
{
    static class Program
    {
        private const int FIXED_PORT = 5190;
        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".js",   "application/javascript; charset=utf-8" },
            { ".mjs",  "application/javascript; charset=utf-8" },
            { ".css",  "text/css; charset=utf-8" },
            { ".json",        "application/json; charset=utf-8" },
            { ".webmanifest", "application/manifest+json; charset=utf-8" },
            { ".svg",         "image/svg+xml" },
            { ".png",  "image/png" },
            { ".jpg",  "image/jpeg" },
            { ".ico",  "image/x-icon" },
            { ".glb",  "model/gltf-binary" },
            { ".gltf", "model/gltf+json" },
            { ".woff2","font/woff2" }
        };

        private static volatile bool _running = true;
        private static string _distDir;

        [STAThread]
        static void Main()
        {
            string exeDir = AppDomain.CurrentDomain.BaseDirectory;
            _distDir = Path.Combine(exeDir, "dist");
            if (!Directory.Exists(_distDir) || !File.Exists(Path.Combine(_distDir, "index.html")))
            {
                MessageBox.Show(
                    "dist\\index.html bulunamadi. Lutfen once 'npm run build' ile uygulamayi derleyin.",
                    "Cigdem Fit 3D",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            int port = FIXED_PORT;
            TcpListener listener = null;
            bool bound = false;
            bool reusingExisting = false;

            try
            {
                listener = new TcpListener(IPAddress.Loopback, FIXED_PORT);
                listener.Start();
                port = FIXED_PORT;
                bound = true;
            }
            catch
            {
                if (IsCigdemServerAlive(FIXED_PORT))
                {
                    port = FIXED_PORT;
                    reusingExisting = true;
                }
            }

            if (!bound && !reusingExisting)
            {
                for (int p = FIXED_PORT + 1; p <= FIXED_PORT + 9; p++)
                {
                    try
                    {
                        listener = new TcpListener(IPAddress.Loopback, p);
                        listener.Start();
                        port = p;
                        bound = true;
                        break;
                    }
                    catch
                    {
                        // Port busy; try next
                    }
                }
            }

            if (!bound && !reusingExisting)
            {
                MessageBox.Show(
                    "Yerel web sunucusu baslatilamadi (5190-5199 portlari mesgul).",
                    "Cigdem Fit 3D",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            if (bound && listener != null)
            {
                Thread serverThread = new Thread(() => ServeLoop(listener))
                {
                    IsBackground = true
                };
                serverThread.Start();
            }

            string url = "http://127.0.0.1:" + port + "/";
            string edgePath = FindEdgePath();

            if (edgePath != null)
            {
                string profileDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "CigdemFit3D",
                    "EdgeAppProfile"
                );
                Directory.CreateDirectory(profileDir);

                ProcessStartInfo psi = new ProcessStartInfo
                {
                    FileName = edgePath,
                    Arguments = "--app=\"" + url + "\" --window-size=1480,920 --user-data-dir=\"" + profileDir + "\" --no-first-run --disable-features=msEdgeSidebarV2",
                    UseShellExecute = false
                };
                try
                {
                    using (Process proc = Process.Start(psi))
                    {
                        if (proc != null)
                        {
                            proc.WaitForExit();
                        }
                    }
                }
                catch
                {
                    LaunchFallbackBrowser(url);
                }
            }
            else
            {
                LaunchFallbackBrowser(url);
            }

            _running = false;
            try { if (listener != null) listener.Stop(); } catch { }
        }

        private static bool IsCigdemServerAlive(int port)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + port + "/icon.svg");
                req.Method = "GET";
                req.Proxy = null;
                req.Timeout = 400;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return resp.StatusCode == HttpStatusCode.OK;
                }
            }
            catch
            {
                return false;
            }
        }

        private static void LaunchFallbackBrowser(string url)
        {
            Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
            MessageBox.Show(
                "Cigdem Fit 3D tarayicinizda acildi.\n\nUygulamayi kapatmak istediginizde bu pencereyi kapatabilirsiniz.",
                "Cigdem Fit 3D - Sunucu Calisiyor",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information
            );
        }

        private static string FindEdgePath()
        {
            string[] candidates = new[]
            {
                @"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                @"C:\Program Files\Microsoft\Edge\Application\msedge.exe"
            };
            foreach (string c in candidates)
            {
                if (File.Exists(c)) return c;
            }
            return null;
        }

        private static void ServeLoop(TcpListener listener)
        {
            while (_running)
            {
                try
                {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void HandleClient(TcpClient client)
        {
            using (client)
            {
                try
                {
                    client.ReceiveTimeout = 10000;
                    client.SendTimeout = 30000;
                    using (NetworkStream stream = client.GetStream())
                    using (StreamReader reader = new StreamReader(stream, Encoding.ASCII, false, 1024, true))
                    {
                        string requestLine = reader.ReadLine();
                        if (string.IsNullOrEmpty(requestLine)) return;

                        string line;
                        while (!string.IsNullOrEmpty(line = reader.ReadLine())) { }

                        string[] parts = requestLine.Split(' ');
                        if (parts.Length < 2) return;

                        string rawPath = parts[1].Split('?')[0];
                        rawPath = Uri.UnescapeDataString(rawPath);
                        if (rawPath == "/" || string.IsNullOrEmpty(rawPath))
                        {
                            rawPath = "/index.html";
                        }

                        string relPath = rawPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                        string fullPath = Path.GetFullPath(Path.Combine(_distDir, relPath));
                        string distFull = Path.GetFullPath(_distDir);

                        if (!fullPath.StartsWith(distFull, StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
                        {
                            fullPath = Path.Combine(_distDir, "index.html");
                        }

                        byte[] body = File.ReadAllBytes(fullPath);
                        string ext = Path.GetExtension(fullPath);
                        string contentType;
                        if (!MimeTypes.TryGetValue(ext, out contentType))
                        {
                            contentType = "application/octet-stream";
                        }

                        string header =
                            "HTTP/1.1 200 OK\r\n" +
                            "Content-Type: " + contentType + "\r\n" +
                            "Content-Length: " + body.Length + "\r\n" +
                            "Cache-Control: no-cache\r\n" +
                            "Connection: close\r\n\r\n";

                        byte[] headerBytes = Encoding.ASCII.GetBytes(header);
                        stream.Write(headerBytes, 0, headerBytes.Length);
                        stream.Write(body, 0, body.Length);
                        stream.Flush();
                    }
                }
                catch
                {
                    // Ignore client disconnect
                }
            }
        }
    }
}
