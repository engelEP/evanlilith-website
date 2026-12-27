import { ContainedImage } from "@/components/common/contained-image";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ImageAsset } from "@/types";

/** Width of the photo column from `md`, in CSS pixels. */
const PHOTO_WIDTH = 360;

interface ProductDetailProps {
  name: string;
  description: string;
  image: ImageAsset;
  collectionLabel: string;
  collectionName?: string;
  price?: string;
  inquireText: string;
  inquiryLink: React.ComponentProps<"a">;
}

/** Body of the product dialog. */
export function ProductDetail({
  name,
  description,
  image,
  collectionLabel,
  collectionName,
  price,
  inquireText,
  inquiryLink,
}: ProductDetailProps) {
  return (
    <div className="grid min-h-0 gap-4 overflow-y-auto p-1 md:grid-cols-2 md:gap-6">
      <div className="relative flex h-[min(45dvh,24rem)] min-w-0 items-center justify-center overflow-hidden rounded-2xl bg-muted md:aspect-4/5 md:h-auto md:max-h-[70dvh] md:self-center">
        <ContainedImage image={image} displayWidth={PHOTO_WIDTH} />
      </div>
      <div className="flex flex-col items-start justify-center gap-3">
        <DialogTitle className="font-heading text-3xl leading-tight font-medium">
          {name}
        </DialogTitle>
        {collectionName ? (
          <p className="rounded-full bg-muted px-3 py-1 text-sm">
            {collectionLabel}: {collectionName}
          </p>
        ) : null}
        <DialogDescription className="text-base">
          {description}
        </DialogDescription>
        {price ? <p className="text-lg font-semibold">{price}</p> : null}
        <Button asChild className="mt-2 w-full sm:w-auto">
          <a {...inquiryLink}>{inquireText}</a>
        </Button>
      </div>
    </div>
  );
}
