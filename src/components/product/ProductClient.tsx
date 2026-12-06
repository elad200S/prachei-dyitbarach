"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import type { Product, Size } from "@/lib/types";
import { addOns as allAddOns } from "@/lib/data";
import { useCart } from "@/context/CartContext";
import { productQuestionUrl } from "@/lib/contact";
import DeliveryStrip from "./DeliveryStrip";

export default function ProductClient({ product }: { product: Product }) {
  const { addItem } = useCart();
  const defaultSize = product.sizes.find((s) => s.isDefault) ?? product.sizes[0];
  const [selectedSize, setSelectedSize] = useState<Size>(defaultSize.size);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [cardText, setCardText] = useState("");
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const sizeOption = product.sizes.find((s) => s.size === selectedSize) ?? defaultSize;

  const addOnsTotal = useMemo(
    () =>
      allAddOns
        .filter((a) => selectedAddOns.includes(a.id))
        .reduce((sum, a) => sum + a.price, 0),
    [selectedAddOns],
  );

  const total = sizeOption.price + addOnsTotal;

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  };

  const handleAddToCart = () => {
    addItem({
      slug: product.slug,
      title: product.title,
      image: product.images[0],
      size: sizeOption.size,
      sizeLabel: sizeOption.label,
      basePrice: sizeOption.price,
      addOns: allAddOns.filter((a) => selectedAddOns.includes(a.id)),
      cardMessage: selectedAddOns.includes("card") ? cardText.trim() : undefined,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="pb-28 md:pb-0">
      <div className="flex flex-col md:grid md:grid-cols-2">
        {/* Sticky details */}
        <div className="md:sticky md:top-20 md:self-start">
          <div className="px-6 py-10 md:px-14 md:py-16 max-w-md md:ml-auto">
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-ink">{product.title}</h1>
            <div className="flex items-baseline gap-3 mt-3">
              <p className="text-xl font-semibold text-ink">{sizeOption.price} ₪</p>
              {sizeOption.originalPrice && (
                <p className="text-sm text-ink/40 line-through">{sizeOption.originalPrice} ₪</p>
              )}
            </div>
            <p className="text-ink/60 mt-3 leading-7 text-sm font-light">{product.longDescription}</p>

            <DeliveryStrip />

            {/* Size selector */}
            <div className="mt-8">
              <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-3">בחרו גודל</p>
              <div className="grid grid-cols-3 gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    onClick={() => setSelectedSize(s.size)}
                    className={`relative rounded-lg border px-3 py-3 text-center transition-colors ${
                      selectedSize === s.size
                        ? "border-accent bg-accent text-white"
                        : "border-black/15 text-ink hover:border-accent"
                    }`}
                  >
                    {s.isDefault && (
                      <span className="absolute -top-2 right-1/2 translate-x-1/2 bg-paper border border-black/15 text-ink text-[9px] tracked-xs uppercase px-2 py-0.5 rounded-full whitespace-nowrap">
                        פופולרי
                      </span>
                    )}
                    <p className="text-sm">{s.label}</p>
                    <p className="text-xs opacity-60 mt-1">{s.price} ₪</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Add-ons */}
            <div className="mt-8">
              <p className="text-[11px] tracked-xs uppercase text-ink/50 mb-3">תוספות</p>
              <div className="space-y-2">
                {allAddOns.map((addOn) => {
                  const isChecked = selectedAddOns.includes(addOn.id);
                  return (
                    <div key={addOn.id}>
                      <button
                        onClick={() => toggleAddOn(addOn.id)}
                        className={`w-full flex items-center justify-between rounded-lg border px-4 py-3 transition-colors ${
                          isChecked ? "border-accent" : "border-black/15"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              isChecked ? "bg-accent border-accent" : "border-ink/30"
                            }`}
                          >
                            {isChecked && <Check size={10} className="text-white" />}
                          </span>
                          <span className="text-sm text-ink">{addOn.label}</span>
                        </span>
                        <span className="text-sm text-ink/50">+{addOn.price} ₪</span>
                      </button>
                      {addOn.hasTextArea && isChecked && (
                        <textarea
                          value={cardText}
                          onChange={(e) => setCardText(e.target.value)}
                          placeholder="כתבו כאן את הברכה..."
                          rows={2}
                          className="input mt-2"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desktop CTAs */}
            <div className="hidden md:flex flex-col gap-2 mt-10">
              <button
                onClick={handleAddToCart}
                className="w-full rounded-lg bg-accent text-white py-4 text-sm font-medium hover:brightness-110 transition-all"
              >
                {added ? "נוסף לסל ✓" : `הוסיפו לסל · ${total} ₪`}
              </button>
              <a
                href={productQuestionUrl(product.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center rounded-lg border border-accent text-accent py-3.5 text-sm font-medium hover:bg-accent hover:text-white transition-colors"
              >
                שאלה על המוצר בוואטסאפ
              </a>
            </div>
          </div>
        </div>

        {/* Images: swipeable and first on mobile, stacked on desktop */}
        <div className="order-first md:order-none relative min-w-0">
          <div
            onScroll={(e) => {
              const el = e.currentTarget;
              // scrollLeft is negative in RTL
              if (el.clientWidth) setActiveImage(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
            }}
            className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-col md:overflow-visible"
          >
            {product.images.map((img, i) => (
              <div key={img} className="relative w-full shrink-0 snap-center snap-always aspect-[4/5]">
                <Image
                  src={img}
                  alt={product.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                  priority={i === 0}
                />
              </div>
            ))}
          </div>
          {product.images.length > 1 && (
            <div className="md:hidden pointer-events-none absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
              {product.images.map((img, i) => (
                <span
                  key={img}
                  className={`w-2 h-2 rounded-full shadow ${i === activeImage ? "bg-white" : "bg-white/50"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile sticky order bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-paper border-t border-black/10 p-3">
        <button
          onClick={handleAddToCart}
          className="w-full rounded-lg bg-accent text-white py-3.5 text-sm font-medium hover:brightness-110 transition-all"
        >
          {added ? "נוסף לסל ✓" : `הוסיפו לסל · ${total} ₪`}
        </button>
      </div>
    </div>
  );
}
