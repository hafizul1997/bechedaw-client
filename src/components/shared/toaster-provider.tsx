"use client";

import { Toaster } from "sonner";

export default function ToasterProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      expand={false}
      duration={4000}
      visibleToasts={4}
      toastOptions={{
        classNames: {
          toast: "font-sans rounded-xl shadow-lg",
          title: "font-semibold",
          description: "text-sm",
        },
      }}
    />
  );
}