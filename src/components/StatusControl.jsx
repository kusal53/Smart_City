import { useEffect, useState } from "react";
import { Wrench, Loader2 } from "lucide-react";
import { STATUSES, updateReportStatus, statusLabel } from "../lib/storage";

// The panel a ward officer uses to move a report along. Residents never see it, and
// the API checks the role and the ward again on every call, so this is the
// convenience rather than the rule.
function StatusControl({ report, onUpdated }) {
  const [choice, setChoice] = useState(report.status);
  const [summary, setSummary] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    setChoice(report.status);
    setSummary("");
    setDone("");
    setError("");
  }, [report.id, report.status]);

  const changed = choice !== report.status;
  const needsSummary = choice === "resolved";

  async function handleSave() {
    setError("");
    setDone("");

    if (needsSummary && !summary.trim()) {
      return setError("Say what was done before marking this resolved.");
    }

    setSaving(true);
    try {
      const updated = await updateReportStatus(report.id, choice, summary.trim());
      onUpdated(updated);
      setSummary("");
      setDone(`Everyone following this report has been told it is now ${statusLabel(updated.status)}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4">
      <div className="flex items-center gap-2 mb-1">
        <Wrench size={16} className="text-violet-600" />
        <h3 className="text-sm font-bold text-gray-900">Ward officer controls</h3>
      </div>
      <p className="text-xs text-gray-400 mb-4">The report owner and ward participants receive an in-app update. The report owner also receives email when email updates are enabled.</p>

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <button
            key={status.key}
            type="button"
            onClick={() => setChoice(status.key)}
            disabled={saving}
            className={`text-xs font-semibold px-4 py-2 rounded-full border transition-colors disabled:opacity-60 ${
              choice === status.key ? "bg-violet-600 border-violet-600 text-white" : "bg-white border-gray-200 text-gray-600 hover:border-violet-300 hover:text-violet-700"
            }`}
          >
            {status.label}
            {report.status === status.key && " (now)"}
          </button>
        ))}
      </div>

