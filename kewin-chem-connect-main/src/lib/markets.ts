export type Market = {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  lang?: string;
  subtitle?: string;
  cta?: string;
};

export const MARKETS: Market[] = [
  { slug: 'usa', name: 'USA',
    title: 'Dye & Food Color Manufacturer for USA Buyers | Kewin Chemicals',
    description: 'Acid, solvent, basic and leather dyes, FD&C colors and dye intermediates from an Indian manufacturer since 1999. CIF US ports, COA with every batch.',
    h1: 'Dyes, FD&C colors and dye intermediates for buyers in the USA' },
  { slug: 'europe', name: 'Europe',
    title: 'Dyes & Dye Intermediates Supplier to Europe | Kewin Chemicals India',
    description: 'Acid, reactive and direct dyes, dye intermediates and E-number food colours from India. CIF Hamburg, Rotterdam, Antwerp, Genoa. COA with every batch.',
    h1: 'Dyes, dye intermediates and food colours for European buyers' },
  { slug: 'russia', name: 'Russia & CIS',
    title: 'Dyes from India for Russia & CIS: Acid, Reactive, Food | Kewin Chemicals',
    description: 'Manufacturer of dyes and dye intermediates in India since 1999. Acid, reactive, direct, solvent and food colours. CIF Novorossiysk, St Petersburg.',
    h1: 'Dyes and dye intermediates for buyers in Russia and the CIS' },
  { slug: 'west-africa', name: 'Nigeria & West Africa',
    title: 'Textile Dyes & Food Colours Supplier Nigeria, West Africa | Kewin Chemicals',
    description: 'Reactive, direct and acid dyes for tie and dye and textiles, plus food colours, from an Indian manufacturer. CIF Lagos, Tema, Lomé, Cotonou, Abidjan.',
    h1: 'Textile dyes and food colours for Nigeria and West Africa' },
  { slug: 'east-africa', name: 'Kenya & East Africa',
    title: 'Food Colours & Textile Dyes Supplier Kenya, East Africa | Kewin Chemicals',
    description: 'Food colours, leather dyes and textile dyes from an Indian manufacturer since 1999. CIF Mombasa and Dar es Salaam. COA with every batch.',
    h1: 'Food colours, leather dyes and textile dyes for Kenya and East Africa' },
  { slug: 'bangladesh', name: 'Bangladesh',
    title: 'Reactive Dyes & Dye Intermediates Supplier Bangladesh | Kewin Chemicals',
    description: 'Reactive HE, ME, hot brand and printing dyes, direct dyes and dye intermediates from Gujarat, India. CIF Chattogram. COA with every batch.',
    h1: 'Reactive dyes and dye intermediates for Bangladesh mills' },
  { slug: 'italy', name: 'Italia', lang: 'it',
    title: 'Coloranti per concia, tessile e alimentari dall\'India | Kewin Chemicals',
    description: 'Produttore indiano di coloranti acidi, per concia, reattivi, intermedi e coloranti alimentari dal 1999. CIF Genova, La Spezia, Livorno. COA per ogni lotto.',
    h1: 'Coloranti per concia, tessile e alimentari per clienti in Italia',
    subtitle: 'Produttore ed esportatore ad Ahmedabad, Gujarat, India, dal 1999',
    cta: 'Richiedi un preventivo' },
];

export const marketPath = (m: Market) => `/markets/${m.slug}`;
export const findMarket = (slug?: string) => MARKETS.find((m) => m.slug === slug);
