"use client";

import { useSapa } from "@/context/SapaContext";
import { HeroSmartSearch } from "@/components/sections/HeroSmartSearch";

export default function HomePage() {
  const {
    services,
    archives,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    openSubmission,
    inspectArchive,
    goToTracking,
    goToCatalog,
  } = useSapa();

  return (
    <HeroSmartSearch
      services={services}
      archives={archives}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      selectedCategory={selectedCategory}
      onSelectedCategoryChange={setSelectedCategory}
      onApplyService={(id) => openSubmission(id)}
      onInspectArchive={inspectArchive}
      onQuickTrack={goToTracking}
      onGoToCatalog={() => goToCatalog()}
    />
  );
}
