# Focused filter baseline — December 11, 2026

Before the shared navigation experiment, focused view used fly type categories on the left and a single Filters button plus pattern count on the right. No inline secondary category row was shown. The button opened FilterPanel: a floating modal at desktop sizes and a bottom sheet at 700px and below. It contained Collection, Water type, Insect type, and Life stage, with Clear all and Show N patterns actions. Opening it did not move cards. Escape, outside click, and close dismissed it and restored trigger focus.

Fly types are meta categories, excluded from the filter count and chips. Only one secondary tag is supported; choosing a new one replaces it. Clear all preserves the fly type. Active tag chips, Clear all, and optional Return to product appeared beneath navigation. Grid view previously exposed secondary categories in a separate row.

To restore the focused presentation, hide .collection-browse-tools within .focused-collection at all widths and show its .filter-trigger at all widths. The original FilterPanel behavior is retained in this experiment. Shared active chips preserve the same filtering semantics.
