"use client";

import { Filter, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DataToolbar({ placeholder = "Search records" }: { placeholder?: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder={placeholder} />
      </div>
      <div className="flex gap-2">
        <Button variant="outline">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
      </div>
    </div>
  );
}

