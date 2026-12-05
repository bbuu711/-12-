-- ============================================================
-- 결과 사이트(/counselor)용 설정 — Supabase SQL Editor에서 한 번 실행
-- 기존 데이터는 지워지지 않습니다.
-- ============================================================

-- 1) 새 칸 추가 (이름, 생년월일, 성별, 9개 유형 점수, 상위 3개, 1위 유형, 결과 링크 코드)
alter table "NPC_tester"
  add column if not exists name          text,
  add column if not exists birthdate     date,
  add column if not exists gender        text,
  add column if not exists scores        jsonb,
  add column if not exists top_types     int[],
  add column if not exists dominant_type int,
  add column if not exists result_code   text;

create unique index if not exists npc_tester_result_code_key
  on "NPC_tester" (result_code);

-- 2) 결과 사이트에서 누구나 조회할 수 있도록 읽기 권한 열기 (로그인 없음)
drop policy if exists "anyone can read results" on "NPC_tester";
create policy "anyone can read results" on "NPC_tester"
  for select to anon, authenticated
  using (true);

grant select on "NPC_tester" to anon, authenticated;
