export type Market = {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  lang?: string;
  subtitle?: string;
  cta?: string;
  crumb?: string;
  others?: string;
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
  { slug: 'russia', name: 'Россия и СНГ', lang: 'ru',
    title: 'Красители из Индии для России и СНГ: кислотные, активные, пищевые | Kewin Chemicals',
    description: 'Производитель красителей и промежуточных продуктов в Индии с 1999 года. Кислотные, активные, прямые, жирорастворимые и пищевые красители. CIF Новороссийск.',
    h1: 'Красители и промежуточные продукты для покупателей в России и СНГ',
    subtitle: 'Производитель и экспортёр, Ахмадабад, Гуджарат, Индия, с 1999 года',
    cta: 'Запросить цену', crumb: 'Рынки', others: 'Другие рынки' },
  { slug: 'west-africa', name: 'Nigeria & West Africa',
    title: 'Textile Dyes & Food Colours Supplier Nigeria, West Africa | Kewin Chemicals',
    description: 'Reactive, direct and acid dyes for tie and dye and textiles, plus food colours, from an Indian manufacturer. CIF Lagos, Tema, Lomé, Cotonou, Abidjan.',
    h1: 'Textile dyes and food colours for Nigeria and West Africa' },
  { slug: 'afrique-ouest', name: 'Afrique de l\'Ouest', lang: 'fr',
    title: 'Colorants textiles et alimentaires pour l\'Afrique de l\'Ouest | Kewin Chemicals',
    description: 'Colorants réactifs, directs et acides pour textile et teinture, colorants alimentaires, d\'un fabricant indien. CIF Lomé, Cotonou, Abidjan, Dakar.',
    h1: 'Colorants textiles et alimentaires pour l\'Afrique de l\'Ouest',
    subtitle: 'Fabricant et exportateur à Ahmedabad, Gujarat, Inde, depuis 1999',
    cta: 'Demander un devis', crumb: 'Marchés', others: 'Autres marchés' },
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
    cta: 'Richiedi un preventivo', crumb: 'Mercati', others: 'Altri mercati' },
];

export const marketPath = (m: Market) => `/markets/${m.slug}`;
export const findMarket = (slug?: string) => MARKETS.find((m) => m.slug === slug);
