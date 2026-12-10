import { useState, useEffect, useCallback, useRef } from "react";
import { Upload, FileText } from "lucide-react";
import api from "../../../api/axios";

import DocumentModal from "./DocumentModal";

// ── THEME (monday.com dark, same as ProfilePage / Leave / OT-UT tabs) ────────
const T = {
  page: "#181B34",
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  border: "#3A3E5E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FB275D",
  dangerSoft: "#FF6B7A",
  success: "#00C875",
  warning: "#FDAB3D",
};

const MONO = { fontFamily: "monospace" };

// Categories offered when uploading. "general" is the backend default for anything uncategorized.
const UPLOAD_CATS = ["contract", "legal", "benefits", "review", "policy", "payroll", "general"];
const CAT_LABEL = {
  contract: "Contract",
  legal: "Legal",
  benefits: "Benefits",
  review: "Review",
  policy: "Policy",
  payroll: "Payroll",
  general: "General",
};

// File-type tile colors (brighter tones that read on navy)
const extColor = {
  pdf: "#FF6B7A",
  docx: "#579BFC",
  doc: "#579BFC",
  xlsx: "#4ADE80",
  xls: "#4ADE80",
  png: "#B78CF0",
  jpg: "#B78CF0",
  jpeg: "#B78CF0",
};

const STATUS_COLORS = {
  active: T.success,
  pending: T.warning,
  archived: T.textMuted,
};

function extFromName(name = "") {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "file";
}

function fmtSize(bytes) {
  if (bytes === null || bytes === undefined) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d) ? "—" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Maps a /api/documents record into the shape DocumentModal and this table expect.
function normalizeDoc(d) {
  const ext = extFromName(d.original_name);
  return {
    id: d.id,
    name: d.original_name,
    type: d.category || "general",
    size: fmtSize(d.size_bytes),
    uploaded: fmtDate(d.createdAt),
    uploader: d.UploadedBy ? `${d.UploadedBy.first_name} ${d.UploadedBy.last_name}`.trim() : "—",
    status: d.status || "active",
    ext,
    version: "v1.0",
    url: d.url,
  };
}

function StatusPill({ status }) {
  const c = STATUS_COLORS[status] || T.textMuted;
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
      style={{ backgroundColor: c + "22", color: c, border: `1px solid ${c}40` }}
    >
      {status}
    </span>
  );
}

export default function DocumentsTab({ emp }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [uploadCategory, setUploadCategory] = useState("general");
  const fileInputRef = useRef(null);

  const load = useCallback(() => {
    if (!emp?.id) return;
    setLoading(true);
    api
      .get("/api/documents", { params: { employee_id: emp.id } })
      .then((r) => {
        setDocs((r.data?.documents || []).map(normalizeDoc));
        setError(null);
      })
      .catch((e) => {
        console.error("Failed to load documents:", e);
        setError(
          e.response?.data?.message ||
            (e.response?.status === 403
              ? "You do not have permission to view documents."
              : "Could not load documents."),
        );
      })
      .finally(() => setLoading(false));
  }, [emp?.id]);

  useEffect(() => {
    load();
  }, [load]);

  function openFilePicker() {
    setUploadError(null);
    fileInputRef.current?.click();
  }

  async function handleFileChosen(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !emp?.id) return;

    setUploading(true);
    setUploadError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("employee_id", emp.id);
      form.append("category", uploadCategory);

      await api.post("/api/documents", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      load();
    } catch (err) {
      console.error("Failed to upload document:", err);
      setUploadError(
        err.response?.data?.message ||
          (err.response?.status === 403
            ? "You do not have permission to upload documents."
            : "Could not upload the document."),
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteDoc(id) {
    await api.delete(`/api/documents/${id}`);
    setDocs((prev) => prev.filter((d) => d.id !== id));
  }

  if (!emp?.id) {
    return (
      <p className="text-sm" style={{ color: T.textMuted }}>
        No employee selected.
      </p>
    );
  }

  const columns = ["Document", "Type", "Version", "Size", "Uploaded", "By", "Status"];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs" style={{ color: T.textMuted }}>
          {docs.length} document{docs.length !== 1 ? "s" : ""}
        </p>

        <div className="flex items-center gap-2">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="cursor-pointer rounded-lg px-3 py-2 text-xs outline-none transition-colors hover:bg-[#2B2E50] focus:border-[#579BFC]"
            style={{
              backgroundColor: T.surface,
              color: T.text,
              border: `1px solid ${T.border}`,
              colorScheme: "dark",
            }}
          >
            {UPLOAD_CATS.map((c) => (
              <option key={c} value={c}>
                {CAT_LABEL[c] || c}
              </option>
            ))}
          </select>

          <button
            onClick={openFilePicker}
            disabled={uploading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium text-white transition hover:brightness-110"
            style={{
              backgroundColor: T.primary,
              opacity: uploading ? 0.6 : 1,
              cursor: uploading ? "not-allowed" : "pointer",
            }}
          >
            <Upload size={14} strokeWidth={2} />
            {uploading ? "Uploading…" : "Upload"}
          </button>
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChosen} />
        </div>
      </div>

      {uploadError && (
        <p
          className="rounded-lg px-3 py-2 text-xs"
          style={{
            backgroundColor: T.danger + "1A",
            color: T.dangerSoft,
            border: `1px solid ${T.danger}40`,
          }}
        >
          {uploadError}
        </p>
      )}

      {/* Table */}
      <div
        className="overflow-x-auto rounded-xl"
        style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: T.surfaceAlt, borderBottom: `1px solid ${T.border}` }}>
              {columns.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider"
                  style={{ color: T.textMuted }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td colSpan={7} className="px-4 py-3">
                    <div
                      className="h-4 animate-pulse rounded"
                      style={{ backgroundColor: T.surfaceAlt }}
                    />
                  </td>
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center">
                  <p className="mb-3 text-sm" style={{ color: T.dangerSoft }}>
                    {error}
                  </p>
                  <button
                    onClick={load}
                    className="cursor-pointer rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-[#2B2E50] hover:text-white"
                    style={{
                      backgroundColor: T.surfaceAlt,
                      color: T.text,
                      border: `1px solid ${T.border}`,
                    }}
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : docs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-14 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: T.surfaceAlt,
                        border: `1px solid ${T.border}`,
                        color: T.textMuted,
                      }}
                    >
                      <FileText size={20} strokeWidth={1.8} />
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: T.text }}>
                        No documents yet
                      </p>
                      <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
                        Uploaded files for this employee will show up here.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              docs.map((doc) => {
                const tile = extColor[doc.ext] || T.textMuted;
                return (
                  <tr
                    key={doc.id}
                    onClick={() => setSelected(doc)}
                    className="group cursor-pointer transition-colors hover:bg-[#2B2E50]"
                    style={{ borderBottom: `1px solid ${T.border}` }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold"
                          style={{
                            ...MONO,
                            backgroundColor: tile + "22",
                            color: tile,
                            border: `1px solid ${tile}40`,
                          }}
                        >
                          {doc.ext.slice(0, 4).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="truncate text-sm font-medium transition-colors group-hover:text-white"
                            style={{ color: T.text }}
                          >
                            {doc.name}
                          </p>
                          <p
                            className="text-xs opacity-0 transition-opacity group-hover:opacity-100"
                            style={{ color: T.textMuted }}
                          >
                            Click to preview
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="rounded px-2 py-0.5 text-xs"
                        style={{
                          backgroundColor: T.surfaceAlt,
                          color: T.text,
                          border: `1px solid ${T.border}`,
                        }}
                      >
                        {CAT_LABEL[doc.type] || doc.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.textMuted }}>
                      {doc.version}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.text }}>
                      {doc.size}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs" style={{ ...MONO, color: T.text }}>
                      {doc.uploaded}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: T.text }}>
                      {doc.uploader}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={doc.status} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <DocumentModal doc={selected} onClose={() => setSelected(null)} onDelete={handleDeleteDoc} />
      )}
    </div>
  );
}