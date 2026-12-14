import { Outlet, createFileRoute } from "@tanstack/react-router";
import { CommandTopBar } from "@/components/command/CommandTopBar";
import { BottomControlStrip } from "@/components/command/BottomControlStrip";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <div className="tech-grid flex min-h-screen flex-col bg-[#040914] xl:h-screen xl:overflow-hidden">
      <CommandTopBar />
      <div className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden xl:overflow-hidden">
        <Outlet />
      </div>
      <BottomControlStrip />
    </div>
  );
}
