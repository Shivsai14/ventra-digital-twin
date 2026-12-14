import { PROJECT_INFO } from "@/data/simulationData";
import { Panel } from "@/components/ui-kit";

export function ProjectInfo() {
  return (
    <Panel>
      <p className="label-tech mb-4">Project Information</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROJECT_INFO.map((item) => (
          <div key={item.label} className="border-l border-primary/30 pl-3">
            <p className="label-tech">{item.label}</p>
            <p className="mt-1 text-xs leading-snug text-foreground">{item.value}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}
