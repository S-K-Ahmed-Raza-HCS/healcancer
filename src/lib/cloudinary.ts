import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
  url: string;
  public_id: string;
}

export async function uploadToCloudinary(
  fileBuffer: Buffer,
  folder: string,
  filename: string,
  resourceType: "auto" | "image" | "video" | "raw" = "auto"
): Promise<UploadResult> {
  const extMatch = filename.match(/\.([A-Za-z0-9]+)$/);
  const format = extMatch?.[1]?.toLowerCase();
  const publicId = filename.replace(/\.[^/.]+$/, "");

  const doUpload = () =>
    new Promise<UploadResult>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id: publicId,
          resource_type: resourceType,
          // Cloudinary SDK can time out on slow networks / bigger PDFs; raise it.
          timeout: 300_000,
          // Keep correct file extension for raw assets (e.g. PDF) so the returned URL ends with `.pdf`
          ...(resourceType === "raw" && format ? { format } : {}),
          // Make sure raw assets are publicly fetchable unless Cloudinary account overrides it.
          ...(resourceType === "raw" ? { type: "upload", access_mode: "public" as const } : {}),
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error("Upload failed"));
          resolve({
            url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );

      uploadStream.end(fileBuffer);
    });

  // Retry once on Cloudinary timeout errors.
  try {
    return await doUpload();
  } catch (err: any) {
    const isTimeout =
      err?.name === "TimeoutError" ||
      err?.http_code === 499 ||
      (typeof err?.message === "string" && err.message.toLowerCase().includes("timeout"));
    if (!isTimeout) throw err;
    return await doUpload();
  }
}

export default cloudinary;
