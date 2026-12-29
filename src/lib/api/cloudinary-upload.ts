
import { apiFetch } from "@/lib/api/api-fetch";

interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    secureUrl: string;
    publicId: string;
  };
}

export async function uploadCloudinaryImage(
  file: File,
  purpose: "profile" | "product",
): Promise<string> {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only JPG, PNG and WebP images are allowed.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must not exceed 5 MB.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("purpose", purpose);

  const response = await apiFetch<UploadResponse>(
    "/api/uploads",
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.success || !response.data?.secureUrl) {
    throw new Error("Image upload failed. Please try again.");
  }

  return response.data.secureUrl;
}
