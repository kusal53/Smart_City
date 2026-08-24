import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { loadSession, getUser, getSettings, getPendingEmail, getPendingLoginEmail, getNotificationUpdates, markNotificationRead } from "./lib/storage";
import RequireAuth from "./components/RequireAuth";
import RequireAuthority from "./components/RequireAuthority";
import LiveNotificationToast from "./components/LiveNotificationToast";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import AuthorityDashboard from "./pages/AuthorityDashboard";
import MyIssues from "./pages/MyIssues";
import NewReport from "./pages/NewReport";
import Comment from "./pages/Comment";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import AccountSettings from "./pages/AccountSettings";

const NOTIFICATION_POLL_MS = 5000;
const BACKGROUND_NOTIFICATION_POLL_MS = 15000;

// Where the app opens. A sign-up that was left waiting on its code picks up where it
// stopped rather than starting over at the sign-in form.
function landingPath() {
  if (getUser()) return getUser().role === "authority" ? "/authority" : "/dashboard";
  if (getPendingLoginEmail()) return "/verify-login";
  if (getPendingEmail()) return "/verify-email";
  return "/login";
}

