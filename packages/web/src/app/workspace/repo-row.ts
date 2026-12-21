import type { WorkspaceRepoEntry } from "@repowise-dev/api-client/types";
import type { RepoRow } from "@repowise-dev/ui/overview";

/** Status the server may not have stamped yet, derived the same way everywhere. */
export function statusOf(repo: WorkspaceRepoEntry): "indexed" | "needs_index" | "missing_dir" {
  return repo.status ?? (repo.repo_id ? "indexed" : "needs_index");
}

/** Workspace init stores the root repo as "." regardless of the host OS. */
function localPath(repo: WorkspaceRepoEntry, root?: string | null): string {
  if (repo.path !== ".") return repo.path;
  if (!root) return repo.alias;
  if (/^[A-Za-z]:[\\/]+$/.test(root)) return root;
  return root.split(/[\\/]/).filter(Boolean).pop() ?? root;
}

export function toRow(repo: WorkspaceRepoEntry, workspaceRoot?: string | null): RepoRow {
  return {
    id: repo.alias,
    name: repo.alias,
    localPath: localPath(repo, workspaceRoot),
    href: repo.repo_id ? `/repos/${repo.repo_id}/overview` : "/workspace",
    status: statusOf(repo),
    // The wire carries 0-100; RepoRows reads 0-10.
    // Optional on the type, so a web build ahead of its server shows "—"
    // rather than NaN.
    health: repo.health_score == null ? null : repo.health_score / 10,
    fileCount: repo.file_count,
    hotspotCount: repo.hotspot_count,
    docPageCount: repo.page_count,
    docFreshPageCount: repo.fresh_page_count,
    // The workspace payload has no per-repo dead-export count; zero omits
    // that clause from the row.
    deadExportCount: 0,
    updatedAt: repo.indexed_at,
    indexBehind: null,
  };
}
