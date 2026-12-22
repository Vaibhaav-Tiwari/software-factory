import { mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { noCapabilities, SandboxError, type SandboxProvider } from "./index.ts";
import { referenceProvider, rejectHostResources } from "./reference.ts";
import { capture, PYTHON_VERSION_CHECK } from "./transport.ts";

// Docker Desktop also returns a loopback URL. Keep the local provider's provenance
// on the URL object passed from sandbox.expose to the worker's publisher.
const localPreviewTargets = new WeakSet<URL>();

export function isLocalPreviewTarget(target: URL): boolean {
  return localPreviewTargets.has(target);
}

/** Host process for trusted development workloads. This provides no isolation. */
export function createLocalProvider(): SandboxProvider {
  return referenceProvider({
    id: "local",
    isolation: "direct",
    capabilities: { ...noCapabilities, exposedPorts: true },
    async provision(_id, spec) {
      rejectHostResources(spec);
      const [command, ...args] = PYTHON_VERSION_CHECK;
      await capture({ command, args }).catch((error: unknown) => {
        // A python3 that can't start (none on PATH) ends its streams without an exit code
        if (error instanceof SandboxError) throw error;
        throw new SandboxError("unavailable", "Python 3.12+ required, but python3 isn't on PATH");
      });
      const root = await mkdtemp(join(await realpath(tmpdir()), "sf-p0-06-local-"));
      return {
        root,
        async expose(port) {
          const target = new URL(`http://127.0.0.1:${port}`);
          localPreviewTargets.add(target);
          return target;
        },
        invoke: ([command, ...args]) => {
          if (command === undefined) throw new Error("Missing local command");
          // The child receives no ambient HOME, agent socket, or provider API credentials.
          return { command, args, env: { PATH: process.env.PATH } };
        },
        destroy: () => rm(root, { recursive: true, force: true }),
      };
    },
  });
}
