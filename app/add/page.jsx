"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function AddPage() {
  const router = useRouter();
  const supabase = createClientComponentClient();

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        router.push("/auth/login");
      }
    };
    checkUser();
  }, [router, supabase]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
    }
  };

  const uploadFile = async (file, userId) => {
    try {
      // Generate unique filename
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}_${Math.random()
        .toString(36)
        .substring(7)}.${fileExt}`;

      setUploadProgress("Mengunggah file...");

      // Upload file to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("uploads")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      setUploadProgress("Mengambil URL file...");

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("uploads")
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (err) {
      throw new Error(`Gagal mengunggah file: ${err.message}`);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setUploadProgress("");

    try {
      // Get current user
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData?.user) {
        setError("Harus login terlebih dahulu");
        setLoading(false);
        return;
      }

      const userId = userData.user.id;
      let fileUrl = null;

      // Upload file if provided
      if (file) {
        try {
          fileUrl = await uploadFile(file, userId);
        } catch (uploadErr) {
          setError(uploadErr.message);
          setLoading(false);
          return;
        }
      }

      setUploadProgress("Menyimpan data...");

      // Insert data to items table
      const { error: insertError } = await supabase.from("items").insert([
        {
          title,
          desc,
          file_url: fileUrl,
          user_id: userId,
        },
      ]);

      if (insertError) {
        throw new Error(`Gagal menyimpan data: ${insertError.message}`);
      }

      // Success - redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat menyimpan data");
      setLoading(false);
      setUploadProgress("");
    }
  };

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-lg font-semibold mb-4">Tambah Item</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Title</label>
          <input
            className="input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={loading}
            placeholder="Masukkan title"
          />
        </div>

        <div>
          <label className="label">Deskripsi</label>
          <textarea
            className="input"
            rows={4}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            disabled={loading}
            placeholder="Masukkan deskripsi (opsional)"
          />
        </div>

        <div>
          <label className="label">File Upload</label>
          <input
            className="input"
            type="file"
            onChange={handleFileChange}
            disabled={loading}
            accept="*/*"
          />
          {file && (
            <p className="text-sm text-gray-600 mt-1">
              File dipilih: {file.name} ({(file.size / 1024 / 1024).toFixed(2)}{" "}
              MB)
            </p>
          )}
        </div>

        {uploadProgress && (
          <div className="text-sm text-blue-600">{uploadProgress}</div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="btn bg-gray-600 hover:bg-gray-700"
            disabled={loading}
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}
