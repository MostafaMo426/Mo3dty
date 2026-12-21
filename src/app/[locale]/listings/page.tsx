// /listings — browse: filter bar, results grid, sort and the empty state.
// Filtering and sorting run through the domain rule so only approved
// listings ever reach the screen.
import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { isListingSort, searchListings } from '@/domain/rules/listing-search';
import type { ListingSort } from '@/domain/rules/listing-search';
import { getBrowseData } from '@/features/market/market-data';
import { BrowseScreen } from '@/features/market/screens/browse-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function BrowsePage({
  params,
  searchParams,
}: PageProps<'/[locale]/listings'>) {
  const { locale } = await params;
  const sp = await searchParams;
  const one = (value: string | string[] | undefined) =>
    typeof value === 'string' ? value : undefined;
  const sortParam = one(sp.sort) ?? 'newest';
  const sort: ListingSort = isListingSort(sortParam) ? sortParam : 'newest';

  const { listings, types } = await getBrowseData();
  const results = searchListings(listings, {
    typeSlug: one(sp.type),
    city: one(sp.city),
    sort,
  });

  return (
    <BrowseScreen
      locale={isLocale(locale) ? locale : 'ar'}
      query={{ typeSlug: one(sp.type), city: one(sp.city), sort }}
      results={results}
      types={types}
    />
  );
}
