"use client";

import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react";
import * as React from "react";

import { ArrowButton } from "@/components/ui/arrow-button";
import { arrowDirection, hasModifierKey } from "@/lib/keyboard";
import { cn } from "@/lib/utils";

type CarouselApi = UseEmblaCarouselType[1];
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];

interface CarouselContextValue {
  carouselRef: UseEmblaCarouselType[0];
  slideRoleDescription: string;
  scrollPrev: () => void;
  scrollNext: () => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }

  return context;
}

function Carousel({
  opts,
  roleDescription,
  slideRoleDescription,
  setApi,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  opts?: CarouselOptions;
  /** Localized replacement for "carousel". */
  roleDescription: string;
  /** Localized replacement for "slide". */
  slideRoleDescription: string;
  /** Receives the Embla instance once it exists. */
  setApi?: (api: CarouselApi) => void;
}) {
  const [carouselRef, api] = useEmblaCarousel(opts);

  React.useEffect(() => {
    if (api) {
      setApi?.(api);
    }
  }, [api, setApi]);

  const subscribe = React.useCallback(
    (onChange: () => void) => {
      api?.on("reInit", onChange).on("select", onChange);

      return () => {
        api?.off("reInit", onChange).off("select", onChange);
      };
    },
    [api],
  );
  const canScrollPrev = React.useSyncExternalStore(
    subscribe,
    () => api?.canScrollPrev() ?? false,
    () => false,
  );
  const canScrollNext = React.useSyncExternalStore(
    subscribe,
    () => api?.canScrollNext() ?? false,
    () => false,
  );

  const scrollPrev = React.useCallback(() => api?.scrollPrev(), [api]);
  const scrollNext = React.useCallback(() => api?.scrollNext(), [api]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // React bubbles events out of portals, such as a dialog opened by a slide.
    if (
      !(event.target instanceof Node) ||
      !event.currentTarget.contains(event.target)
    ) {
      return;
    }

    const direction = arrowDirection(event.key);

    if (!direction || hasModifierKey(event)) {
      return;
    }

    event.preventDefault();

    if (direction === -1) {
      scrollPrev();
    } else {
      scrollNext();
    }
  };

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        slideRoleDescription,
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="group"
        aria-roledescription={roleDescription}
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

function CarouselContent({
  className,
  viewportClassName,
  ...props
}: React.ComponentProps<"div"> & { viewportClassName?: string }) {
  const { carouselRef } = useCarousel();

  return (
    <div
      ref={carouselRef}
      className={cn("overflow-hidden", viewportClassName)}
      data-slot="carousel-content"
    >
      <div className={cn("-ml-4 flex", className)} {...props} />
    </div>
  );
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { slideRoleDescription } = useCarousel();

  return (
    <div
      role="group"
      aria-roledescription={slideRoleDescription}
      data-slot="carousel-item"
      className={cn("min-w-0 shrink-0 grow-0 basis-full pl-4", className)}
      {...props}
    />
  );
}

type CarouselControlProps = Omit<
  React.ComponentProps<typeof ArrowButton>,
  "direction"
>;

function CarouselPrevious(props: CarouselControlProps) {
  const { scrollPrev, canScrollPrev } = useCarousel();

  return (
    <ArrowButton
      data-slot="carousel-previous"
      direction={-1}
      aria-disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    />
  );
}

function CarouselNext(props: CarouselControlProps) {
  const { scrollNext, canScrollNext } = useCarousel();

  return (
    <ArrowButton
      data-slot="carousel-next"
      direction={1}
      aria-disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    />
  );
}

export {
  type CarouselApi,
  type CarouselOptions,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
};
