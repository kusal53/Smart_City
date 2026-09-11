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

