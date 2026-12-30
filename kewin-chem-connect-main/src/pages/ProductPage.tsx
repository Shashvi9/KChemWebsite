import { Link, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RequestSampleDialog from '@/components/RequestSampleDialog';
import { Breadcrumbs, CatalogStatus } from '@/components/catalog/CatalogStatus';
import { Swatch } from '@/components/catalog/Swatch';
import { ChemicalProperties } from '@/components/catalog/ChemicalProperties';
import { SupplyCard } from '@/components/catalog/SupplyDetails';
import { supplyFor } from '@/content/rangeSupply';
import { columnLabel, displayName, isCodeColumn, titleName, NOT_A_SPEC, orderColumns, useProductDetail, type ProductDetail } from '@/lib/catalog';
import { WHATSAPP_URL } from '@/lib/contact';
import { LOCATION, productSeo, useSeo } from '@/lib/seo';
import { industryForApplication, industryPath } from '@/lib/industries';

const KIND: Record<string, string> = {
  dye: 'dye', intermediate: 'dye intermediate', food_color: 'food colour', pigment: 'pigment', pharma: 'pharmaceutical product',
  vitamin: 'vitamin', essential_oil: 'essential oil', flavour: 'flavour',
};
const DOC_LABEL: Record<string, string> = { msds: 'Safety data sheet (MSDS)', tds: 'Technical data sheet (TDS)', coa: 'Certificate of analysis (COA)' };

const EXPORT_MARKETS = 'Europe, the Far East, China, South Korea, Taiwan, Thailand, Indonesia, Malaysia, Singapore, Vietnam, Russia, Spain, '
  + 'Italy, Bangladesh, Turkey, Japan, Afghanistan, the United States, Egypt, Sri Lanka, Argentina, Mexico and Peru';

/** Product paragraph from this product's data (sentences without data are left out), then the company paragraph. */
function aboutText(p: ProductDetail) {
  const name = displayName(p.name);
  const a = p.attributes ?? {};
  const range = p.ranges[0]?.name.toLowerCase() ?? `${KIND[p.product_type ?? ''] ?? 'product'}s`;
  const cas = a.cas ? ` (CAS ${String(a.cas).replace(/ \/ /g, ' or ')})` : '';
  const product = [`${name}${cas} is produced by Kewin Chemicals Pvt. Ltd., a manufacturer, supplier and exporter of ${range} based in ${LOCATION}.`];
  if (a.chemical_class) product.push(`Chemical class: ${String(a.chemical_class).toLowerCase()}.`);
  if (a.chemical_family) product.push(`Chemical family: ${String(a.chemical_family).toLowerCase()}.`);
  if (a.applications) product.push(`Industrial applications: ${String(a.applications).toLowerCase()}.`);
  return [
    product.join(' '),
    `Kewin Chemicals has three factories for dyestuffs and dye intermediates and is known for consistent, stable product quality. It exports to ${EXPORT_MARKETS}.`,
  ];
}

/** Synonyms: the first few inline, the rest behind "Show more". */
function Synonyms({ value }: { value: string }) {
  const names = value.split(', ');
  if (names.length <= 10) return <>{value}</>;
  return (
    <>
      {names.slice(0, 10).join(', ')}
      <details className="mt-1">
        <summary className="cursor-pointer text-sm text-primary hover:underline">Show {names.length - 10} more</summary>
        <p className="mt-1">{names.slice(10).join(', ')}</p>
      </details>
    </>
  );
}

/** Applications, each linked to its industry page when there is one. */
function Applications({ value }: { value: string }) {
  const items = value.split(',').map((x) => x.trim()).filter(Boolean);
  return (
    <>
      {items.map((app, i) => {
        const ind = industryForApplication(app);
        return (
          <span key={app}>
            {i > 0 && ', '}
            {ind ? <Link to={industryPath(ind)} className="text-primary hover:underline">{app}</Link> : app}
          </span>
        );
      })}
    </>
  );
}

function Body({ p }: { p: ProductDetail }) {
  const name = displayName(p.name);
  const a = p.attributes ?? {};
  const rows = orderColumns(Object.keys(a)).filter((k) => !NOT_A_SPEC.has(k) && a[k] !== '' && a[k] !== '-');
  const range = p.ranges[0];
  const supply = range && supplyFor(range.category_slug, range.slug);
  const sample = (label: string, variant?: 'outline') => (
    <RequestSampleDialog
      trigger={<Button size="lg" variant={variant}>{label}</Button>}
      context={{ categorySlug: range?.category_slug ?? 'search', subcategorySlug: range?.slug ?? 'search', product: { id: p.id, name, attributes: a } }}
    />
  );

  return (
    <article className="container py-10 md:py-14">
      <Breadcrumbs items={[
        ...(range ? [{ label: range.category_name, to: `/category/${range.category_slug}` }, { label: range.name, to: `/category/${range.category_slug}/${range.slug}` }] : []),
        { label: name },
      ]} />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{range?.name ?? KIND[p.product_type ?? '']}</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{titleName(p)}</h1>
              {a.cas && <p className="mt-2 font-mono text-muted-foreground">CAS {a.cas}</p>}
              <p className="mt-2 text-sm text-muted-foreground">{name} manufacturer, supplier and exporter in {LOCATION}</p>
            </div>
            {['dye', 'food_color', 'pigment'].includes(p.product_type ?? '') && (
              <div className="hidden w-28 shrink-0 sm:block"><Swatch hex={a.shade_hex as string | undefined} hue={a.hue as string | undefined} name={name} /></div>
            )}
          </div>

          <section aria-labelledby="specs" className="mt-8">
            <h2 id="specs" className="text-lg font-semibold">Technical data</h2>
            <table className="mt-3 w-full overflow-hidden rounded-md border bg-card text-sm">
              <tbody>
                <tr className="border-b"><th scope="row" className="w-1/3 bg-secondary/50 px-4 py-2.5 text-left font-medium">Product</th><td className="px-4 py-2.5">{name}</td></tr>
                {rows.map((k) => (
                  <tr key={k} className="border-b last:border-0">
                    <th scope="row" className="w-1/3 bg-secondary/50 px-4 py-2.5 text-left font-medium">{columnLabel(k)}</th>
                    <td className={isCodeColumn(k) ? 'px-4 py-2.5 font-mono' : 'px-4 py-2.5'}>
                      {k === 'applications' ? <Applications value={String(a[k])} /> : k === 'also_known_as' ? <Synonyms value={String(a[k])} /> : String(a[k])}
                    </td>
                  </tr>
                ))}
                {p.ranges.length > 0 && (
                  <tr><th scope="row" className="w-1/3 bg-secondary/50 px-4 py-2.5 text-left font-medium">Range</th>
                    <td className="px-4 py-2.5">{p.ranges.map((r, i) => (
                      <span key={r.slug}>{i > 0 && ', '}<Link to={`/category/${r.category_slug}/${r.slug}`} className="text-primary hover:underline">{r.name}</Link></span>
                    ))}</td></tr>
                )}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted-foreground">
              {rows.some((k) => k.endsWith('_fastness') || k === 'dye_content')
                ? 'Typical values for the standard grade. Every batch ships with its own certificate of analysis (COA).'
                : 'Specifications vary by grade. Ask for the TDS of the grade you need.'}
            </p>
          </section>

          {p.chemistry && <ChemicalProperties c={p.chemistry} />}

          <section aria-labelledby="about" className="mt-10">
            <h2 id="about" className="text-lg font-semibold">About {name}</h2>
            {aboutText(p).map((t) => <p key={t} className="mt-3 max-w-prose leading-relaxed text-muted-foreground">{t}</p>)}
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-md border bg-card p-5">
            <p className="font-semibold">Buy {name}</p>
            <p className="mt-1 text-sm text-muted-foreground">Samples, prices and export quotes from our team.</p>
            <div className="mt-4 grid gap-2">
              {sample('Request a sample or quote')}
              <Button asChild size="lg" variant="outline">
                <a href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hello, please share the price for ${name}${a.cas ? ` (CAS ${String(a.cas).split(' / ')[0]})` : ''}.`)}`} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
              </Button>
            </div>
          </div>

          <div className="rounded-md border bg-card p-5">
            <p className="font-semibold">Documents</p>
            {p.documents.length ? (
              <ul className="mt-3 space-y-2 text-sm">
                {p.documents.map((d) => (
                  <li key={d.url}><a href={d.url} className="inline-flex items-center gap-2 text-primary hover:underline" target="_blank" rel="noopener noreferrer"><FileText className="h-4 w-4" aria-hidden />{DOC_LABEL[d.type] ?? d.type}</a></li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">TDS, MSDS and COA are available on request.</p>
            )}
          </div>
          {supply && <SupplyCard supply={supply} />}
        </aside>
      </div>
    </article>
  );
}

const ProductPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const q = useProductDetail(slug);
  useSeo(q.data ? productSeo(q.data) : null);
  const notFound = (q.error as Error | null)?.message === 'HTTP 404';

  if (q.data) return <Body p={q.data} />;
  return (
    <div className="container py-14">
      {notFound ? (
        <div className="rounded-md border bg-card p-8 text-center">
          <h1 className="text-2xl font-semibold">Product not found</h1>
          <p className="mt-2 text-muted-foreground"><Link to="/" className="font-medium text-primary hover:underline">Browse all products</Link> or use the search.</p>
        </div>
      ) : (
        <CatalogStatus loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} />
      )}
    </div>
  );
};

export default ProductPage;
