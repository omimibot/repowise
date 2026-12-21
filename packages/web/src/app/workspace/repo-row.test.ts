import { describe, expect, it } from "vitest";
import type { WorkspaceRepoEntry } from "@repowise-dev/api-client/types";
import { toRow } from "./repo-row";

const repo: WorkspaceRepoEntry = {
  alias: "primary",
  path: ".",
  is_primary: true,
  indexed_at: "2026-01-01T00:00:00Z",
  last_commit_at_index: null,
  repo_id: "repo-1",
  file_count: 42,
  symbol_count: 100,
  page_count: 12,
  fresh_page_count: 10,
  doc_coverage_pct: 90,
  hotspot_count: 3,
  health_score: 87,
};

describe("toRow", () => {
  it.each([
    "/home/user/ws-root",
    "/home/user/ws-root/",
    "C:\\Users\\dev\\ws-root",
    "C:\\Users\\dev\\ws-root\\",
  ])("shows the root folder name for %s", (root) => {
    expect(toRow(repo, root).localPath).toBe("ws-root");
  });

  it.each(["/", "C:\\"])("keeps the filesystem root %s readable", (root) => {
    expect(toRow(repo, root).localPath).toBe(root);
  });

  it.each(["", null, undefined])("uses the alias when the root is %s", (root) => {
    expect(toRow(repo, root).localPath).toBe("primary");
  });

  it.each(["svc", "./svc", "packages/api", "packages\\api"])("keeps %s unchanged", (path) => {
    expect(toRow({ ...repo, path }, "/home/user/ws-root").localPath).toBe(path);
  });

  it("changes only the display path and leaves the workspace entry intact", () => {
    expect(toRow(repo, "/home/user/ws-root")).toEqual({
      id: "primary",
      name: "primary",
      localPath: "ws-root",
      href: "/repos/repo-1/overview",
      status: "indexed",
      health: 8.7,
      fileCount: 42,
      hotspotCount: 3,
      docPageCount: 12,
      docFreshPageCount: 10,
      deadExportCount: 0,
      updatedAt: repo.indexed_at,
      indexBehind: null,
    });
    expect(repo.path).toBe(".");
  });

  it("keeps explicit status and the fallbacks for an unindexed repo", () => {
    const unindexed = { ...repo, repo_id: null, health_score: null };
    expect(toRow(unindexed)).toMatchObject({
      status: "needs_index",
      href: "/workspace",
      health: null,
    });
    expect(toRow({ ...unindexed, status: "missing_dir" }).status).toBe("missing_dir");
  });
});
