import { NailFrame } from "@/components/common/nail-frame";
import { Photo } from "@/components/common/photo";
import {
  ProductDialog,
  type ProductLabels,
} from "@/components/products/product-dialog";
import type { Locale } from "@/i18n/config";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { ProductListing } from "@/types";

/** Narrower photos would look blurred over a large tile. */
const LARGE_PHOTO_MIN_WIDTH = 600;

const SMALL_SIZES = "(min-width: 80rem) 270px, (min-width: 48rem) 23vw, 46vw";
const LARGE_SIZES = "(min-width: 80rem) 570px, (min-width: 48rem) 48vw, 92vw";

interface ProductTileProps {
  listing: ProductListing;
  isLarge: boolean;
  locale: Locale;
  labels: ProductLabels;
}

/** A product of the mosaic. The rest of its data is in the detail. */
export function ProductTile({
  listing,
  isLarge,
  locale,
  labels,
}: ProductTileProps) {
  const { image, price } = listing.product;
  const zoom =
    "object-cover transition-[scale] duration-250 motion-safe:group-hover:scale-103";
  const isFramed = isLarge && image.width < LARGE_PHOTO_MIN_WIDTH;

  return (
    <article className="group relative flex h-full pressable-card flex-col">
      <div
        className={cn(
          "relative aspect-4/5 overflow-hidden rounded-card bg-muted",
          // Beside two rows of small ones, it takes their height.
          isLarge && "md:aspect-auto md:min-h-0 md:flex-1",
          isFramed && "flex items-center justify-center bg-brand",
        )}
      >
        {isFramed ? (
          <NailFrame className="aspect-7/10 h-4/5 max-h-120 rotate-6 border-4 transition-[rotate] duration-250 motion-safe:group-hover:rotate-9">
            <Photo
              src={image.src}
              alt={image.alt}
              fill
              sizes="350px"
              className="scale-110 object-cover"
            />
          </NailFrame>
        ) : (
          <Photo
            src={image.src}
            alt={image.alt}
            fill
            sizes={isLarge ? LARGE_SIZES : SMALL_SIZES}
            className={zoom}
          />
        )}
      </div>
      <h2
        className={cn(
          "mt-3 text-lg leading-snug transition-colors group-hover:text-link",
          isLarge && "text-2xl",
        )}
      >
        <ProductDialog listing={listing} locale={locale} labels={labels} />
      </h2>
      {price ? (
        <p className="mt-1 font-semibold">{formatPrice(price, locale)}</p>
      ) : null}
    </article>
  );
}

/** The place of a tile that is on its way. */
export function TileSkeleton({ isLarge }: { isLarge: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "aspect-4/5 skeleton rounded-card",
          isLarge && "md:aspect-auto md:flex-1",
        )}
      />
      <div className="mt-3 h-6 w-3/4 skeleton rounded-full" />
      <div className="mt-2 h-5 w-1/3 skeleton rounded-full" />
    </div>
  );
}
