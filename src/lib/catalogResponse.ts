import { CatalogError } from './collectionStore';

export function catalogErrorResponse(error: unknown) {
  if (error instanceof CatalogError) return Response.json({ error: error.message }, { status: error.status });
  console.error('Catalog request failed', error);
  return Response.json({ error: 'The catalog request could not be completed. Please try again.' }, { status: 500 });
}
