import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/apiConfig';
import type { Product } from '@/lib/catalog';

/** Industry pages, each grouping one or more applications (applications table slugs). */
export type Industry = {
  slug: string;
  name: string;          // page heading, e.g. "Textile dyes"
  keyword: string;       // what buyers search, used in the title
  applications: string[];
  products?: string;
  uses: string;          // short, factual description of what the page covers
};

export const INDUSTRIES: Industry[] = [
  { slug: 'textile-dyes', name: 'Textile dyes', keyword: 'Textile Dyes', applications: ['wool-dyeing', 'polyamide-dyeing', 'silk-dyeing', 'cotton-dyeing'],
    uses: 'dyeing wool, nylon (polyamide), silk and cotton' },
  { slug: 'leather-dyes', name: 'Leather dyes', keyword: 'Leather Dyes', applications: ['leather-dyeing'], uses: 'dyeing and finishing leather' },
  { slug: 'paper-dyes', name: 'Paper dyes', keyword: 'Paper Dyes', applications: ['paper-dyeing'], uses: 'colouring paper and board' },
  { slug: 'ink-dyes', name: 'Dyes for inks', keyword: 'Ink Dyes', applications: ['ink-manufacturing'], uses: 'printing and writing inks' },
  { slug: 'wood-stain-dyes', name: 'Wood stain dyes', keyword: 'Wood Stain Dyes', applications: ['wood-stain'], uses: 'wood stains and wood finishes' },
  { slug: 'aluminium-anodizing-dyes', name: 'Aluminium anodizing dyes', keyword: 'Aluminium Anodizing Dyes', applications: ['aluminium-anodizing'],
    uses: 'colouring anodized aluminium' },
  { slug: 'plastic-dyes', name: 'Dyes for plastics & masterbatch', keyword: 'Plastic Dyes', applications: ['plastics-masterbatch', 'polyester-fibre'],
    uses: 'colouring plastics, masterbatch and polyester fibre' },
  { slug: 'fuel-oil-dyes', name: 'Fuel & oil dyes', keyword: 'Fuel Dyes', applications: ['fuel-oil'], uses: 'colouring and marking fuels, oils and lubricants' },
  { slug: 'paint-coating-dyes', name: 'Dyes for paints & coatings', keyword: 'Paint & Coating Dyes', applications: ['paints-coatings'],
    uses: 'paints, lacquers and coatings' },
  { slug: 'food-colours', products: 'food colours, flavours, essential oils and vitamins', name: 'Food colours', keyword: 'Food Colours', applications: ['food-beverages', 'confectionery-bakery'],
    uses: 'colouring and flavouring beverages, confectionery, bakery, dairy and chewing gum' },
  { slug: 'cosmetic-colours', products: 'cosmetic colours and flavours', name: 'Cosmetic & lake colours', keyword: 'Cosmetic Colours', applications: ['cosmetics-makeup', 'lip-care'],
    uses: 'lipstick, lip balm, lip gloss, nail polish, foundation, eye shadow and other colour cosmetics' },
  { slug: 'soap-detergent-colours', products: 'colours', name: 'Soap & detergent colours', keyword: 'Soap & Detergent Colours', applications: ['soap-detergent'],
    uses: 'toilet soap, liquid soap, hand wash, detergents, dishwashing liquids and cleaners' },
  { slug: 'tablet-coating-colours', products: 'colours', name: 'Tablet & capsule colours', keyword: 'Pharmaceutical Colours', applications: ['pharma-coating'],
    uses: 'colouring tablet coatings, capsules and syrups' },
  { slug: 'seed-colours', products: 'colours', name: 'Seed colours', keyword: 'Seed Colouring Dyes', applications: ['seed-coating'], uses: 'colouring and coating agricultural seed' },
  { slug: 'fragrance-aromatherapy', products: 'essential oils and extracts', name: 'Fragrance, personal care & aromatherapy', keyword: 'Essential Oils for Fragrance', applications: ['fragrance', 'aromatherapy', 'personal-care'],
    uses: 'perfumes, incense, home fragrance, skincare, hair care and aromatherapy' },
  { slug: 'food-fortification', products: 'vitamins and premixes', name: 'Food fortification & supplements', keyword: 'Vitamins for Food Fortification', applications: ['food-fortification', 'animal-nutrition'],
    uses: 'fortified foods and beverages, dietary supplements, nutraceuticals and animal feed premixes' },
];

/** Application name (as shown in product data) -> industry, for linking. */
const BY_APP_NAME: Record<string, Industry> = {
  'Wool Dyeing': INDUSTRIES[0], 'Polyamide Dyeing': INDUSTRIES[0], 'Silk Dyeing': INDUSTRIES[0], 'Cotton Dyeing': INDUSTRIES[0],
  'Leather Dyeing': INDUSTRIES[1], 'Paper Dyeing': INDUSTRIES[2], 'Ink Manufacturing': INDUSTRIES[3],
  'Wood Stain': INDUSTRIES[4], 'Aluminium Anodizing': INDUSTRIES[5],
  'Plastics & Masterbatch': INDUSTRIES[6], 'Polyester Fibre Spin Dyeing': INDUSTRIES[6], 'Fuel, Oil & Lubricant Colouring': INDUSTRIES[7],
  'Paints & Coatings': INDUSTRIES[8],
  'Food & Beverages': INDUSTRIES[9], 'Confectionery & Bakery': INDUSTRIES[9],
  'Cosmetics & Make-up': INDUSTRIES[10], 'Lip Care': INDUSTRIES[10],
  'Soap & Detergents': INDUSTRIES[11], 'Tablet & Capsule Colouring': INDUSTRIES[12], 'Seed Colouring & Coating': INDUSTRIES[13],
  'Perfumery & Fragrance': INDUSTRIES[14], 'Aromatherapy': INDUSTRIES[14], 'Personal & Hair Care': INDUSTRIES[14],
  'Food Fortification & Supplements': INDUSTRIES[15], 'Animal Nutrition & Feed Premix': INDUSTRIES[15],
};
export const industryForApplication = (name: string) => BY_APP_NAME[name.trim()];
export const findIndustry = (slug?: string) => INDUSTRIES.find((i) => i.slug === slug);
export const industryPath = (i: Industry) => `/industries/${i.slug}`;

export function useIndustryProducts(industry?: Industry) {
  return useQuery({
    queryKey: ['industry', industry?.slug],
    queryFn: () => apiGet<Product[]>(`/products/by-application?slugs=${industry!.applications.join(',')}`),
    enabled: !!industry,
    staleTime: 60 * 60 * 1000,
  });
}
