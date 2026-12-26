import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type CatalogRowAction = {
  key: string;
  label: string;
  accessibleName: string;
  tooltip: string;
  icon: LucideIcon;
  onClick: () => void;
  destructive?: boolean;
};

export function CatalogRowActions({
  actions,
  mobile = false,
  mobileColumns = 3,
  groupLabel,
}: {
  actions: CatalogRowAction[];
  mobile?: boolean;
  mobileColumns?: 2 | 3;
  groupLabel?: string;
}) {

  // Muestra texto en móvil y deja solo iconos con ayuda emergente en escritorio.
  if (mobile) {
    return (
      <div
        className={
          mobileColumns === 2 ? "grid grid-cols-2 gap-2" : "flex gap-2"
        }
      >
        {actions.map(({ key, label, icon: Icon, onClick, destructive }) => (
          <Button
            key={key}
            type="button"
            variant="outline"
            size="sm"
            className={`${mobileColumns === 3 ? "flex-1" : ""} ${
              destructive
                ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
                : "hover:!bg-foreground hover:!text-background"
            }`}
            onClick={onClick}
          >
            <Icon aria-hidden="true" />
            {label}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex justify-end gap-1"
      role={groupLabel ? "group" : undefined}
      aria-label={groupLabel}
    >
      {actions.map(
        ({
          key,
          accessibleName,
          tooltip,
          icon: Icon,
          onClick,
          destructive,
        }) => (
          <Tooltip key={key}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={accessibleName}
                className={
                  destructive
                    ? "text-destructive hover:!bg-destructive/15 hover:!text-destructive hover:!shadow-md"
                    : "hover:!bg-foreground hover:!text-background hover:!shadow-md"
                }
                onClick={onClick}
              >
                <Icon aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>{tooltip}</TooltipContent>
          </Tooltip>
        ),
      )}
    </div>
  );
}
