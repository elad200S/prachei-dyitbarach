import Image from "next/image";
import Link from "next/link";
import { categoryIcons } from "@/lib/data";

export default function CategoryCircles() {
  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-10">
        <div className="flex gap-5 md:gap-3 overflow-x-auto no-scrollbar md:justify-between">
          {categoryIcons.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="group shrink-0 flex flex-col items-center gap-3 w-28 md:w-32"
            >
              <div className="relative w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden ring-0 group-hover:ring-2 group-hover:ring-accent transition-all">
                <Image
                  src={category.image}
                  alt={category.title}
                  fill
                  sizes="128px"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <span className="text-sm text-ink/70 group-hover:text-ink transition-colors">
                {category.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
