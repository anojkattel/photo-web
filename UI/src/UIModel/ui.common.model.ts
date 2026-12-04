import type { LucideIcon } from "lucide-react";

export class UICommon {
  id?: string;
  title?: string;
  description?: string;
}

export class TabModel extends UICommon {
  icon?: LucideIcon;
}
