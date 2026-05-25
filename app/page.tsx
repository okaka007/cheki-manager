import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { createCheki } from "./actions";

export default async function Home({ searchParams }: { searchParams: { q?: string; error?: string } }) {
  const q = searchParams?.q?.trim() ?? "";
  const error = searchParams?.error?.trim() ?? "";

  const chekis = await prisma.cheki.findMany({
    where: q
      ? {
          OR: [
            { memberName: { contains: q } },
            { tags: { some: { tag: { name: { contains: q } } } } }
          ]
        }
      : undefined,
    include: { tags: { include: { tag: true } } },
    orderBy: { shotAt: "desc" }
  });

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold">チェキ管理アプリ</h1>

      <section className="mb-6 rounded-lg border border-gray-200 p-4">
        <h2 className="mb-3 text-lg font-semibold">画像登録</h2>
        <form action={createCheki} className="space-y-3">
          <input type="file" name="image" accept="image/*" className="block w-full text-sm" required />
          <input
            type="text"
            name="memberName"
            placeholder="メンバー名"
            className="w-full rounded-md border border-gray-300 px-3 py-2"
            required
          />
          <input type="date" name="shotAt" className="w-full rounded-md border border-gray-300 px-3 py-2" required />
          <input
            type="text"
            name="tags"
            placeholder="タグ（カンマ区切り: サイン, 生誕）"
            className="w-full rounded-md border border-gray-300 px-3 py-2"
          />
          <button className="w-full rounded-md bg-black px-4 py-2 text-white">登録する</button>
        </form>
      </section>

      {error ? <p className="mb-3 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

      <form className="mb-4 flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="メンバー名・タグで検索"
          className="w-full rounded-md border border-gray-300 px-3 py-2"
        />
        <button className="rounded-md bg-black px-4 py-2 text-white">検索</button>
      </form>

      <p className="mb-3 text-sm text-gray-600">登録数: {chekis.length}</p>

      <ul className="space-y-3">
        {chekis.length === 0 ? (
          <li className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">まだ登録がありません。</li>
        ) : null}
        {chekis.map((cheki) => (
          <li key={cheki.id} className="rounded-lg border border-gray-200 p-3">
            <div className="relative mb-2 aspect-square w-full overflow-hidden rounded bg-gray-100">
              <Image src={cheki.imagePath} alt={cheki.memberName} fill className="object-cover" />
            </div>
            <p className="text-sm text-gray-500">{new Date(cheki.shotAt).toLocaleDateString("ja-JP")}</p>
            <p className="font-semibold">{cheki.memberName}</p>
            <p className="mt-1 text-xs text-gray-600">{cheki.tags.map((t) => `#${t.tag.name}`).join(" ")}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
