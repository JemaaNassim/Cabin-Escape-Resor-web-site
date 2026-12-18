import SideNavigation from "@/app/_components/SideNavigation";

export default function Layout({ children }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <SideNavigation />
      <div className="min-w-0 py-1">{children}</div>
    </div>
  );
}
