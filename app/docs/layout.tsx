import { DocsSidebar } from "@/components/docs/DocsSidebar";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto flex max-w-content flex-col md:flex-row">
        <DocsSidebar />
        <div className="flex-1 min-w-0 px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
          {children}
        </div>
      </div>
    </div>
  );
}
