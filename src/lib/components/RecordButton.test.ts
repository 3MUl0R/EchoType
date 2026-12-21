import { fireEvent, render, screen } from "@testing-library/svelte";
import { invoke } from "@tauri-apps/api/core";
import { expect, it, vi } from "vitest";
import RecordButton from "./RecordButton.svelte";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

it("blocks duplicate starts and allows retry after capture fails", async () => {
  let rejectStart!: (reason: Error) => void;
  vi.mocked(invoke).mockReturnValueOnce(
    new Promise((_, reject) => {
      rejectStart = reject;
    }),
  );
  const onError = vi.fn();
  render(RecordButton, { onError });
  const button = screen.getByRole("button") as HTMLButtonElement;
  await fireEvent.click(button);
  await fireEvent.click(button);
  expect(invoke).toHaveBeenCalledTimes(1);
  expect(button.disabled).toBe(true);

  rejectStart(new Error("mic unavailable"));
  await vi.waitFor(() => expect(onError).toHaveBeenCalledOnce());
  expect(button.disabled).toBe(false);
  await fireEvent.click(button);
  expect(invoke).toHaveBeenCalledTimes(2);
  expect(button.getAttribute("aria-pressed")).toBe("true");
});
