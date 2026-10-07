import { useEffect, useState } from "react";
import { Landmark, Mail, Lock, User, Smartphone, MapPin, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { signUp, getWards, emailProblem, nameProblem, mobileProblem, isApiOffline } from "../lib/storage";
import ApiOffline from "../components/ApiOffline";

function Signup() {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", mobile: "", ward_id: "", password: "", confirm: "" });
  const [wards, setWards] = useState([]);
  const [wardStatus, setWardStatus] = useState("loading");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(isApiOffline);
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();

  // The ward list is the first thing this page needs from the API, so loading it
  // doubles as the check for whether the API is running at all.
  function loadWards() {
    setWardStatus("loading");
    return getWards()
      .then((list) => {
        setWards(list);
        setForm((prev) => ({ ...prev, ward_id: prev.ward_id || String(list[2]?.id || list[0]?.id || "") }));
        setWardStatus(list.length ? "ready" : "empty");
        setOffline(false);
      })
      .catch((err) => {
        setWardStatus("error");
        setOffline(Boolean(err.offline));
      });
  }

  // loadWards returns a promise, so it cannot be the effect callback itself —
  // React would mistake the promise for a cleanup function.
  useEffect(() => {
    loadWards();
  }, []);

  async function retryConnection() {
    setChecking(true);
    await loadWards();
    setChecking(false);
  }

