import { useEffect, useRef, useState } from "react";
import { Landmark, MailCheck, CheckCircle, RefreshCw } from "lucide-react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import { getPendingEmail, getPendingLoginEmail, verifyEmail, verifyLoginCode, resendCode, resendLoginCode, signOut, pingApi, isApiOffline } from "../lib/storage";
import ApiOffline from "../components/ApiOffline";

const BOXES = 6;
const RESEND_WAIT = 60;

function VerifyEmail({ mode = "signup" }) {
  const isLogin = mode === "login";
  const [code, setCode] = useState(Array(BOXES).fill(""));
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(RESEND_WAIT);
  const [offline, setOffline] = useState(isApiOffline);
  const [checking, setChecking] = useState(false);
  const boxes = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Read once and kept. Confirming the code clears the pending address, and this
  // screen still has a success message to show before it hands over to the dashboard.
  const [email] = useState(isLogin ? getPendingLoginEmail : getPendingEmail);
  const returnPath = location.state?.from || "/dashboard";

  // A code went out the moment this screen opened, so the countdown starts running
  // now rather than only after the first resend.
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((left) => left - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    boxes.current[0]?.focus();
  }, []);

  // Nothing is waiting to be confirmed, so there is no code to enter here.
  if (!email) return <Navigate to="/login" replace />;

  const digits = code.join("");
  const busy = status === "verifying" || status === "sending" || status === "done";

  function focusBox(index) {
    boxes.current[Math.min(Math.max(index, 0), BOXES - 1)]?.focus();
  }

  function setDigit(index, value) {
    const typed = value.replace(/\D/g, "");

