import type { GuideSection } from '@/content/industryGuides';

const DOCS = 'A certificate of analysis (COA) with every batch. Safety data sheet (SDS) and technical data sheet (TDS) on request, plus commercial invoice, packing list, bill of lading and certificate of origin.';
const QUOTE = 'Send the product, quantity and destination port and we reply with a price. Samples are available before your first order.';

const links = (pairs: [string, string][]) => pairs.map(([label, to]) => ({ label, to }));
const DYES: [string, string] = ['Dyes', '/category/dyes-intermediates'];
const INTER: [string, string] = ['Dye intermediates', '/category/dye-intermediates'];
const FOOD: [string, string] = ['Food and pharma colours', '/category/food-pharma-colors'];

export const MARKET_GUIDES: Record<string, GuideSection[]> = {
  usa: [
    { heading: 'What US buyers order from us', paragraphs: [
      'Kewin Chemicals has manufactured dyes, dye intermediates and food colors in Gujarat, India since 1999, and supplies importers, distributors and manufacturers in the United States. US buyers most often order acid and leather dyes, solvent dyes for inks and wood stains, basic dyes for paper, dye intermediates for further synthesis, and FD&C and D&C colors and lakes. Every product on this site is listed with its CAS number, so your team can match it to your own specification.',
    ] },
    { heading: 'Shipping and documents', points: [
      { term: 'Ports', text: 'FOB Mundra or Nhava Sheva, or CIF/CFR New York/New Jersey, Savannah, Houston and Los Angeles/Long Beach.' },
      { term: 'Prices', text: 'Quoted in USD for full and part container loads.' },
      { term: 'Documents', text: DOCS },
      { term: 'Quotes and samples', text: QUOTE },
    ] },
    { heading: 'Browse the range', links: links([DYES, FOOD, INTER, ['Leather dyes', '/industries/leather-dyes'], ['Dyes for inks', '/industries/ink-dyes']]) },
  ],
  europe: [
    { heading: 'What European buyers order from us', paragraphs: [
      'Kewin Chemicals, Ahmedabad, India, makes and exports textile dyes, dye intermediates and food colours, and has done so since 1999. European customers mainly buy acid and metal-complex dyes for wool and nylon, reactive dyes for cotton, direct dyes for paper, solvent dyes for inks and plastics, and dye intermediates such as naphthalene, pyrazolone and vinyl sulphone compounds. Food colours such as E102 tartrazine, E110 sunset yellow and E129 allura red are available as powders, blends and lakes.',
    ] },
    { heading: 'Shipping and documents', points: [
      { term: 'Ports', text: 'FOB Mundra or Nhava Sheva, or CIF/CFR Hamburg, Rotterdam, Antwerp, Genoa or Barcelona.' },
      { term: 'Prices', text: 'Quoted in EUR or USD.' },
      { term: 'REACH', text: 'Under REACH the EU importer registers the substance, or an only representative appointed by the maker. Ask us about a specific product and tonnage before ordering.' },
      { term: 'Documents', text: DOCS },
      { term: 'Quotes and samples', text: QUOTE },
    ] },
    { heading: 'Browse the range', links: links([DYES, INTER, FOOD, ['Textile dyes', '/industries/textile-dyes']]) },
  ],
  russia: [
    { heading: 'Что заказывают у нас покупатели из России и СНГ', paragraphs: [
      'Kewin Chemicals (Ахмадабад, Индия) производит и экспортирует красители, промежуточные продукты и пищевые красители с 1999 года. Покупатели из России и стран СНГ чаще всего заказывают кислотные и металлокомплексные красители для шерсти и полиамида, активные красители для хлопка, прямые красители для бумаги, красители для кожи, жирорастворимые красители для красок и пластмасс, а также пищевые красители, например тартразин E102. Для каждого продукта на сайте указан номер CAS.',
    ] },
    { heading: 'Доставка и документы', points: [
      { term: 'Порты', text: 'FOB Мундра или Нава Шева, либо CIF/CFR Новороссийск и Санкт-Петербург.' },
      { term: 'Документы', text: 'Сертификат анализа (COA) на каждую партию. Паспорт безопасности (SDS) и техническое описание (TDS) по запросу, а также коммерческий инвойс, упаковочный лист, коносамент и сертификат происхождения.' },
      { term: 'Цены и образцы', text: 'Сообщите продукт, количество и порт назначения, и мы пришлём цену. Образцы доступны до первого заказа.' },
    ] },
    { heading: 'Ассортимент', links: links([['Красители', DYES[1]], ['Промежуточные продукты', INTER[1]], ['Пищевые красители', FOOD[1]]]) },
  ],
  'west-africa': [
    { heading: 'What buyers in West Africa order from us', paragraphs: [
      'Kewin Chemicals has manufactured dyes and food colours in Gujarat, India since 1999. Buyers in Nigeria, Ghana and across West Africa order reactive and direct dyes for adire, tie and dye and batik, acid dyes for wool and nylon, basic dyes, and leather dyes for tanneries. For food and drinks makers we supply food colours such as tartrazine, sunset yellow, carmoisine and allura red, plus blended shades for sweets, drinks and seasonings.',
    ] },
    { heading: 'Shipping and documents', points: [
      { term: 'Ports', text: 'FOB Mundra or Nhava Sheva, or CIF/CFR Lagos (Apapa, Tin Can Island), Onne, Tema, Lomé, Cotonou and Abidjan. Mixed loads of several dyes in one container are welcome.' },
      { term: 'Prices', text: 'Quoted in USD.' },
      { term: 'Documents', text: DOCS },
      { term: 'Quotes and samples', text: QUOTE },
    ] },
    { heading: 'Browse the range', links: links([DYES, FOOD, ['Textile dyes', '/industries/textile-dyes'], ['Leather dyes', '/industries/leather-dyes']]) },
  ],
  'east-africa': [
    { heading: 'What buyers in East Africa order from us', paragraphs: [
      'Kewin Chemicals, Ahmedabad, India, has manufactured dyes and food colours since 1999. Customers in Kenya, Tanzania, Uganda, Rwanda and Ethiopia buy food colours (tartrazine, sunset yellow, carmoisine, ponceau 4R, brilliant blue) and blended shades for drinks, sweets, bakery and spices; leather and acid dyes for tanneries; reactive and direct dyes for textile mills; and basic dyes for paper.',
    ] },
    { heading: 'Shipping and documents', points: [
      { term: 'Ports', text: 'FOB Mundra or Nhava Sheva, or CIF/CFR Mombasa and Dar es Salaam, onward to Kampala and Kigali by your forwarder.' },
      { term: 'Prices', text: 'Quoted in USD.' },
      { term: 'Documents', text: DOCS },
      { term: 'Quotes and samples', text: QUOTE },
    ] },
    { heading: 'Browse the range', links: links([FOOD, DYES, ['Leather dyes', '/industries/leather-dyes'], ['Textile dyes', '/industries/textile-dyes']]) },
  ],
  bangladesh: [
    { heading: 'What Bangladesh mills order from us', paragraphs: [
      'Kewin Chemicals has made dyes and dye intermediates in Gujarat, India since 1999. For knit and woven dyeing mills we supply reactive dyes (HE, ME, hot brand, vinyl sulphone and printing ranges), direct dyes, acid dyes for nylon and wool blends, and basic dyes. Dye makers buy our intermediates: naphthalene compounds, vinyl sulphone, pyrazolones and aniline derivatives. Every product shows its CAS number.',
    ] },
    { heading: 'Shipping and documents', points: [
      { term: 'Ports', text: 'CIF/CFR Chattogram or Mongla from Mundra or Nhava Sheva. Short transit from India allows smaller, more frequent lots.' },
      { term: 'Prices', text: 'Quoted in USD.' },
      { term: 'Documents', text: 'A certificate of analysis (COA) with every batch, showing shade and strength against standard. SDS and TDS on request, plus commercial invoice, packing list, bill of lading and certificate of origin.' },
      { term: 'Quotes and samples', text: QUOTE },
    ] },
    { heading: 'Browse the range', links: links([['Reactive dyes (HE)', '/category/dyes-intermediates/reactive-dyes-he'], ['Direct dyes', '/category/dyes-intermediates/direct-dyes'], INTER]) },
  ],
  italy: [
    { heading: 'Cosa ordinano i clienti italiani', paragraphs: [
      'Kewin Chemicals produce ed esporta coloranti, intermedi per coloranti e coloranti alimentari ad Ahmedabad, in India, dal 1999. Per le concerie forniamo coloranti acidi, metallo-complessi e per pelle; per tintorie e lanifici coloranti acidi per lana e nylon, reattivi per cotone e diretti; per inchiostri e plastica coloranti al solvente. Per l\'industria alimentare offriamo coloranti come E102 tartrazina, E110 giallo tramonto ed E129 rosso allura, in polvere, miscele e lacche. Ogni prodotto del sito riporta il numero CAS.',
    ] },
    { heading: 'Spedizione e documenti', points: [
      { term: 'Porti', text: 'FOB Mundra o Nhava Sheva, oppure CIF/CFR Genova, La Spezia, Livorno e Napoli.' },
      { term: 'Prezzi', text: 'In EUR o USD, per container completi e carichi parziali.' },
      { term: 'REACH', text: 'Secondo il REACH la registrazione spetta all\'importatore UE o a un rappresentante esclusivo nominato dal produttore. Chiedeteci prodotto e quantità prima dell\'ordine.' },
      { term: 'Documenti', text: 'Certificato di analisi (COA) per ogni lotto. Scheda di sicurezza (SDS) e scheda tecnica (TDS) su richiesta, oltre a fattura commerciale, packing list, polizza di carico e certificato di origine.' },
      { term: 'Preventivi e campioni', text: 'Inviateci prodotto, quantità e porto di destinazione e vi risponderemo con un prezzo. Campioni disponibili prima del primo ordine.' },
    ] },
    { heading: 'Sfoglia la gamma', links: links([['Coloranti', DYES[1]], ['Coloranti per pelle', '/industries/leather-dyes'], ['Coloranti tessili', '/industries/textile-dyes'], ['Intermedi per coloranti', INTER[1]], ['Coloranti alimentari', FOOD[1]]]) },
  ],
  'afrique-ouest': [
    { heading: 'Ce que commandent nos clients d\'Afrique de l\'Ouest', paragraphs: [
      'Kewin Chemicals fabrique des colorants et des colorants alimentaires au Gujarat, en Inde, depuis 1999. Nos clients au Togo, au Bénin, en Côte d\'Ivoire, au Sénégal, au Burkina Faso et au Mali commandent des colorants réactifs et directs pour la teinture artisanale et le batik, des colorants acides pour la laine et le nylon, des colorants basiques et des colorants pour cuir. Pour l\'agroalimentaire, nous fournissons des colorants comme la tartrazine, le jaune orangé S, la carmoisine et le rouge allura, ainsi que des mélanges pour confiseries, boissons et assaisonnements.',
    ] },
    { heading: 'Expédition et documents', points: [
      { term: 'Ports', text: 'FOB Mundra ou Nhava Sheva, ou CIF/CFR Lomé, Cotonou, Abidjan et Dakar. Les chargements mixtes de plusieurs colorants dans un même conteneur sont acceptés.' },
      { term: 'Prix', text: 'En USD ou en EUR.' },
      { term: 'Documents', text: 'Certificat d\'analyse (COA) pour chaque lot. Fiche de données de sécurité (FDS) et fiche technique (TDS) sur demande, ainsi que facture commerciale, liste de colisage, connaissement et certificat d\'origine.' },
      { term: 'Devis et échantillons', text: 'Envoyez-nous le produit, la quantité et le port de destination, et nous vous répondrons avec un prix. Échantillons disponibles avant la première commande.' },
    ] },
    { heading: 'Parcourir la gamme', links: links([['Colorants', DYES[1]], ['Colorants alimentaires', FOOD[1]], ['Colorants textiles', '/industries/textile-dyes'], ['Colorants pour cuir', '/industries/leather-dyes']]) },
  ],
};
