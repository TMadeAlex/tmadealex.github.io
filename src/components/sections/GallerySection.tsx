import Section from "@/components/Section";
import Cite from "@/components/Cite";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import Studio from "@/components/gallery/Studio";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";

/**
 * His personal work. With pictures in gallery.ts, the picture grid and its
 * credit, and above the grid the switch into the studio (Studio.tsx), the same
 * pictures round a curved wall. Without them, the titles as his site captions
 * them, each pointing to the page of his site where the photographs are.
 */
export default function GallerySection({ locale = "en" }: { locale?: Locale }) {
  const { site, gallery, photography } = content(locale);
  const { personal, studio } = photography;
  const lightbox = {
    pictureCount: site.ui.pictureCount,
    closePicture: site.ui.closePicture,
    previousPicture: site.ui.previousPicture,
    nextPicture: site.ui.nextPicture,
  };

  return (
    <Section id="personal" title={personal.title} intro={<p>{gallery.length > 0 ? personal.galleryText : personal.text}</p>}>
      {gallery.length > 0 ? (
        <>
          <Studio items={gallery} words={{ ...studio, byline: photography.byline }} lightbox={lightbox} />
          <GalleryGrid items={gallery} words={{ openPicture: site.ui.openPicture, ...lightbox }} />
          <p className="gallery-credit">{personal.credit}</p>
        </>
      ) : (
        <>
          <ol className="works">
            {personal.works.map((work, i) => (
              <li key={`${work.title}-${work.place}`}>
                <a href={personal.action.href} rel="noopener noreferrer" className="work-row">
                  <span className="work-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="work-title">{work.title}</span>
                  <span className="work-place">{work.place}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            <a href={personal.action.href} rel="noopener noreferrer" className="button button-solid">
              {personal.action.label}
            </a>
          </p>
        </>
      )}
      <p className="cite-line">
        <Cite {...personal.cite} dated />
      </p>
    </Section>
  );
}
