import type { Screenshot } from "../content/types";

type Props = {
  image: Screenshot;
  label?: string;
  priority?: boolean;
  className?: string;
};

/** A quiet browser chrome around a real screenshot. Phones get the art-directed crop when there is one. */
export function BrowserFrame({ image, label, priority = false, className }: Props) {
  return (
    <div className={`frame ${className ?? ""}`}>
      <div className="frame__chrome" aria-hidden="true">
        <span className="frame__dots">
          <i />
          <i />
          <i />
        </span>
        {label && <span className="frame__url">{label}</span>}
      </div>
      <picture>
        {image.mobile && (
          <source
            media="(max-width: 640px)"
            srcSet={image.mobile.src}
            width={image.mobile.width}
            height={image.mobile.height}
          />
        )}
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          data-art={image.mobile ? "" : undefined}
        />
      </picture>
    </div>
  );
}
