# Roadmap: several families (French-learning app in reverse)

- [x] 1 to 5. Phase A migration, server and device code, French content, recording page, family creation
- [x] 6. Full test plan on throwaway families (7 Dec 2026): existing family checks, isolation matrix, French app at 360/390/768 light and dark, purge, snapshot identical; src/data/texts-review.md; project notes
- [ ] 7. WAITS ON OWNER: publish, then Phase B (drop the old unique `recordings_card_recorder_key`, switch creation on), then one real creation test with the same card + same name in two families, purge

## Snapshot (6 Dec 2026, 20:35 UTC; identical on 7 Dec 09:07 UTC after the tests)
recordings 348 0f1aa8dffc6baa141e216681368744b3 (id,card_id,file_path,recorder_name,created_at by id)
family_cards 12 3e4d9b35a7b7377d06840986e40217ca
recorder_events 347 4ab9b6fe0aea0f4f64548c1375ac53bd (id,created_at,event)
custom_cards 0, upload_errors 0
storage recordings 386 24d52e3e6e8ddb977d4ab6791bb06119 (name+size by name); family-photos 7 ab33b78df10a339900225701f85801a0

Known until Phase B: the same card under the same first name in two families is refused (old rule), without touching the first take.
