import type { InferEnv, UnwrapConfig } from "cf/config";
import type config from "../cloudflare.config";
declare global {
  type CloudflareBindings = InferEnv<UnwrapConfig<typeof config>["worker"]>;
}
