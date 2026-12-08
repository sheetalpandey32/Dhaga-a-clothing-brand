import React from 'react';
import Link from 'next/link';

export default function Sidebar() {
  return (
    <aside className="sidebar h-screen w-full overflow-scroll overflow-x-hidden border-r-2
    border-[#fcfaf8] fixed top-0 left-0 bg-[#C0562F] text-white p-4"  >
      <Link href="/">
           Dhaga<span className="text-[#bd6849]">.</span>
       </Link>
      <nav>
        <ul>
          <li className="mb-2"><a href="/admin/dashboard" className="hover:underline">Dashboard</a></li>
          <li className="mb-2"><a href="/admin/products" className="hover:underline">Products</a></li>
          <li className="mb-2"><a href="/admin/category" className="hover:underline">Category</a></li>
          <li className="mb-2"><a href="/admin/users" className="hover:underline">Users</a></li>
          <li className="mb-2"><a href="/admin/orders" className="hover:underline">Orders</a></li>
        </ul>
      </nav>
    </aside>
  )
}
