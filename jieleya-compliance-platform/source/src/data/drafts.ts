import type { Draft, Sku } from '../types';

const AU_CARE_V2 = `JIELIYA
CARE LABEL · AUSTRALIA

Product: Xinjiang Long-Staple Cotton Towel
Fibre: 100% cotton
Size: 70 × 140 cm · 500 GSM
Country of origin: Made in China
Importer: [TO BE CONFIRMED]

CARE INSTRUCTIONS
[TO BE CONFIRMED] English care instructions under the Australian Care Labelling Information Standard 2023
[TO BE CONFIRMED] Check the selected standard pathway, care symbols, placement and legibility

Local demonstration draft · must be reviewed by a compliance officer before use`;

const AU_CARE_V1 = `JIELIYA
CARE LABEL · AUSTRALIA

Product: Xinjiang Long-Staple Cotton Towel
Fibre: 100% cotton
Size: 70 × 140 cm · 500 GSM
Country of origin: Made in China

[TO BE CONFIRMED] Add English care instructions before review

Local demonstration draft · must be reviewed by a compliance officer before use`;

const AU_PACK = `JIELIYA
PRE-PACKED QUANTITY MARKING · AUSTRALIA

Product: Xinjiang Long-Staple Cotton Towel
Net quantity: 1 piece
Size: 70 × 140 cm · 500 GSM
Batch / lot: [TO BE CONFIRMED]

[TO BE CONFIRMED] Confirm unit of measure, font size and placement under the current trade description requirements
[TO BE CONFIRMED] Importers name and address

Local demonstration draft · must be reviewed by a compliance officer before use`;

const AU_DECL = `IMPORTER COMPLIANCE DECLARATION

Product: Xinjiang Long-Staple Cotton Towel
SKU: JLY-TW-001
Fibre: 100% cotton
Size: 70 × 140 cm · 500 GSM
Country of origin: Made in China

I/We, [TO BE CONFIRMED: importer legal name], of [TO BE CONFIRMED: registered address], confirm that the information in this declaration is complete and accurate to the best of our knowledge.

[TO BE CONFIRMED] Importer registration or business identifier
[TO BE CONFIRMED] Supporting test report reference

Signed for and on behalf of the importer: ______________________
Date: ______________________

Local demonstration draft · must be reviewed by a compliance officer before use`;

const MY_CARE_EN = `JIELIYA
CARE LABEL · MALAYSIA

Product: Xinjiang Long-Staple Cotton Towel
Fibre: 100% cotton
Size: 70 × 140 cm · 500 GSM
Country of origin: Made in China / Buatan China
Importer: [TO BE CONFIRMED]

CARE INSTRUCTIONS
[TO BE CONFIRMED] Confirm English care wording, symbols and placement
[TO BE CONFIRMED] Keep this version aligned with the Bahasa Melayu draft

Local demonstration draft · must be reviewed by a compliance officer before use`;

const MY_CARE_MS = `JIELIYA
LABEL PENJAGAAN · MALAYSIA

Produk: Tuala Kapas Pilihan
Serat: 100% kapas
Saiz: 70 × 140 cm · 500 GSM
Negara asal: Buatan China
Pengimport: [UNTUK DISAHKAN]

ARAHAN PENJAGAAN
[UNTUK DISAHKAN] Arahan penjagaan dalam Bahasa Melayu hendaklah selaras dengan versi English
[UNTUK DISAHKAN] Sahkan simbol, lokasi dan kebolehbacaan label
[UNTUK DISAHKAN] Semak nama dan alamat pengimport

Draf demonstrasi tempatan · perlu disemak oleh pegawai pematuhan sebelum digunakan`;

const MY_DECL = `IMPORTER COMPLIANCE DECLARATION · MALAYSIA

Product: Xinjiang Long-Staple Cotton Towel
SKU: JLY-TW-001
Fibre: 100% cotton
Size: 70 × 140 cm · 500 GSM
Country of origin: Made in China

I/We, [TO BE CONFIRMED: importer or distributor legal name], confirm that the product information in this declaration is accurate and consistent with the product label and supporting documents.

[TO BE CONFIRMED] Importer address
[TO BE CONFIRMED] Supporting test report reference

Signed: ______________________
Date: ______________________

Local demonstration draft · must be reviewed by a compliance officer before use`;

export const SEED_DRAFTS: Draft[] = [
  {
    id: 'draft-au-care-v1',
    skuId: 'JLY-TW-001',
    market: 'AU',
    language: 'en',
    title: '澳大利亚护理标签草稿（English · Australia）',
    type: 'care',
    status: '草稿',
    version: 0.1,
    body: AU_CARE_V1,
    updatedAt: '2026/12/27 17:20',
    updatedBy: 'SophiaZ',
  },
  {
    id: 'draft-au-pack-v1',
    skuId: 'JLY-TW-001',
    market: 'AU',
    language: 'en',
    title: '澳大利亚预包装数量标识草稿',
    type: 'quantity',
    status: '草稿',
    version: 0.1,
    body: AU_PACK,
    updatedAt: '2026/12/27 17:30',
    updatedBy: '周琪',
  },
  {
    id: 'draft-au-care-v2',
    skuId: 'JLY-TW-001',
    market: 'AU',
    language: 'en',
    title: '澳大利亚护理标签草稿（English · Australia）',
    type: 'care',
    status: '草稿',
    version: 0.2,
    body: AU_CARE_V2,
    updatedAt: '2026/12/27 17:44',
    updatedBy: 'SophiaZ',
  },
  {
    id: 'draft-au-decl-v3',
    skuId: 'JLY-TW-001',
    market: 'AU',
    language: 'en',
    title: '澳大利亚进口商合规声明',
    type: 'declaration',
    status: '待复核',
    version: 0.3,
    body: AU_DECL,
    updatedAt: '2026/12/27 17:36',
    updatedBy: '周琪',
  },
  {
    id: 'draft-au-care-old',
    skuId: 'JLY-TW-001',
    market: 'AU',
    language: 'en',
    title: '澳大利亚护理标签草稿（旧版）',
    type: 'care',
    status: '草稿',
    version: 0.1,
    body: AU_CARE_V1.replace('Add English care instructions before review', 'Review the fibre content declaration and care symbols'),
    updatedAt: '2026/12/24 15:10',
    updatedBy: 'SophiaZ',
  },
  {
    id: 'draft-my-care-en-v1',
    skuId: 'JLY-TW-001',
    market: 'MY',
    language: 'en',
    title: '马来西亚护理标签草稿（English）',
    type: 'care',
    status: '草稿',
    version: 0.1,
    body: MY_CARE_EN,
    updatedAt: '2026/12/27 16:20',
    updatedBy: 'SophiaZ',
  },
  {
    id: 'draft-my-care-ms-v1',
    skuId: 'JLY-TW-001',
    market: 'MY',
    language: 'ms',
    title: 'Draf Label Penjagaan（Bahasa Melayu）',
    type: 'care',
    status: '草稿',
    version: 0.1,
    body: MY_CARE_MS,
    updatedAt: '2026/12/27 16:28',
    updatedBy: 'SophiaZ',
  },
  {
    id: 'draft-my-decl-v2',
    skuId: 'JLY-TW-001',
    market: 'MY',
    language: 'en',
    title: '马来西亚进口商合规声明（English）',
    type: 'declaration',
    status: '待复核',
    version: 0.2,
    body: MY_DECL,
    updatedAt: '2026/12/27 16:35',
    updatedBy: '周琪',
  },
];

const EN_NAMES: Record<string, string> = {
  'JLY-TW-001': 'Xinjiang Long-Staple Cotton Towel',
  'JLY-TW-034': 'Cloud-Soft Hooded Kids Bath Towel',
  'JLY-GF-047': 'Cotton-Feel Gift Box Bath Towel — Moon White',
  'JLY-TW-012': 'Long-Staple Cotton Washcloth 120g',
  'JLY-TW-018': 'Cloud-Soft Cotton Towel — 3-piece Set',
  'JLY-TW-022': 'Long-Staple Cotton Hotel Washcloth 55g',
  'JLY-BT-022': 'Cloud-Feel Extra-Thick Bath Towel 700g',
  'JLY-TW-036': 'Playful Kids Cotton Towel',
  'JLY-ON-001': 'Disposable Face Towel — Pearl Texture',
  'JLY-ON-002': 'Disposable Foot Towel — 2 packs / 300 sheets',
};

export const englishProductName = (sku: Sku) => EN_NAMES[sku.id] ?? `${sku.category} · ${sku.id}`;

const langCodeLabel = (language: string) => (language === 'ms' ? 'Bahasa Melayu' : 'English');
const langTitle = (market: string, language: string) => (language === 'ms' ? 'Bahasa Melayu' : 'English');

const templateMeta: Record<'care' | 'declaration' | 'quantity', { title: string; type: string }> = {
  care: { title: '护理标签', type: 'CARE LABEL' },
  declaration: { title: '合规声明', type: 'COMPLIANCE DECLARATION' },
  quantity: { title: '数量标识', type: 'PRE-PACKED QUANTITY MARKING' },
};

export function draftTypeLabel(type: Draft['type']) {
  if (type === 'care') return '护理标签';
  if (type === 'declaration') return '合规声明';
  return '数量标识';
}

export function buildDraft(
  sku: Sku,
  market: string,
  language: string,
  type: Draft['type'],
  version: number,
): Pick<Draft, 'title' | 'body' | 'type' | 'status'> {
  const meta = templateMeta[type];
  const country = market === 'MY' ? 'Malaysia' : 'Australia';
  const name = englishProductName(sku);
  const isMs = language === 'ms';
  const marketText = market === 'MY' ? '马来西亚' : '澳大利亚';
  const title = isMs
    ? `${meta.title === '护理标签' ? 'Draf Label Penjagaan' : meta.title === '合规声明' ? 'Draf Perakuan Pematuhan' : 'Draf Penandaan Kuantiti'}（Bahasa Melayu）`
    : `${marketText}${meta.title}草稿（${langTitle(market, language)}）`;

  if (isMs) {
    if (type === 'care') {
      return {
        title,
        type,
        status: '草稿',
        body: `JIELIYA\nLABEL PENJAGAAN · ${country.toUpperCase()}\n\nProduk: ${name}\nSerat: 100% kapas\nSaiz: ${sku.size}\nNegara asal: Buatan China\nPengimport: [UNTUK DISAHKAN]\n\nARAHAN PENJAGAAN\n[UNTUK DISAHKAN] Lengkapkan arahan penjagaan dalam Bahasa Melayu\n[UNTUK DISAHKAN] Sahkan simbol, lokasi dan kebolehbacaan label\n[UNTUK DISAHKAN] Semak nama dan alamat pengimport\n\nDraf demonstrasi tempatan · perlu disemak oleh pegawai pematuhan sebelum digunakan`,
      };
    }
    if (type === 'quantity') {
      return {
        title,
        type,
        status: '草稿',
        body: `JIELIYA\nPENANDAAN KUANTITI PRABUNGKUS · ${country.toUpperCase()}\n\nProduk: ${name}\nKuantiti bersih: 1 unit\nSaiz: ${sku.size}\n\n[UNTUK DISAHKAN] Sahkan unit ukuran, saiz fon dan lokasi penandaan di bawah P.U.(A) 296/2023\n[UNTUK DISAHKAN] Nama dan alamat pengimport\n\nDraf demonstrasi tempatan · perlu disemak oleh pegawai pematuhan sebelum digunakan`,
      };
    }
    return {
      title,
      type,
      status: '草稿',
      body: `PERAKUAN PEMATUHAN PENGIMPORT · ${country.toUpperCase()}\n\nProduk: ${name}\nSKU: ${sku.id}\nSerat: ${sku.fiber}\nSaiz: ${sku.size}\nNegara asal: Buatan China\n\nSaya/Kami, [UNTUK DISAHKAN: nama sah pengimport], mengesahkan bahawa maklumat produk dalam perakuan ini adalah benar dan selaras dengan label produk.\n\n[UNTUK DISAHKAN] Alamat pengimport\n[UNTUK DISAHKAN] Rujukan laporan ujian\n\nDitandatangani: ______________________\nTarikh: ______________________\n\nDraf demonstrasi tempatan · perlu disemak oleh pegawai pematuhan sebelum digunakan`,
    };
  }

  if (type === 'care') {
    return {
      title,
      type,
      status: '草稿',
      body: `JIELIYA\nCARE LABEL · ${country.toUpperCase()}\n\nProduct: ${name}\nFibre: ${sku.fiber.replace('100% 棉', '100% cotton')}\nSize: ${sku.size} · ${sku.weight}\nCountry of origin: Made in China\nImporter: [TO BE CONFIRMED]\n\nCARE INSTRUCTIONS\n[TO BE CONFIRMED] ${market === 'MY' ? 'Confirm English care wording and keep aligned with the Bahasa Melayu draft' : 'English care instructions under the Australian Care Labelling Information Standard 2023'}\n[TO BE CONFIRMED] Check the standard pathway, care symbols, placement and legibility\n\nLocal demonstration draft · must be reviewed by a compliance officer before use`,
    };
  }
  if (type === 'quantity') {
    return {
      title,
      type,
      status: '草稿',
      body: `JIELIYA\nPRE-PACKED QUANTITY MARKING · ${country.toUpperCase()}\n\nProduct: ${name}\nNet quantity: 1 piece\nSize: ${sku.size} · ${sku.weight}\nBatch / lot: [TO BE CONFIRMED]\n\n[TO BE CONFIRMED] Confirm unit of measure, font size and placement under the current ${market === 'MY' ? 'P.U.(A) 296/2023' : 'trade description'} requirements\n[TO BE CONFIRMED] Importer name and address\n\nLocal demonstration draft · must be reviewed by a compliance officer before use`,
    };
  }
  return {
    title,
    type,
    status: '草稿',
    body: `IMPORTER COMPLIANCE DECLARATION · ${country.toUpperCase()}\n\nProduct: ${name}\nSKU: ${sku.id}\nFibre: ${sku.fiber.replace('100% 棉', '100% cotton')}\nSize: ${sku.size}\nCountry of origin: Made in China\n\nI/We, [TO BE CONFIRMED: importer legal name], of [TO BE CONFIRMED: registered address], confirm that the information in this declaration is complete and accurate to the best of our knowledge.\n\n[TO BE CONFIRMED] Importer registration or business identifier\n[TO BE CONFIRMED] Supporting test report reference\n\nSigned for and on behalf of the importer: ______________________\nDate: ______________________\n\nLocal demonstration draft · must be reviewed by a compliance officer before use`,
  };
}

export const draftKindLabel = (kind: Draft['type']) => templateMeta[kind].title;
