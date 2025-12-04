import Link from "next/link";
import { useRouter } from "next/navigation";

interface BreadcrumbsProps {
  items: Array<{
    label: string;
    href?: string;
  }>;
  className?: string;
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = "" }) => {
  const router = useRouter();
  return (
    <nav className={`flex items-center text-sm text-gray-500 space-x-2 ${className}`} aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <span key={item.label} className="flex items-center">
          {item.href ? (
            <Link href={item.href} className="text-[#1398EA] hover:underline text-base font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-700 font-medium  text-base">{item.label}</span>
          )}
          {idx < items.length - 1 && (
            <svg className="mx-2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          )}
        </span>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
