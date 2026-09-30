import { useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { X, MapPin, Camera, Image as ImageIcon } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { getUser, addReport, readImageFile, CATEGORIES } from "../lib/storage";

const MAX_PHOTOS = 4;

function NewReport() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = getUser();

  const requested = searchParams.get("category");
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES.some((c) => c.key === requested) ? requested : "road");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState([]);
  const [location, setLocation] = useState([user.area, user.ward].filter(Boolean).join(", ") || user.ward);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const cameraInput = useRef(null);
  const galleryInput = useRef(null);

  const step = title.trim() && location.trim() ? 3 : title.trim() ? 2 : 1;

  // Clear a validation message as soon as the reporter starts fixing it.
  function edit(setter) {
    return (e) => {
      setter(e.target.value);
      setError("");
    };
  }

  async function handleFiles(e) {
    const files = [...e.target.files];
    e.target.value = "";
    if (files.length === 0) return;
    setError("");
    try {
      const added = [];
      for (const file of files.slice(0, MAX_PHOTOS - photos.length)) {
        added.push(await readImageFile(file));
      }
      setPhotos((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err.message);
    }
  }

