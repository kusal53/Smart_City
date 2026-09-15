import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Settings, Bell, ShieldCheck, Lock, UserCog, MessageSquare, Building2, Check, LogOut, ChevronRight, Landmark } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Modal from "../components/Modal";
import { getUser, getSettings, getWards, saveSettings, updateUser, changePassword, signOut, formatDate } from "../lib/storage";

function Toggle({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${checked ? "bg-violet-600" : "bg-gray-200"}`}>
      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

// A row inside a settings card
function SettingRow({ icon, title, subtitle, subtitleColor, right, onClick }) {
  const content = (
    <>
      <div className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">{icon}</div>
      <div className="flex-1 min-w-0 text-left">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className={`text-xs mt-0.5 ${subtitleColor || "text-gray-400"}`}>{subtitle}</p>
      </div>
      {right}
    </>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
        {content}
      </button>
    );
  }
  return <div className="flex items-center gap-3 px-4 py-3.5">{content}</div>;
}

// Notifications / Privacy & Security
function SettingsCard({ icon, label, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2 text-violet-600">
        {icon}
        <h3 className="text-xs font-bold tracking-wide">{label}</h3>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">{children}</div>
    </div>
  );
}

function OptionList({ options, value, onSelect }) {
  return (
    <div className="divide-y divide-gray-100">
      {options.map((option) => (
        <button key={option.value} onClick={() => onSelect(option.value)} className={`w-full flex items-center justify-between px-1 py-3 text-sm text-left ${value === option.value ? "text-violet-600 font-semibold" : "text-gray-700 hover:text-violet-600"}`}>
          {option.label}
          {value === option.value && <Check size={18} />}
        </button>
      ))}
    </div>
  );
}

export default function AccountSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser);
  const [settings, setSettings] = useState(getSettings);
  const [browserPermission, setBrowserPermission] = useState(() => typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported");
  const [wards, setWards] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getWards()
      .then(setWards)
      .catch((err) => setError(err.message));
  }, []);

  async function update(changes) {
    if (changes.push_notifications === true) return enableBrowserNotifications();

    try {
      setSettings(await saveSettings(changes));
    } catch (err) {
      setNotice("");
      setError(err.message);
    }
  }

  async function enableBrowserNotifications() {
    setError("");
    setNotice("");

    if (!("Notification" in window)) {
      setError("This browser does not support desktop notifications. Live alerts will still appear in the app.");
      return;
    }

    try {
      const permission = browserPermission === "default"
        ? await Notification.requestPermission()
        : browserPermission;
      setBrowserPermission(permission);
      if (permission !== "granted") {
        setError(permission === "denied"
          ? "Browser notifications are blocked for this site. Allow them in your browser settings, then try again."
          : "Allow browser notifications to receive desktop alerts.");
        return;
      }

      setSettings(await saveSettings({ push_notifications: true }));
      setNotice("Browser alerts are enabled. Keep ComplainKendra open to receive live desktop notifications.");
    } catch (err) {
      setError(err.message);
    }
  }

  function closeDialog() {
    setDialog(null);
    setPasswordForm({ current: "", next: "", confirm: "" });
    setPin("");
    setError("");
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setError("");
    if (passwordForm.next.length < 8) return setError("Your new password must be at least 8 characters.");
    if (passwordForm.next !== passwordForm.confirm) return setError("The two passwords do not match.");
    try {
      setUser(await changePassword(passwordForm.current, passwordForm.next));
      setNotice("Your password has been updated.");
      closeDialog();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeWard(wardId) {
    try {
      const updated = await updateUser({
        first_name: user.first_name,
        last_name: user.last_name,
        mobile: user.mobile,
        area: user.area,
        bio: user.bio,
        ward_id: wardId,
      });
      setUser(updated);
      setNotice(`Your default ward is now ${updated.ward}.`);
      closeDialog();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* ---------------- Compoenent Sidebar attached  ---------------- */}
      <Sidebar />

