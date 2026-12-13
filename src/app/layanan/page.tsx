"use client";

import { useSapa } from "@/context/SapaContext";
import { ServiceCatalog } from "@/components/sections/ServiceCatalog";

export default function LayananPage() {
  const {
    services,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    resetFilters,
    openSubmission,
  } = useSapa();

  return (
    <ServiceCatalog
      services={services}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      selectedCategory={selectedCategory}
      onSelectedCategoryChange={setSelectedCategory}
      onResetFilters={resetFilters}
      onApplyService={(id) => openSubmission(id)}
    />
  );
}
