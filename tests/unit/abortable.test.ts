import { it, expect } from "vitest";
import { abortable } from "../../src/abortable";
it("interrupts pending processing and handles an already cancelled signal", async () => {
  const controller = new AbortController();
  const pending = abortable(new Promise<string>(() => {}), controller.signal);
  controller.abort();
  await expect(pending).rejects.toHaveProperty("name", "AbortError");
  await expect(
    abortable(Promise.resolve("late result"), controller.signal),
  ).rejects.toHaveProperty("name", "AbortError");
});
