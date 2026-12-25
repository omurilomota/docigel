import Image from "next/image";

const files = {
  embalagens: { widths: [720, 960, 1300], ratio: 896 / 1777 },
  gondola: { widths: [560, 800, 1080], ratio: 1448 / 1086 },
  fachada: { widths: [640, 1280], ratio: 1024 / 1536 },
};

interface PhotoProps {
  name: keyof typeof files;
  alt: string;
  /** Largura exibida, no formato do atributo `sizes`. */
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** Fotos institucionais, já prontas em /public/fotos: AVIF, com WebP para aparelhos antigos. */
export function Photo({ name, alt, sizes, priority = false, className }: PhotoProps) {
  const { widths, ratio } = files[name];
  const largest = widths[widths.length - 1];
  const srcSet = (format: "avif" | "webp") =>
    widths.map((width) => `/fotos/${name}-${width}.${format} ${width}w`).join(", ");
  return (
    // `contents` deixa a própria imagem ocupar o lugar na grade; `hidden` evita uma célula vazia.
    <picture className="contents">
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} className="hidden" />
      <img
        src={`/fotos/${name}-${largest}.webp`}
        srcSet={srcSet("webp")}
        sizes={sizes}
        width={largest}
        height={Math.round(largest * ratio)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

interface ProductImageProps {
  src: string | null;
  alt: string;
  eager?: boolean;
}

/**
 * Foto recortada do produto. Preenche o quadro pai (que precisa ser `relative`)
 * respeitando a margem interna dele, sem cortar nem esticar a embalagem.
 */
export function ProductImage({ src, alt, eager = false }: ProductImageProps) {
  if (!src) {
    return (
      <span className="absolute inset-0 grid place-items-center text-sm text-muted">Sem foto</span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={400}
      height={300}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      className="absolute inset-0 size-full p-[inherit] object-contain"
    />
  );
}
