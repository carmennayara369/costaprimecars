'use client';

import React from 'react';
import { useCategories } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import { LOCATIONS } from '@/lib/data';
import { locationRegion, REGION_LABELS } from '@/lib/regions';
import { Region, RentalLocation } from '@/types';

/** Options de lieux, regroupées par région. Bruxelles n'apparaît que si un véhicule y est proposé. */
export default function LocationOptions({
  filter = () => true,
}: {
  filter?: (location: RentalLocation) => boolean;
}) {
  const categories = useCategories();
  const { d } = useI18n();
  const regions: Region[] = categories.brussels ? ['costa', 'brussels'] : ['costa'];
  const groups = regions
    .map((region) => [region, LOCATIONS.filter((l) => locationRegion(l) === region && filter(l))] as const)
    .filter(([, locations]) => locations.length > 0);

  const options = (locations: RentalLocation[]) =>
    locations.map((location) => (
      <option key={location.id} value={location.id}>
        {d(location.name)}
      </option>
    ));

  if (groups.length === 1) return <>{options(groups[0][1])}</>;
  return (
    <>
      {groups.map(([region, locations]) => (
        <optgroup key={region} label={d(REGION_LABELS[region])}>
          {options(locations)}
        </optgroup>
      ))}
    </>
  );
}
