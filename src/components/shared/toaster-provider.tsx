"use client";

import { Toaster } from "sonner";

export default function ToasterProvider() {
  return (
    <Toaster
      position="top-center"
      theme="light"
      richColors
      closeButton
      expand
      visibleToasts={3}
      duration={6000}
      gap={12}
      offset={24}
      toastOptions={{
        classNames: {
          toast: "font-sans rounded-xl shadow-xl border",
          title: "font-semibold text-sm",
          description: "text-sm",
        },
      }}
    />
  );
}
