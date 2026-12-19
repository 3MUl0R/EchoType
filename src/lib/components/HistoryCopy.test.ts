import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import HistoryEntry from "./HistoryEntry.svelte";

const entry = {
  id: 1, text: "Sample", created_at: "2026-01-01", is_private: false,
  audio_path: null, engine_id: null, language: null, words_per_minute: null, duration_ms: null,
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("performs only one write when browser copy succeeds", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const onCopy = vi.fn();
  render(HistoryEntry, { entry, onCopy });
  await fireEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
  expect(await screen.findByTitle("Copied!")).toBeTruthy();
  expect(writeText).toHaveBeenCalledWith(entry.text);
  expect(onCopy).not.toHaveBeenCalled();
});

it("acknowledges a successful native fallback after browser rejection", async () => {
  vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error()) } });
  const onCopy = vi.fn().mockResolvedValue(true);
  render(HistoryEntry, { entry, onCopy });
  await fireEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
  expect(await screen.findByTitle("Copied!")).toBeTruthy();
  expect(onCopy).toHaveBeenCalledWith(entry.id);
});

it("does not signal success when both paths fail", async () => {
  vi.stubGlobal("navigator", { clipboard: undefined });
  const onCopy = vi.fn().mockResolvedValue(false);
  render(HistoryEntry, { entry, onCopy });
  await fireEvent.click(screen.getByRole("button", { name: "Sample" }));
  await fireEvent.click(screen.getByRole("button", { name: "Copy Text" }));
  expect(onCopy).toHaveBeenCalledOnce();
  expect(screen.queryByTitle("Copied!")).toBeNull();
});
