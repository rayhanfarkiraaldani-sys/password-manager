"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function DashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        router.push("/auth/login");
        return;
      }
      const userEmail = userData?.user?.email || "";
      setEmail(userEmail);
      const { data } = await supabase
        .from("items")
        .select("id, title, desc, created_at")
        .order("created_at", { ascending: false });
      setItems(data || []);
      setLoading(false);
    };
    run();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center gap-2">
          <div className="font-medium">User:</div>
          <div>{email || "-"}</div>
          <div className="flex-1" />
          <Link className="btn" href="/add">
            Tambah
          </Link>
          <button onClick={handleLogout} className="btn">
            Logout
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-2">Daftar Items</h3>
        {loading ? (
          <div className="muted">Memuat...</div>
        ) : items.length === 0 ? (
          <div className="muted">Belum ada data.</div>
        ) : (
          <div className="space-y-2">
            {items.map((x) => (
              <div
                key={x.id}
                className="flex items-center justify-between border-b last:border-0 py-2"
              >
                <div>
                  <div className="font-medium">{x.title}</div>
                  {x.desc && (
                    <div className="text-sm text-gray-500 mt-1">
                      {x.desc.substring(0, 50)}
                      {x.desc.length > 50 ? "..." : ""}
                    </div>
                  )}
                </div>
                <Link
                  className="text-blue-600 hover:underline"
                  href={`/view/${x.id}`}
                >
                  Lihat
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
