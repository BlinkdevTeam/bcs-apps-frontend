import { useState } from "react";

// ── DOCUMENT ACTION MODAL ─────────────────────────────────────────────────────
export default function DocumentModal({ doc, onClose, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const extCol = { pdf: "#f05a5a", docx: "#5a9af0", doc: "#5a9af0", xlsx: "#5af07a", xls: "#5af07a", pptx: "#f0c85a", png: "#b78cf0", jpg: "#b78cf0", jpeg: "#b78cf0" };
  const dSS    = {
    active:   { bg: "#0f1f0f", color: "#5af07a" },
    pending:  { bg: "#1f1a0f", color: "#f0c85a" },
    archived: { bg: "#111", color: "#888" },
  };

  function handleView() {
    if (!doc.url) return;
    window.open(doc.url, "_blank", "noopener,noreferrer");
  }

  async function handleDownload() {
    if (!doc.url) return;
    try {
      // Fetch as a blob so the browser downloads with the original filename
      // instead of navigating to the raw file (which some browsers do for PDFs/images).
      const res = await fetch(doc.url);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = doc.name || "document";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Download failed:", err);
      // Fallback: just open it, so the user can save manually
      window.open(doc.url, "_blank", "noopener,noreferrer");
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      await onDelete(doc.id);
      onClose();
    } catch (err) {
      console.error("Failed to delete document:", err);
      setDeleteError(
        err?.response?.data?.message ||
          (err?.response?.status === 403
            ? "You do not have permission to delete documents."
            : "Could not delete the document."),
      );
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  const statusStyle = dSS[doc.status] || dSS.active;

  return (
    <>
      <div className="fixed inset-0 z-40" style={{ backgroundColor: "rgba(0,0,0,0.75)" }} onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl flex flex-col" style={{ backgroundColor: "#0d0d0d", border: "1px solid #2a2a2a" }}>

          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5" style={{ borderBottom: "1px solid #1e1e1e" }}>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ fontFamily: "monospace", backgroundColor: "#1a1a1a", color: extCol[doc.ext] || "#888", border: "1px solid #2a2a2a" }}>
                {doc.ext.slice(0, 4).toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-normal text-white leading-snug">{doc.name}</h2>
                <p className="text-gray-500 text-xs mt-0.5" style={{ fontFamily: "system-ui,sans-serif" }}>
                  {doc.ext.toUpperCase()} · {doc.size} · {doc.version}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white text-xl ml-4 flex-shrink-0">✕</button>
          </div>

          {/* File details */}
          <div className="px-6 py-4 grid grid-cols-2 gap-4" style={{ borderBottom: "1px solid #1e1e1e" }}>
            {[
              ["Category",    doc.type],
              ["Status",      null],
              ["Uploaded",    doc.uploaded],
              ["Uploaded by", doc.uploader],
            ].map(([label, val]) => (
              <div key={label}>
                <p className="text-xs uppercase tracking-widest text-gray-600 mb-1" style={{ fontFamily: "system-ui,sans-serif" }}>{label}</p>
                {label === "Status"
                  ? <span className="text-xs px-2 py-0.5 rounded-full inline-block" style={{ fontFamily: "system-ui,sans-serif", ...statusStyle }}>{doc.status}</span>
                  : <p className="text-gray-200 text-sm" style={{ fontFamily: "system-ui,sans-serif" }}>{val || "—"}</p>
                }
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="px-6 py-5 space-y-3">
            <p className="text-xs uppercase tracking-widest text-gray-600 mb-3" style={{ fontFamily: "system-ui,sans-serif" }}>Actions</p>

            {deleteError && (
              <p className="text-xs px-3 py-2 rounded" style={{ fontFamily: "system-ui,sans-serif", backgroundColor: "#1f0f0f", color: "#f05a5a", border: "1px solid #3a1515" }}>
                {deleteError}
              </p>
            )}

            <button
              onClick={handleView}
              disabled={!doc.url}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-left hover:opacity-80 transition-opacity"
              style={{ fontFamily: "system-ui,sans-serif", backgroundColor: "#fff", color: "#000", opacity: doc.url ? 1 : 0.5, cursor: doc.url ? "pointer" : "not-allowed" }}
            >
              <span className="text-base">↗</span>
              <div>
                <p className="font-medium text-sm">View Document</p>
                <p className="text-xs opacity-60">Opens in a new tab</p>
              </div>
            </button>

            <button
              onClick={handleDownload}
              disabled={!doc.url}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-left hover:opacity-80 transition-opacity"
              style={{ fontFamily: "system-ui,sans-serif", backgroundColor: "#111", color: "#ccc", border: "1px solid #2a2a2a", opacity: doc.url ? 1 : 0.5, cursor: doc.url ? "pointer" : "not-allowed" }}
            >
              <span className="text-base">↓</span>
              <div>
                <p className="font-medium text-sm">Download</p>
                <p className="text-xs opacity-50">Save a copy to your device</p>
              </div>
            </button>

            <button
              onClick={handleDelete}
              disabled={deleting}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-left hover:opacity-80 transition-opacity"
              style={{
                fontFamily: "system-ui,sans-serif",
                backgroundColor: confirmDelete ? "#3a1515" : "#1f0f0f",
                color: "#f05a5a",
                border: `1px solid ${confirmDelete ? "#f05a5a" : "#3a1515"}`,
                opacity: deleting ? 0.6 : 1,
              }}
            >
              <span className="text-base">🗑</span>
              <div>
                <p className="font-medium text-sm">
                  {deleting ? "Deleting…" : confirmDelete ? "Click again to confirm" : "Delete"}
                </p>
                <p className="text-xs opacity-60">
                  {confirmDelete ? "This cannot be undone." : "Permanently remove this document"}
                </p>
              </div>
            </button>
          </div>

        </div>
      </div>
    </>
  );
}