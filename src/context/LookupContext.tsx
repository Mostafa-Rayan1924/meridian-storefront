import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { brands as brandsApi, categories as categoriesApi, subcategories as subcategoriesApi } from '@/lib/api';
import type { Brand, Category, Subcategory } from '@/types';

interface Lookups {
  brands: Brand[];
  categories: Category[];
  subcategories: Subcategory[];
  brandName: (id: string) => string;
  categoryName: (id: string) => string;
  categorySlug: (id: string) => string;
  subcategoryName: (id: string) => string;
}

const LookupContext = createContext<Lookups>({
  brands: [],
  categories: [],
  subcategories: [],
  brandName: () => '',
  categoryName: () => '',
  categorySlug: () => '',
  subcategoryName: () => '',
});

export function LookupProvider({ children }: { children: ReactNode }) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

  useEffect(() => {
    void (async () => {
      const [b, c, s] = await Promise.all([brandsApi.list(), categoriesApi.list(), subcategoriesApi.list()]);
      setBrands(b);
      setCategories(c);
      setSubcategories(s);
    })();
  }, []);

  const value = useMemo<Lookups>(() => {
    const brandMap = new Map(brands.map((b) => [b._id, b.name]));
    const catMap = new Map(categories.map((c) => [c._id, c]));
    const subMap = new Map(subcategories.map((s) => [s._id, s.name]));
    return {
      brands,
      categories,
      subcategories,
      brandName: (id) => brandMap.get(id) ?? '',
      categoryName: (id) => catMap.get(id)?.name ?? '',
      categorySlug: (id) => catMap.get(id)?.slug ?? '',
      subcategoryName: (id) => subMap.get(id) ?? '',
    };
  }, [brands, categories, subcategories]);

  return <LookupContext.Provider value={value}>{children}</LookupContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLookups = () => useContext(LookupContext);
