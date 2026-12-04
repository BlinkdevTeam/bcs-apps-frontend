import { useState, useEffect, useCallback, useRef } from "react";
import api from "../../../api/axios";

import DocumentModal from "./DocumentModal";

const FONT = { fontFamily: "system-ui,sans-serif" };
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

const extColor = { pdf: "#f05a5a", docx: "#5a9af0", doc: "#5a9af0", xlsx: "#5af07a", xls: "#5af07a", png: "#b78cf0", jpg: "#b78cf0", jpeg: "#b78cf0" };

const STATUS_STYLE = {
  active: { bg: "#0f1f0f", color: "#5af07a" },
  pending: { bg: "#1f1a0f", color: "#f0c85a" },
  archived: { bg: "#111", color: "#888" },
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
      <p className="text-gray-600 text-sm" style={FONT}>
        No employee selected.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-gray-600 text-xs" style={FONT}>
          {docs.length} document{docs.length !== 1 ? "s" : ""}
        </p>

        <div className="flex items-center gap-2">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="text-xs rounded px-2 py-1.5 outline-none"
            style={{ ...FONT, backgroundColor: "#111", color: "#ccc", border: "1px solid #2a2a2a" }}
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
            className="px-3 py-1.5 rounded text-xs bg-white text-black hover:opacity-80"
            style={{ ...FONT, opacity: uploading ? 0.6 : 1 }}
          >
            {uploading ? "Uploading…" : "⬆ Upload"}
          </button>
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChosen} />
        </div>
      </div>

      {uploadError && (
        <p
          className="text-xs px-3 py-2 rounded"
          style={{ ...FONT, backgroundColor: "#1f0f0f", color: "#f05a5a", border: "1px solid #3a1a1a" }}
        >
          {uploadError}
        </p>
      )}

      <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #1e1e1e" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "#0a0a0a", borderBottom: "1px solid #1e1e1e" }}>
              {["Document", "Type", "Version", "Size", "Uploaded", "By", "Status"].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-normal text-gray-600"
                  style={{ ...FONT, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.07em" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #141414", backgroundColor: "#0d0d0d" }}>
                  <td colSpan={7} className="px-4 py-3">
                    <div className="h-4 rounded animate-pulse" style={{ backgroundColor: "#1a1a1a" }} />
                  </td>
                </tr>
              ))
            ) : error ? (
              <tr style={{ backgroundColor: "#0d0d0d" }}>
                <td colSpan={7} className="px-4 py-10 text-center">
                  <p className="text-xs mb-2" style={{ color: "#f05a5a", ...FONT }}>
                    {error}
                  </p>
                  <button
                    onClick={load}
                    className="text-xs px-2 py-1 rounded cursor-pointer"
                    style={{ backgroundColor: "#1a1a1a", color: "#ddd", border: "1px solid #2a2a2a" }}
                  >
                    Retry
                  </button>
                </td>
              </tr>
            ) : docs.length === 0 ? (
              <tr style={{ backgroundColor: "#0d0d0d" }}>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-gray-600" style={FONT}>
                  No documents uploaded yet.
                </td>
              </tr>
            ) : (
              docs.map((doc) => (
                <tr
                  key={doc.id}
                  onClick={() => setSelected(doc)}
                  className="cursor-pointer group transition-colors"
                  style={{ borderBottom: "1px solid #141414", backgroundColor: "#0d0d0d" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#141414")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#0d0d0d")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ ...MONO, backgroundColor: "#1a1a1a", color: extColor[doc.ext] || "#888" }}
                      >
                        {doc.ext.slice(0, 4).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-gray-200 text-sm group-hover:text-white transition-colors" style={FONT}>
                          {doc.name}
                        </p>
                        <p
                          className="text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          style={FONT}
                        >
                          Click to preview
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ ...FONT, backgroundColor: "#1a1a1a", color: "#888" }}
                    >
                      {CAT_LABEL[doc.type] || doc.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs" style={MONO}>
                    {doc.version}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs" style={MONO}>
                    {doc.size}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs" style={MONO}>
                    {doc.uploaded}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs" style={FONT}>
                    {doc.uploader}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ ...FONT, ...(STATUS_STYLE[doc.status] || STATUS_STYLE.active) }}
                    >
                      {doc.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && <DocumentModal doc={selected} onClose={() => setSelected(null)} onDelete={handleDeleteDoc} />}
    </div>
  );
}