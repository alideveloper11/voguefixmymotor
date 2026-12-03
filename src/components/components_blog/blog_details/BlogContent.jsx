import Image from "next/image";
import parse, { attributesToProps } from "html-react-parser";

function imageDimension(value) {
  const dimension = Number(value);
  return Number.isInteger(dimension) && dimension > 0 ? dimension : undefined;
}

export default function BlogContent({ html }) {
  return parse(html || "", {
    replace(node) {
      if (node.name !== "img") return;

      const {
        src,
        alt,
        width,
        height,
        style,
        ...props
      } = attributesToProps(node.attribs);

      if (!src) return <></>;

      // Let Next.js generate responsive sources instead of reusing CMS variants.
      delete props.srcSet;
      delete props.sizes;
      delete props.loading;

      // Older CMS articles omit dimensions; use the site's default image ratio.
      const imageWidth = imageDimension(width);
      const imageHeight = imageDimension(height);

      return (
        <Image
          {...props}
          src={src}
          alt={alt || ""}
          width={imageWidth || (imageHeight ? Math.round(imageHeight * 16 / 9) : 1200)}
          height={imageHeight || (imageWidth ? Math.round(imageWidth * 9 / 16) : 675)}
          sizes="(max-width: 1023px) 100vw, 67vw"
          loading="lazy"
          style={{ ...style, maxWidth: "100%", height: "auto" }}
        />
      );
    },
  });
}
