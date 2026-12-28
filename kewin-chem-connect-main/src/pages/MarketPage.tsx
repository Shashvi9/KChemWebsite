import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/catalog/CatalogStatus';
import { Guide } from '@/pages/IndustryPage';
import { findMarket, MARKETS, marketPath, type Market } from '@/lib/markets';
import { MARKET_GUIDES } from '@/content/marketGuides';
import { marketSeo, useSeo } from '@/lib/seo';
import NotFound from '@/pages/NotFound';

function Body({ m }: { m: Market }) {
  useSeo(marketSeo(m));
  return (
    <div lang={m.lang} className="container py-10 md:py-14">
      <Breadcrumbs items={[{ label: m.crumb ?? 'Markets' }, { label: m.name }]} />
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{m.h1}</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">{m.subtitle ?? 'Manufacturer and exporter in Ahmedabad, Gujarat, India, since 1999'}</p>
        <Link to={`/contact?subject=${encodeURIComponent(`Quote request - ${m.name}`)}`}
              className="mt-5 inline-block rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          {m.cta ?? 'Request a quote'}
        </Link>
      </header>
      <Guide sections={MARKET_GUIDES[m.slug] ?? []} />
      <nav aria-label="Other markets" className="mt-12 border-t pt-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{m.others ?? 'Other markets'}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {MARKETS.filter((x) => x.slug !== m.slug).map((x) => (
            <li key={x.slug}><Link to={marketPath(x)} className="inline-block rounded-sm border bg-card px-3 py-1.5 text-sm hover:border-primary hover:text-primary">{x.name}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

const MarketPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const m = findMarket(slug);
  return m ? <Body m={m} /> : <NotFound />;
};

export default MarketPage;
