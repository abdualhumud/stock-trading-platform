export interface SaudiStock {
  symbol: string
  nameEn: string
  nameAr: string
  sector: string
}

export const TASI_INDEX = '^TASI'

export const SAUDI_STOCKS: SaudiStock[] = [
  { symbol: '2222.SR', nameEn: 'Saudi Aramco',         nameAr: 'أرامكو السعودية',          sector: 'Energy'      },
  { symbol: '1120.SR', nameEn: 'Al Rajhi Bank',        nameAr: 'مصرف الراجحي',             sector: 'Financials'  },
  { symbol: '2010.SR', nameEn: 'SABIC',                nameAr: 'سابك',                     sector: 'Materials'   },
  { symbol: '1010.SR', nameEn: 'Riyad Bank',           nameAr: 'بنك الرياض',               sector: 'Financials'  },
  { symbol: '7010.SR', nameEn: 'STC',                  nameAr: 'الاتصالات السعودية',       sector: 'Telecom'     },
  { symbol: '2380.SR', nameEn: 'Petro Rabigh',         nameAr: 'بترو رابغ',                sector: 'Energy'      },
  { symbol: '1180.SR', nameEn: 'Bank AlJazira',        nameAr: 'بنك الجزيرة',              sector: 'Financials'  },
  { symbol: '2350.SR', nameEn: 'Kingdom Holding',      nameAr: 'المملكة القابضة',          sector: 'Diversified' },
  { symbol: '4200.SR', nameEn: 'Dadu',                 nameAr: 'دادو',                     sector: 'Retail'      },
  { symbol: '8010.SR', nameEn: 'Saudi Re',             nameAr: 'إعادة',                    sector: 'Insurance'   },
  { symbol: '4030.SR', nameEn: 'Tabuk Agriculture',    nameAr: 'تبوك الزراعية',            sector: 'Agriculture' },
  { symbol: '1211.SR', nameEn: 'Maaden',               nameAr: 'معادن',                    sector: 'Materials'   },
  { symbol: '4280.SR', nameEn: 'Al Harfi',             nameAr: 'الهرفي',                   sector: 'Industrials' },
  { symbol: '2001.SR', nameEn: 'ACWA Power',           nameAr: 'أكوا باور',                sector: 'Utilities'   },
  { symbol: '4001.SR', nameEn: 'SASCO',                nameAr: 'ساسكو',                    sector: 'Retail'      },
  { symbol: '2050.SR', nameEn: 'Savola',               nameAr: 'سافولا',                   sector: 'Food'        },
  { symbol: '4150.SR', nameEn: 'Dallah Health',        nameAr: 'دله الصحية',               sector: 'Healthcare'  },
  { symbol: '1030.SR', nameEn: 'Saudi Inv. Bank',      nameAr: 'البنك السعودي للاستثمار',  sector: 'Financials'  },
  { symbol: '2290.SR', nameEn: 'SIIG',                 nameAr: 'الصناعات المتكاملة',       sector: 'Materials'   },
  { symbol: '3020.SR', nameEn: 'Saudi Ceramics',       nameAr: 'الخزف السعودي',            sector: 'Industrials' },
]

export const SAUDI_DEFAULT_WATCHLIST = ['2222.SR', '1120.SR', '2010.SR', '7010.SR', '1211.SR']

/** Returns true if a stock symbol belongs to the Saudi Tadawul exchange (.SR suffix) */
export function isSaudiSymbol(s: string): boolean {
  return s.toUpperCase().endsWith('.SR')
}

/** Saudi sector color mapping */
export const SECTOR_COLORS: Record<string, string> = {
  Energy:      '#f59e0b',
  Financials:  '#6366f1',
  Materials:   '#14b8a6',
  Telecom:     '#8b5cf6',
  Diversified: '#ec4899',
  Retail:      '#f97316',
  Insurance:   '#0ea5e9',
  Agriculture: '#22c55e',
  Industrials: '#94a3b8',
  Utilities:   '#a78bfa',
  Food:        '#84cc16',
  Healthcare:  '#06b6d4',
}
