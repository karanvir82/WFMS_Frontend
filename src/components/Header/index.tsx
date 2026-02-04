import Link from "next/link";
import DarkModeSwitcher from "./DarkModeSwitcher";
import DropdownNotification from "./DropdownNotification";
import DropdownUser from "./DropdownUser";
import Image from "next/image";
import SearchForm from "@/components/Header/SearchForm";

const Header = (props: {
  sidebarOpen: string | boolean | undefined;
  setSidebarOpen: (arg0: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (arg0: boolean) => void;
}) => {
  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    props.setIsCollapsed(!props.isCollapsed);
  };

  return (
    <header className="sticky top-0 z-999 flex w-full border-b border-stroke bg-gradient-to-r from-[#196ADF] to-[#0E3A79] dark:border-stroke-dark dark:bg-gray-dark h-12">
      <div className="flex w-full items-center justify-between px-3 py-0 shadow-md md:px-4 2xl:px-6">
        {/* Left - Logo and Brand */}
        <div className="flex items-center gap-16">
          <Link href="/" className="flex items-center gap-2 -ml-3">
            <img
              src="/images/icon/Onaqt(1).png"
              alt="WFMS Logo"
              width={90}
              height={40}
              className="font-Bold "
            />
            {/* <span className="text-white text-xl font-bold">Wfms</span> */}
          </Link>

          {/* Center - Search Bar */}
          {/* <div className="flex items-center gap-6 max-w-md mx-4">
            <img src="/images/icon/menubar.svg" alt="Menu" width={18} height={18} />

            <SearchForm />
          </div> */}
          <div className="flex items-center gap-6 max-w-md mx-1 -ml-2">
            <button
              onClick={handleMenuToggle}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <img
                src="/images/icon/menubar.svg"
                alt="Menu"
                width={18}
                height={18}
              />
            </button>
            {/* <SearchForm /> */}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            aria-controls="sidebar"
            onClick={(e) => {
              e.stopPropagation();
              props.setSidebarOpen(!props.sidebarOpen);
            }}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          ></button>

          {/* User Dropdown */}
          <DropdownUser />
        </div>
      </div>
    </header>
  );
};

export default Header;
