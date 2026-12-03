import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "c0tbmpml",
  api_key: process.env.CLOUDINARY_API_KEY || "847881296782246",
  api_secret: process.env.CLOUDINARY_API_SECRET || "7P0tj1mrmN4qWbD_Jkb9UhIpNj4",
  secure: true,
});

function getExtFromMime(mimeType: string, originalName?: string): string {
  if (mimeType === "image/png") return ".png";
  if (mimeType === "image/webp") return ".webp";
  if (mimeType === "image/gif") return ".gif";
  if (originalName && /\.(jpe?g|png|webp|gif|avif)$/i.test(originalName)) {
    return path.extname(originalName).toLowerCase();
  }
  return ".jpg";
}

async function uploadSingleFile(file: File): Promise<string> {
  const mimeType = file.type || "image/jpeg";
  if (!mimeType.startsWith("image/")) {
    throw new Error(`Le fichier "${file.name}" doit être une image (JPG, PNG, WEBP...).`);
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const base64Data = buffer.toString("base64");
  const fileUri = `data:${mimeType};base64,${base64Data}`;

  // 1. Primary: Upload to Cloudinary with automatic WebP compression & CDN distribution
  try {
    const uploadResult = await cloudinary.uploader.upload(fileUri, {
      folder: "molsac_products",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });

    if (uploadResult && uploadResult.secure_url) {
      return uploadResult.secure_url;
    }
  } catch (cloudErr) {
    console.warn("Cloudinary upload failed, trying local public/uploads fallback:", cloudErr);
  }

  // 2. Secondary Fallback: Save to local public/uploads/products directory (compact URL path)
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(uploadDir, { recursive: true });
    const ext = getExtFromMime(mimeType, file.name);
    const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    const fullPath = path.join(uploadDir, uniqueName);
    await writeFile(fullPath, buffer);
    return `/uploads/products/${uniqueName}`;
  } catch (fsErr) {
    console.warn("Local disk upload failed (serverless FS?), falling back to base64 data URI:", fsErr);
  }

  // 3. Last-resort Fallback: Base64 Data URI
  return fileUri;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    // Collect either `files` (multi-upload) or single `file`
    const multiFiles = formData.getAll("files").filter((f): f is File => f instanceof File);
    const singleFile = formData.get("file");
    const filesToProcess: File[] =
      multiFiles.length > 0
        ? multiFiles
        : singleFile instanceof File
        ? [singleFile]
        : [];

    if (filesToProcess.length === 0) {
      return NextResponse.json(
        { success: false, error: "Aucun fichier reçu." },
        { status: 400 }
      );
    }

    const uploadedUrls: string[] = [];
    for (const file of filesToProcess) {
      const url = await uploadSingleFile(file);
      uploadedUrls.push(url);
    }

    return NextResponse.json({
      success: true,
      url: uploadedUrls[0],
      urls: uploadedUrls,
      count: uploadedUrls.length,
      message:
        uploadedUrls.length > 1
          ? `${uploadedUrls.length} photos téléchargées avec succès !`
          : "Photo téléchargée avec succès !",
    });
  } catch (error: any) {
    console.error("Upload critical error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Erreur lors du téléchargement de l'image." },
      { status: 500 }
    );
  }
}
