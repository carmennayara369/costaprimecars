'use client';

import React, { createContext, useContext } from 'react';
import { Categories } from './catalog';

const CategoriesContext = createContext<Categories>({
  car: true,
  van: true,
  boat: true,
  luxury: true,
  cabrio: true,
  suv: true, brussels: false,
});

export function CategoriesProvider({ value, children }: { value: Categories; children: React.ReactNode }) {
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export const useCategories = () => useContext(CategoriesContext);
