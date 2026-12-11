import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
const a = "11111111-1111-4111-8111-111111111111";
const b = "22222222-2222-4222-8222-222222222222";
const ex = {
  name: "Squat",
  videoId: "LBp7ez0VzaI",
  start: 0,
  end: 10,
  reps: 2,
  repTime: 1,
};
test("Postgres migration enforces validation and coach isolation with real RLS", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
      insert into auth.users values ('${a}'),('${b}');`);
    await db.exec(
      await readFile(
        new URL(
          "../../supabase/migrations/20261210070639_functional_batch.sql",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    await db.exec(
      `set role authenticated; set request.jwt.claim.sub = '${a}';`,
    );
    const inserted = await db.query(
      "insert into fb_batches (name, exercises) values ($1,$2) returning id, owner_id",
      ["Coach A", JSON.stringify([ex])],
    );
    const id = inserted.rows[0].id;
    assert.equal(inserted.rows[0].owner_id, a);
    for (const invalid of [
      [],
      [{ ...ex, reps: 1.1 }],
      [{ ...ex, end: 0 }],
      [{ ...ex, videoId: "<script>" }],
      [{ ...ex, repTime: "1" }],
      [{}],
      null,
    ]) {
      await assert.rejects(
        db.query("insert into fb_batches(name,exercises) values ($1,$2)", [
          "Invalid",
          JSON.stringify(invalid),
        ]),
      );
    }
    await assert.rejects(
      db.query(
        "insert into fb_batches(owner_id,name,exercises) values ($1,$2,$3)",
        [b, "Spoof", JSON.stringify([ex])],
      ),
    );
    await assert.rejects(
      db.query("update fb_batches set owner_id = $1 where id = $2", [b, id]),
    );
    await db.exec(`set request.jwt.claim.sub = '${b}';`);
    assert.equal((await db.query("select * from fb_batches")).rows.length, 0);
    assert.equal(
      (
        await db.query(
          "update fb_batches set name=$1 where id=$2 returning id",
          ["Stolen", id],
        )
      ).rows.length,
      0,
    );
    assert.equal(
      (await db.query("delete from fb_batches where id=$1 returning id", [id]))
        .rows.length,
      0,
    );
    await db.exec("reset role; set role anon;");
    await assert.rejects(db.query("select * from fb_batches"));
    await db.exec(
      `reset role; set role authenticated; set request.jwt.claim.sub = '${a}';`,
    );
    await db.query(
      "insert into fb_variations(name,video_id,start_seconds,end_seconds) values ($1,$2,0,10)",
      ["Squat", ex.videoId],
    );
    await assert.rejects(
      db.query(
        "insert into fb_variations(name,video_id,start_seconds,end_seconds) values ($1,$2,0,10)",
        ["squat", ex.videoId],
      ),
    );
    await db.query(
      "insert into fb_sessions(batch_name,completed_exercises,total_exercises,duration_seconds) values ($1,1,2,30)",
      ["Class"],
    );
    await db.exec(`set request.jwt.claim.sub = '${b}';`);
    assert.equal(
      (await db.query("select * from fb_variations")).rows.length,
      0,
    );
    assert.equal((await db.query("select * from fb_sessions")).rows.length, 0);
  } finally {
    await db.close();
  }
});

test("public testing permits shared CRUD but never exposes private coach data", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;
      insert into auth.users values ('${a}');`);
    for (const filename of [
      "20261210070639_functional_batch.sql",
      "20261210073701_public_testing_workspace.sql",
    ]) {
      await db.exec(
        await readFile(
          new URL(`../../supabase/migrations/${filename}`, import.meta.url),
          "utf8",
        ),
      );
    }
    const privateBatch = (
      await db.query(
        "insert into fb_batches(owner_id,name,exercises) values ($1,$2,$3) returning id",
        [a, "Private", JSON.stringify([ex])],
      )
    ).rows[0];
    await db.exec("set role anon; set request.jwt.claim.sub = '';");
    assert.equal((await db.query("select * from fb_batches")).rows.length, 0);
    assert.equal(
      (
        await db.query(
          "update fb_batches set name=$1 where id=$2 returning id",
          ["Stolen", privateBatch.id],
        )
      ).rows.length,
      0,
    );
    assert.equal(
      (
        await db.query("delete from fb_batches where id=$1 returning id", [
          privateBatch.id,
        ])
      ).rows.length,
      0,
    );
    await assert.rejects(
      db.query(
        "insert into fb_batches(owner_id,name,exercises) values ($1,$2,$3)",
        [a, "Spoof", JSON.stringify([ex])],
      ),
    );
    const shared = (
      await db.query(
        "insert into fb_batches(name,exercises) values ($1,$2) returning id,owner_id",
        ["Public", JSON.stringify([ex])],
      )
    ).rows[0];
    assert.equal(shared.owner_id, null);
    assert.equal((await db.query("select * from fb_batches")).rows.length, 1);
    await db.query("update fb_batches set name=$1 where id=$2", [
      "Updated",
      shared.id,
    ]);
    await assert.rejects(
      db.query("update fb_batches set owner_id=$1 where id=$2", [a, shared.id]),
    );
    await assert.rejects(
      db.query("insert into fb_batches(name,exercises) values ($1,$2)", [
        "Invalid",
        JSON.stringify([{ ...ex, end: -1 }]),
      ]),
    );
    await db.query(
      "insert into fb_variations(name,video_id,start_seconds,end_seconds) values ($1,$2,0,10)",
      ["Shared squat", ex.videoId],
    );
    await assert.rejects(
      db.query(
        "insert into fb_variations(name,video_id,start_seconds,end_seconds) values ($1,$2,0,10)",
        ["SHARED SQUAT", ex.videoId],
      ),
    );
    await db.query(
      "insert into fb_sessions(batch_name,completed_exercises,total_exercises,duration_seconds) values ($1,1,1,3)",
      ["Public"],
    );
    assert.equal((await db.query("select * from fb_sessions")).rows.length, 1);
    await db.query("delete from fb_batches where id=$1", [shared.id]);
    assert.equal((await db.query("select * from fb_batches")).rows.length, 0);
    await db.exec("reset role;");
    assert.equal(
      (
        await db.query("select * from fb_batches where id=$1", [
          privateBatch.id,
        ])
      ).rows.length,
      1,
    );
  } finally {
    await db.close();
  }
});
