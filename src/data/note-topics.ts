// Add or reorder top-level Research Notes topics here, even before writing a note.
// Each Markdown note's `topic` must match an ID below. Keep IDs stable when renaming titles.
export const noteTopics = [
  { id: 'space-robotics', title: 'Space Robotics' },
  { id: 'embodied-navigation', title: 'Embodied Navigation' },
] as const;

// Accept display titles as well as IDs to preserve older shared topic links.
export function findNoteTopic(value: string) {
  const normalized = value.trim().toLocaleLowerCase('en');
  return noteTopics.find((topic) => topic.id === normalized || topic.title.toLocaleLowerCase('en') === normalized);
}
