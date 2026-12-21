"use client";

import { useEffect, useState } from "react";
import api, { getErrorMessage } from "@/src/services/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/user/admin/all")
      .then((res) => !cancelled && setUsers(res.data.users))
      .catch((err) => !cancelled && setError(getErrorMessage(err, "Could not load users.")));
    return () => {
      cancelled = true;
    };
  }, []);

  const term = search.trim().toLowerCase();
  const shown = users?.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(term));

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Users {users && `(${users.length})`}</h1>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email"
          aria-label="Search users"
          className="rounded-lg border p-2"
        />
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {!users && !error && <p>Loading users...</p>}
      {shown?.length === 0 && <p>No users found.</p>}

      {shown?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-cream-200 text-xs uppercase text-ink-500">
              <tr>
                {["Name", "Email", "Role", "Joined"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {shown.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}