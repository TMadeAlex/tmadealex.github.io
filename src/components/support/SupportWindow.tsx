import { ArrowUpRightIcon, CoinsIcon, MonitorPlayIcon, ShieldCheckIcon, TagIcon, UsersThreeIcon } from "@phosphor-icons/react/ssr";
import Cite, { Translation } from "@/components/Cite";
import SupportPanel from "@/components/SupportPanel";
import CopyCode from "@/components/support/CopyCode";
import { content } from "@/data";
import type { SupportWay } from "@/data/support";
import type { Locale } from "@/i18n/config";

/** The id the window's title carries, so the dialog is named by it. */
export const supportTitleId = "support-title";

const icons = { watch: MonitorPlayIcon, join: UsersThreeIcon, code: TagIcon };

/** The headings follow what is above them: the window's own title is an h2, the page's is the h1. */
type Level = "h2" | "h3";

function Way({ way, ui, heading: Heading }: { way: SupportWay; ui: { copyCode: string; codeCopied: string }; heading: Level }) {
  const Icon = icons[way.icon];
  const { action } = way;

  return (
    <li className="support-way">
      <span className="support-icon" aria-hidden="true">
        <Icon weight="duotone" />
      </span>
      <div>
        <p className="support-place">{way.place}</p>
        <Heading className="support-way-title">{way.title}</Heading>
        <p className="support-text">{way.text}</p>
        {way.quote ? (
          <figure className="support-quote">
            <blockquote lang="en">
              <p>“{way.quote.text}”</p>
            </blockquote>
            <Translation text={way.quote.translation} />
            <figcaption>
              <Cite source={way.quote.source} at={way.quote.at} />
            </figcaption>
          </figure>
        ) : null}
        {action.kind === "link" ? (
          <a href={action.href} rel="noopener noreferrer" className="button button-line support-action">
            {action.label}
            <ArrowUpRightIcon aria-hidden="true" className="button-icon" />
          </a>
        ) : (
          <CopyCode code={action.code} copyLabel={ui.copyCode} copiedLabel={ui.codeCopied} />
        )}
      </div>
    </li>
  );
}

/**
 * The list itself, the same in the window and on the page (/support/): the
 * ways he already offers, each linking to a page of his own, and the crypto
 * part, which shows an address only once Alex has given one in site.ts.
 * Nothing here takes a payment.
 */
export function SupportList({ locale, heading: Heading }: { locale: Locale; heading: Level }) {
  const { site, support } = content(locale);
  const address = site.supportAddress.trim();
  const network = site.supportNetwork.trim();
  const { ownAddress, network: networkWord, copyAddress, addressCopied, supportHow } = site.ui;

  return (
    <>
      <ul className="support-ways">
        {support.ways.map((way) => (
          <Way key={way.id} way={way} ui={support.ui} heading={Heading} />
        ))}
        <li className="support-way support-way-crypto">
          <span className="support-icon" aria-hidden="true">
            <CoinsIcon weight="duotone" />
          </span>
          <div>
            <p className="support-place">{support.crypto.place}</p>
            <Heading className="support-way-title">{support.crypto.title}</Heading>
            {address !== "" && network !== "" ? (
              <div className="mt-3">
                <SupportPanel
                  address={address}
                  network={network}
                  note={site.supportNote.trim()}
                  words={{ ownAddress, network: networkWord, copyAddress, addressCopied, supportHow }}
                />
              </div>
            ) : (
              <p className="support-text">{support.crypto.waiting}</p>
            )}
          </div>
        </li>
      </ul>

      <p className="support-foot">
        <ShieldCheckIcon weight="duotone" aria-hidden="true" />
        <span>{support.foot}</span>
      </p>
    </>
  );
}

/** What the Support window holds: its title, one line, and the list. */
export default function SupportWindow({ locale = "en" }: { locale?: Locale }) {
  const { support } = content(locale);

  return (
    <>
      <p className="kicker">{support.kicker}</p>
      <h2 id={supportTitleId} className="support-title">
        {support.title}
        <span className="dot" aria-hidden="true" />
      </h2>
      <p className="support-lead">{support.lead}</p>
      <SupportList locale={locale} heading="h3" />
    </>
  );
}
