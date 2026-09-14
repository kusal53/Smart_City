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

