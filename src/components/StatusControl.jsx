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

