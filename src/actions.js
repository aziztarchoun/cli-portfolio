import { spawn } from "node:child_process";

const run = (command, args, input) =>
  new Promise((resolve) => {
    const child = spawn(command, args, { stdio: [input ? "pipe" : "ignore", "ignore", "ignore"] });
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
    if (input) {
      child.stdin.on("error", () => {});
      child.stdin.end(input);
    }
  });

/** Opens a link in the default browser; resolves to whether that worked. */
export function openLink(url) {
  if (process.platform === "win32") return run("rundll32", ["url.dll,FileProtocolHandler", url]);
  return run(process.platform === "darwin" ? "open" : "xdg-open", [url]);
}

/** Copies text to the clipboard; resolves to whether that worked. */
export async function copy(text) {
  if (process.platform === "win32") return run("clip", [], text);
  if (process.platform === "darwin") return run("pbcopy", [], text);
  return (await run("wl-copy", [], text)) || run("xclip", ["-selection", "clipboard"], text);
}
