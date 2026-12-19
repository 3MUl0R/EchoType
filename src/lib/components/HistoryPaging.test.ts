import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { invoke } from "@tauri-apps/api/core";
import History from "./History.svelte";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

it("keeps the next unseen entry reachable after deleting a loaded row", async () => {
  const rows = Array.from({ length: 21 }, (_, id) => ({
    id, text: `Entry ${id}`, created_at: "2026-01-01", words_per_minute: null,
  }));
  vi.mocked(invoke).mockImplementation(async (cmd, args) => {
    if (cmd === "get_history_count") return rows.length;
    if (cmd === "delete_history_entry") return rows.shift();
    const { offset, limit } = args as { offset: number; limit: number };
    return rows.slice(offset, offset + limit);
  });
  render(History);
  await fireEvent.click(await screen.findByRole("button", { name: "Entry 0" }));
  await fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(screen.queryByText("Entry 0")).toBeNull());
  await fireEvent.click(screen.getByRole("button", { name: "Load More" }));
  await waitFor(() => expect(invoke).toHaveBeenCalledWith("get_history", { offset: 19, limit: 20 }));
  expect(await screen.findByText("Entry 20")).toBeTruthy();
});
