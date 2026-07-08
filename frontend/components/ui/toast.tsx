"use client";

import * as ToastPrimitive from "@radix-ui/react-toast";
import { CheckCircle2, X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

type ToastItem = {
  id: string;
  title: string;
  description?: string;
};

let listeners: Array<(toast: ToastItem) => void> = [];

export function toast(toast: Omit<ToastItem, "id">) {
  const item = { ...toast, id: crypto.randomUUID() };
  listeners.forEach((listener) => listener(item));
}

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    const listener = (item: ToastItem) => setItems((current) => [...current, item]);
    listeners = [...listeners, listener];
    return () => {
      listeners = listeners.filter((registered) => registered !== listener);
    };
  }, []);

  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {items.map((item) => (
        <ToastPrimitive.Root
          key={item.id}
          className={cn(
            "grid grid-cols-[auto_1fr_auto] items-start gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-soft",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out"
          )}
          onOpenChange={(open) => {
            if (!open) setItems((current) => current.filter((toastItem) => toastItem.id !== item.id));
          }}
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
          <div>
            <ToastPrimitive.Title className="text-sm font-semibold">{item.title}</ToastPrimitive.Title>
            {item.description ? (
              <ToastPrimitive.Description className="mt-1 text-sm text-muted-foreground">
                {item.description}
              </ToastPrimitive.Description>
            ) : null}
          </div>
          <ToastPrimitive.Close className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3" />
    </ToastPrimitive.Provider>
  );
}

