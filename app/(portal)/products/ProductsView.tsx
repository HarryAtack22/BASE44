"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatGBP } from "@/lib/money";

type Product = {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  colour: string;
  texture: string;
  packSize: number;
  basePrice: number;
  netPrice: number;
  stockQty: number;
  leadTimeDays: number;
};

export default function ProductsView({
  products,
  discountPercent,
}: {
  products: Product[];
  discountPercent: number;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [adding, setAdding] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.colour.toLowerCase().includes(q) ||
        p.texture.toLowerCase().includes(q)
      );
    });
  }, [products, query, category]);

  async function addToCart(productId: string) {
    setAdding(productId);
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      setJustAdded(productId);
      setTimeout(() => setJustAdded(null), 1500);
      router.refresh();
    } finally {
      setAdding(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-ink-900">Brick catalogue</h1>
        <p className="text-sm text-ink-500">
          Prices shown with your{" "}
          <span className="font-medium text-wb-600">
            {discountPercent}% contract discount
          </span>{" "}
          applied. All prices exclude VAT.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          className="input sm:max-w-xs"
          placeholder="Search by name, SKU, colour or texture..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                category === c
                  ? "border-wb-500 bg-wb-50 text-wb-700"
                  : "border-ink-200 bg-white text-ink-600 hover:bg-ink-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink-500">
          No products match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="card flex h-full flex-col overflow-hidden"
            >
              <BrickTile colour={p.colour} />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-wb-600">
                    {p.category}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-ink-900">
                    {p.name}
                  </h3>
                  <div className="text-xs text-ink-500">
                    SKU {p.sku} · {p.colour} · {p.texture} · Pack of {p.packSize}
                  </div>
                </div>
                <p className="line-clamp-3 text-xs text-ink-500">
                  {p.description}
                </p>
                <div className="mt-auto flex items-end justify-between pt-2">
                  <div>
                    <div className="text-xs text-ink-400 line-through">
                      {formatGBP(p.basePrice)}
                    </div>
                    <div className="text-lg font-semibold text-wb-600">
                      {formatGBP(p.netPrice)}
                    </div>
                    <div className="text-[10px] text-ink-500">
                      per pack · lead {p.leadTimeDays}d
                    </div>
                  </div>
                  <button
                    onClick={() => addToCart(p.id)}
                    disabled={adding === p.id}
                    className="btn-primary text-xs"
                  >
                    {justAdded === p.id
                      ? "Added ✓"
                      : adding === p.id
                        ? "Adding..."
                        : "Add to order"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Purely decorative CSS brick mosaic — no external images required.
 * Colour is derived from the product's colour attribute.
 */
function BrickTile({ colour }: { colour: string }) {
  const bg = colourToHex(colour);
  return (
    <div
      className="relative h-32 w-full overflow-hidden"
      style={{ background: bg }}
      aria-hidden
    >
      <svg className="absolute inset-0 h-full w-full opacity-25" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={`brick-${bg.replace("#", "")}`}
            x="0"
            y="0"
            width="60"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <rect width="28" height="12" x="0" y="0" fill="white" />
            <rect width="28" height="12" x="32" y="0" fill="white" />
            <rect width="28" height="12" x="-14" y="16" fill="white" />
            <rect width="28" height="12" x="18" y="16" fill="white" />
            <rect width="28" height="12" x="50" y="16" fill="white" />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#brick-${bg.replace("#", "")})`}
        />
      </svg>
    </div>
  );
}

function colourToHex(colour: string): string {
  const c = colour.toLowerCase();
  if (c.includes("black")) return "#1c1b1a";
  if (c.includes("blue")) return "#2f3a54";
  if (c.includes("grey")) return "#6a6c70";
  if (c.includes("yellow")) return "#c9a35b";
  if (c.includes("buff")) return "#c9a97b";
  if (c.includes("cream")) return "#d6bf98";
  if (c.includes("brown")) return "#8a5a38";
  if (c.includes("russet")) return "#8c3a22";
  if (c.includes("purple")) return "#4e2f3a";
  if (c.includes("dark red")) return "#6a1e1e";
  if (c.includes("red")) return "#8a2a2a";
  return "#8a2a2a";
}
