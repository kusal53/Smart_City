import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Home, ClipboardList, ClipboardCheck, PlusCircle, Bell, User, Settings, LogOut } from "lucide-react";
import { getUser, fullName, initials, signOut, getUnread } from "../lib/storage";

const residentNavItems = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/my-issues", label: "My Issues", icon: ClipboardList },
  { to: "/newReport", label: "New Issue", icon: PlusCircle, raised: true },
  { to: "/notifications", label: "Alerts", icon: Bell, alerts: true },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/accountSetting", label: "Settings", icon: Settings },
];

const authorityNavItems = [
  { to: "/authority", label: "Officer Queue", icon: ClipboardCheck },
  { to: "/my-issues", label: "My Issues", icon: ClipboardList },
  { to: "/newReport", label: "New Issue", icon: PlusCircle, raised: true },
  { to: "/notifications", label: "Alerts", icon: Bell, alerts: true },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/accountSetting", label: "Settings", icon: Settings },
];

// The count sits on the Alerts item. Past nine it becomes 9+, so a busy week cannot
// stretch the pill out of shape.
function UnreadBadge({ count, className }) {
  if (count < 1) return null;

  return (
    <span aria-label={`${count} unread`} className={`min-w-4.5 h-4.5 px-1 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center ${className}`}>
      {count > 9 ? "9+" : count}
    </span>
  );
}

function Sidebar() {
  const [user, setUser] = useState(getUser);
  const [unread, setUnread] = useState(getUnread);
  const navigate = useNavigate();
  const navItems = user?.role === "authority" ? authorityNavItems : residentNavItems;

  // storage.js fires "ck-change" whenever the session or the unread count moves, so
  // both stay right without this component doing any fetching of its own.
  useEffect(() => {
    const sync = () => {
      setUser(getUser());
      setUnread(getUnread());
    };

    window.addEventListener("ck-change", sync);
    return () => window.removeEventListener("ck-change", sync);
  }, []);

