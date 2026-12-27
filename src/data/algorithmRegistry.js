import algorithms from "./algorithms.json";

export function getAlgorithms() {
  return algorithms;
}

export function getAlgorithmById(id) {
  return algorithms.find((algorithm) => algorithm.id === id) ?? null;
}

export function searchAlgorithms(query = "") {
  const normalized = query.trim().toLowerCase();

  if (!normalized) return algorithms;

  return algorithms.filter((algorithm) =>
    [
      algorithm.name,
      algorithm.category,
      algorithm.description,
      algorithm.security,
      ...algorithm.useCases,
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalized)
  );
}

export function getAlgorithmsByCategory(category) {
  return algorithms.filter(
    (algorithm) =>
      algorithm.category.toLowerCase() === category.toLowerCase()
  );
}
