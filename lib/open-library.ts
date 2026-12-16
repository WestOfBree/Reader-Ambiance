export type Book = {
  key: string;
  title: string;
  authors: string[];
  firstPublishYear?: number;
  coverId?: number;
};

export const parseBookResults = (response: unknown): Book[] => {
  if (!response || typeof response !== "object" || !("docs" in response) || !Array.isArray(response.docs)) {
    throw new Error("Open Library returned an unexpected response.");
  }

  return response.docs.flatMap((entry: unknown): Book[] => {
    if (!entry || typeof entry !== "object" || !("key" in entry) || !("title" in entry)) return [];
    if (typeof entry.key !== "string" || !/^\/works\/OL\d+W$/.test(entry.key)) return [];
    if (typeof entry.title !== "string" || !entry.title.trim()) return [];
    const authors = "author_name" in entry && Array.isArray(entry.author_name)
      ? entry.author_name.filter((name: unknown): name is string => typeof name === "string" && name.trim().length > 0)
      : [];
    const year = "first_publish_year" in entry && typeof entry.first_publish_year === "number"
      && Number.isInteger(entry.first_publish_year) ? entry.first_publish_year : undefined;
    const coverId = "cover_i" in entry && typeof entry.cover_i === "number"
      && Number.isSafeInteger(entry.cover_i) && entry.cover_i > 0 ? entry.cover_i : undefined;
    return [{
      key: entry.key,
      title: entry.title.trim(),
      authors,
      ...(year !== undefined ? { firstPublishYear: year } : {}),
      ...(coverId !== undefined ? { coverId } : {}),
    }];
  });
};
