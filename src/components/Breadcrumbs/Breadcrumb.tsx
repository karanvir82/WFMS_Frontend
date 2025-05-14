import Link from "next/link";

interface BreadcrumbProps {
  pageName: string;
  userRole: "admin" | "sub-admin"; // Add user role prop
}

const Breadcrumb = ({ pageName, userRole }: BreadcrumbProps) => {
  const dashboardPath =
    userRole === "admin" ? "/admin/dashboard" : "/sub-admin/dashboard";

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="text-[22px] font-bold leading-[20px] text-dark dark:text-white">
        {pageName}
      </h1>

      <nav>
        <ol className="flex items-center gap-2">
          <li>
            <Link className="font-medium" href={dashboardPath}>
              Dashboard /
            </Link>
          </li>
          <li className="font-medium text-primary">{pageName}</li>
        </ol>
      </nav>
    </div>
  );
};

export default Breadcrumb;
