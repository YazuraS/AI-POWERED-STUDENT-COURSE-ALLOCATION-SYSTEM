import { Button } from "@/components/ui/button";

export function PageHeader({
  title,
  description,
  action,
  icon: Icon
}: {
  title: string;
  description: string;
  action?: { label: string; icon?: React.ElementType };
  icon?: React.ElementType;
}) {
  const ActionIcon = action?.icon;
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-3">
        {Icon ? (
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
        <div>
          <h1 className="text-2xl font-bold tracking-normal md:text-3xl">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
      {action ? (
        <Button>
          {ActionIcon ? <ActionIcon className="h-4 w-4" /> : null}
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}

