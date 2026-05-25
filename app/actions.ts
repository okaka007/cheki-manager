"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag, index, arr) => arr.indexOf(tag) === index);
}

function safeError(message: string): never {
  redirect(`/?error=${encodeURIComponent(message)}`);
}

export async function createCheki(formData: FormData) {
  const image = formData.get("image");
  const memberName = String(formData.get("memberName") ?? "").trim();
  const shotAt = String(formData.get("shotAt") ?? "").trim();
  const tagsInput = String(formData.get("tags") ?? "").trim();

  if (!(image instanceof File) || image.size === 0) safeError("画像を選択してください。");
  if (!memberName || !shotAt) safeError("メンバー名と撮影日は必須です。");
  if (!ALLOWED_MIME_TYPES.includes(image.type)) safeError("画像は JPG / PNG / WEBP のみ対応です。");
  if (image.size > MAX_IMAGE_SIZE) safeError("画像サイズは 5MB 以下にしてください。");

  const shotAtDate = new Date(shotAt);
  if (Number.isNaN(shotAtDate.getTime())) safeError("撮影日の形式が不正です。");

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const ext = image.type === "image/png" ? ".png" : image.type === "image/webp" ? ".webp" : ".jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
  const fullPath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await image.arrayBuffer());
  await writeFile(fullPath, buffer);

  const tagNames = parseTags(tagsInput);

  await prisma.$transaction(async (tx) => {
    const tagIds = await Promise.all(
      tagNames.map(async (name) => {
        const tag = await tx.tag.upsert({
          where: { name },
          update: {},
          create: { name }
        });

        return tag.id;
      })
    );

    await tx.cheki.create({
      data: {
        imagePath: `/uploads/${filename}`,
        memberName,
        shotAt: shotAtDate,
        tags: {
          create: tagIds.map((tagId) => ({ tagId }))
        }
      }
    });
  });

  revalidatePath("/");
  redirect("/");
}
