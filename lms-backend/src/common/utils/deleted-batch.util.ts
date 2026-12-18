/**
 * Batch names are unique per school, also against deleted batches. A deleted
 * batch is renamed, so its name can be used again.
 */
export function deletedBatchName(batch: { id: string; name: string }): string {
  return `${batch.name} (deleted ${batch.id.slice(0, 8)})`;
}
