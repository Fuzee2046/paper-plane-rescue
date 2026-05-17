import http from "node:http";
import net from "node:net";
import { spawn } from "node:child_process";

const preferredHost = "127.0.0.1";
const preferredPort = 34567;
const maxPort = 34590;

function checkHttp(url) {
  return new Promise((resolve) => {
    const request = http.get(url, (response) => {
      response.resume();
      resolve(response.statusCode && response.statusCode < 500);
    });

    request.setTimeout(1200, () => {
      request.destroy();
      resolve(false);
    });

    request.on("error", () => resolve(false));
  });
}

function isPortFree(host, port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, host);
  });
}

async function findAvailablePort(host, startPort, endPort) {
  for (let port = startPort; port <= endPort; port += 1) {
    const free = await isPortFree(host, port);
    if (free) {
      return port;
    }
  }

  return null;
}

async function main() {
  const existingUrl = `http://${preferredHost}:${preferredPort}`;
  const existingServer = await checkHttp(existingUrl);

  if (existingServer) {
    console.log(`检测到开发服务器已经在运行，直接复用即可：${existingUrl}`);
    console.log("如果你想彻底重启，请先结束原来的 node 进程，再重新执行 npm run dev。");
    return;
  }

  const port = await findAvailablePort(preferredHost, preferredPort, maxPort);

  if (!port) {
    console.error(`未找到可用端口，请检查 ${preferredPort}-${maxPort} 端口范围是否都被占用。`);
    process.exit(1);
  }

  const nextArgs = [
    "./node_modules/next/dist/bin/next",
    "dev",
    "--hostname",
    preferredHost,
    "--port",
    String(port),
  ];

  console.log(`正在启动开发服务器：http://${preferredHost}:${port}`);

  const child = spawn(process.execPath, nextArgs, {
    stdio: "inherit",
    env: {
      ...process.env,
      PORT: String(port),
      HOSTNAME: preferredHost,
    },
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((error) => {
  console.error("启动开发服务器时发生错误：", error);
  process.exit(1);
});
