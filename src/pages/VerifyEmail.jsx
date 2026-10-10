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

    setCode((prev) => {
      const next = [...prev];
      if (typed === "") {
        next[index] = "";
        return next;
      }
      for (let i = 0; i < typed.length && index + i < BOXES; i += 1) next[index + i] = typed[i];
      return next;
    });

    if (typed !== "") focusBox(index + typed.length);
  }

  // A box holds one character, so a code pasted from the email has to be spread
  // across all six of them.
  function handlePaste(e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, BOXES);
    if (!pasted) return;

    e.preventDefault();
    setCode(Array.from({ length: BOXES }, (_, i) => pasted[i] || ""));
    focusBox(pasted.length);
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && code[index] === "") focusBox(index - 1);
    if (e.key === "ArrowLeft") focusBox(index - 1);
    if (e.key === "ArrowRight") focusBox(index + 1);
  }

  async function retryConnection() {
    setChecking(true);
    const up = await pingApi();
    setOffline(!up);
    if (up) setError("");
    setChecking(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (digits.length !== BOXES) return setError("Enter all six digits of the code.");

    setStatus("verifying");
    try {
      await (isLogin ? verifyLoginCode(digits) : verifyEmail(digits));
      setStatus("done");
      setTimeout(() => navigate(returnPath, { replace: true }), 900);
    } catch (err) {
      setStatus("idle");
      setOffline(Boolean(err.offline));
      if (!err.offline) setError(err.message);
      // A rejected code is never worth re-sending, so the boxes start clean.
      setCode(Array(BOXES).fill(""));
      focusBox(0);
    }
  }

  async function handleResend() {
    setError("");
    setNotice("");
    setStatus("sending");

    try {
      await (isLogin ? resendLoginCode() : resendCode());
      setNotice(`A new code is on its way to ${email}.`);
      setCooldown(RESEND_WAIT);
      setCode(Array(BOXES).fill(""));
      focusBox(0);
    } catch (err) {
      setOffline(Boolean(err.offline));
      if (!err.offline) setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  // Leaving clears the pending authentication step on the API too, so the next
  // person to use this browser does not land back on someone else's code screen.
  async function useAnotherEmail() {
    await signOut().catch(() => {});
    navigate(isLogin ? "/login" : "/signup", { replace: true });
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="bg-white p-4 flex items-center gap-3 shadow-sm relative z-2">
        <Landmark size={50} strokeWidth={2} className="p-3 rounded-2xl bg-purple-800 text-white" />
        <h1 className="text-2xl font-bold text-purple-600">ComplainKendra</h1>
      </div>

      <div className="flex justify-center items-start pt-10 px-4">
        <div className="flex flex-col items-center w-full max-w-md">
          <div className="bg-purple-500 rounded-4xl shadow-lg w-full pt-30 pb-24 px-8 flex flex-col items-center relative -top-30 z-1">
            <div className="bg-white/10 border border-white/30 rounded-2xl p-3 mb-4">
              <MailCheck size={40} strokeWidth={2} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">Check your email</h2>
            <p className="text-white/80 mt-1">{isLogin ? "Enter one code to finish signing in." : "One code and your account is ready."}</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-4xl shadow-lg w-full p-8 -mt-16 relative z-3 -top-30">
            <p className="text-sm text-gray-500">We sent a 6-digit code to</p>
            <p className="font-semibold text-gray-800 break-all mb-6">{email}</p>

