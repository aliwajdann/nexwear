import { applyCollectionMigration, planCollectionMigration, readCatalogIndex } from '../src/lib/collectionStore';
import { getAdminFirestore } from '../src/lib/firebaseAdmin';

async function main() {
  const args = process.argv.slice(2);
  const projectIndex = args.indexOf('--project');
  const project = projectIndex >= 0 ? args[projectIndex + 1] : undefined;
  const modeArgs = args.filter((_, index) => projectIndex < 0 || (index !== projectIndex && index !== projectIndex + 1));
  const apply = modeArgs.includes('--apply');
  if (!project || project.startsWith('--') || modeArgs.some(arg => !['--apply', '--dry-run'].includes(arg)) ||
    (apply && modeArgs.includes('--dry-run'))) {
    throw new Error('Usage: node --env-file=.env.local --import tsx scripts/migrate-collections.ts --project <id> [--dry-run | --apply]');
  }
  const credentials = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  const actualProject = process.env.FIRESTORE_EMULATOR_HOST ? 'demo-zellm' : credentials ?
    JSON.parse(Buffer.from(credentials, 'base64').toString('utf8')).project_id : undefined;
  if (actualProject !== project) throw new Error('The selected Firebase project does not match the current credentials or emulator settings.');

  const db = getAdminFirestore();
  try {
    const index = await readCatalogIndex(db);
    const plan = planCollectionMigration(index);
    console.log(JSON.stringify({
      project, mode: apply ? 'apply' : 'dry-run', productCount: index.products.length,
      productsToMigrate: plan.assignments.length,
      alreadyMigrated: index.products.length - plan.assignments.length,
      duplicateSlugs: [...index.duplicateSlugs],
      collections: plan.groups,
    }, null, 2));
    if (index.duplicateSlugs.size) throw new Error('Resolve the reported slug conflicts before applying.');
    if (apply) console.log(`Updated ${await applyCollectionMigration(db, index)} product documents.`);
  } finally {
    await db.terminate();
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
