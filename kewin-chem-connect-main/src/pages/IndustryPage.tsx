import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs, CatalogStatus } from '@/components/catalog/CatalogStatus';
import { ProductTable } from '@/components/catalog/ProductTable';
import { findSubcategory, useCatalogOverview, type CategorySummary, type Product } from '@/lib/catalog';
import { findIndustry, INDUSTRIES, industryPath, useIndustryProducts, type Industry } from '@/lib/industries';
import { industrySeo, useSeo } from '@/lib/seo';
import NotFound from '@/pages/NotFound';
import { INDUSTRY_GUIDES, type GuideSection } from '@/content/industryGuides';

/** Count products per range, biggest first: "120 acid dyes, 30 direct dyes". */
export function rangeBreakdown(products: Product[], overview: CategorySummary[] | undefined) {
  const n = new Map<string, number>();
  products.forEach((p) => {
    const name = findSubcategory(overview, p.subcategory_id)?.subcategory.name;
    if (name) n.set(name, (n.get(name) ?? 0) + 1);
  });
  return [...n.entries()].sort((a, b) => b[1] - a[1]);
}

function byCategory(products: Product[], overview: CategorySummary[] | undefined) {
  const catOf = new Map((overview ?? []).flatMap((c) => c.subcategories.map((sc) => [sc.id, c] as const)));
  const bySlug = new Map((overview ?? []).map((c) => [c.slug, c] as const));
  const candidates = (p: Product) => {
    const own = (p.range_categories ?? []).map((s) => bySlug.get(s)).filter((c): c is CategorySummary => !!c);
    const primary = catOf.get(p.subcategory_id);
    return own.length ? own : primary ? [primary] : [];
  };
  const votes = new Map<CategorySummary, number>();
  products.forEach((p) => candidates(p).forEach((c) => votes.set(c, (votes.get(c) ?? 0) + 1)));
  const groups = new Map<CategorySummary | undefined, Product[]>();
  for (const p of products) {
    const c = candidates(p).sort((a, b) => (votes.get(b) ?? 0) - (votes.get(a) ?? 0))[0];
    groups.set(c, [...(groups.get(c) ?? []), p]);
  }
  const order = overview ?? [];
  return [...groups].map(([cat, items]) => ({ cat, products: items }))
    .sort((x, y) => (x.cat ? order.indexOf(x.cat) : 99) - (y.cat ? order.indexOf(y.cat) : 99));
}

export function industryIntro(ind: Industry, products: Product[], overview: CategorySummary[] | undefined) {
  const ranges = rangeBreakdown(products, overview).slice(0, 4).map(([r]) => r.toLowerCase());
  const joined = ranges.length > 1 ? `${ranges.slice(0, -1).join(', ')} and ${ranges[ranges.length - 1]}` : ranges[0];
  return [
    `Kewin Chemicals manufactures and exports ${ind.products ?? 'dyes'} for ${ind.uses}, from Ahmedabad, Gujarat, India.`,
    joined ? `The range includes ${joined}.` : '',
    'Products are listed with their CAS number where one applies. Select products to request samples or an export quote.',
  ].filter(Boolean).join(' ');
}

export function Guide({ sections }: { sections: GuideSection[] }) {
  return (
    <section className="mt-14 max-w-3xl space-y-10">
      {sections.map((sec) => (
        <div key={sec.heading}>
          <h2 className="text-xl font-semibold tracking-tight">{sec.heading}</h2>
          {sec.paragraphs?.map((t) => <p key={t.slice(0, 40)} className="mt-3 leading-relaxed text-muted-foreground">{t}</p>)}
          {sec.points && (
            <dl className="mt-4 divide-y rounded-md border bg-card">
              {sec.points.map((pt) => (
                <div key={pt.term} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem,1fr] sm:gap-6">
                  <dt className="font-medium">{pt.term}</dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{pt.text}</dd>
                </div>
              ))}
            </dl>
          )}
          {sec.links && (
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {sec.links.map((l) => (
                <Link key={l.to} to={l.to} className="text-sm font-medium text-primary hover:underline">{l.label} →</Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

function Body({ ind }: { ind: Industry }) {
  const { data: overview } = useCatalogOverview();
  const q = useIndustryProducts(ind);
  useSeo(q.data ? industrySeo(ind) : null);

  return (
    <div className="container py-10 md:py-14">
      <Breadcrumbs items={[{ label: 'Industries' }, { label: ind.name }]} />
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{ind.name}</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">Manufacturer, exporter and supplier in Ahmedabad, Gujarat, India</p>
        {q.data && <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">{industryIntro(ind, q.data, overview)}</p>}
      </header>
      <CatalogStatus loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} />
      {q.data && byCategory(q.data, overview).map(({ cat, products }) => (
        <section key={cat?.slug ?? 'other'} className="mt-10 first:mt-0">
          {cat && (
            <h2 className="mb-3 text-xl font-semibold tracking-tight">
              <Link to={`/category/${cat.slug}`} className="hover:text-primary">{cat.name}</Link>
              <span className="ml-2 text-sm font-normal text-muted-foreground">{products.length}</span>
            </h2>
          )}
          <ProductTable products={products} categorySlug="industry" subcategorySlug={ind.slug} />
        </section>
      ))}
      {INDUSTRY_GUIDES[ind.slug] && <Guide sections={INDUSTRY_GUIDES[ind.slug]} />}
      <nav aria-label="Other industries" className="mt-12 border-t pt-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Other industries</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {INDUSTRIES.filter((i) => i.slug !== ind.slug).map((i) => (
            <li key={i.slug}><Link to={industryPath(i)} className="inline-block rounded-sm border bg-card px-3 py-1.5 text-sm hover:border-primary hover:text-primary">{i.name}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

const IndustryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const ind = findIndustry(slug);
  return ind ? <Body ind={ind} /> : <NotFound />;
};

export default IndustryPage;
