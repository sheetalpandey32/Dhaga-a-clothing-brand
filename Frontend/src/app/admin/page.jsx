 import Sidebar from "@/components/Sidebar";

 export default function AdminLayout({ children }) {
   return (
    <div className="main flex">
            <div className="sidebarWrapper w-[18%]  ">
             <Sidebar />
            </div>
            <div className="rightContent ">
             {children} 
            </div>
     </div>
   );
 }
