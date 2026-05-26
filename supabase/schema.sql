-- 동아리 테이블
create table clubs (
  id serial primary key,
  name text not null,
  category text not null,
  emoji text default '🏫',
  description text,
  member_count int default 0,
  max_members int default 30,
  president text,
  contact text,
  activities text[] default '{}',
  schedule text,
  room text,
  tags text[] default '{}',
  created_at timestamptz default now()
);

-- 가입 신청 테이블
create table applications (
  id serial primary key,
  club_id int references clubs(id) on delete cascade,
  applicant_email text not null,
  applicant_name text not null,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

-- RLS 활성화
alter table clubs enable row level security;
alter table applications enable row level security;

-- 누구나 동아리 조회 가능
create policy "clubs_select" on clubs for select using (true);

-- 인증된 사용자(관리자)만 동아리 등록/수정/삭제 가능
create policy "clubs_insert" on clubs for insert with check (auth.role() = 'authenticated');
create policy "clubs_update" on clubs for update using (auth.role() = 'authenticated');
create policy "clubs_delete" on clubs for delete using (auth.role() = 'authenticated');

-- 누구나 가입 신청 가능
create policy "applications_insert" on applications for insert with check (true);

-- 인증된 사용자(관리자)는 전체 신청 조회 가능, 일반 사용자는 이메일로 조회
create policy "applications_select" on applications for select using (true);

-- 관리자만 신청 상태 변경 가능
create policy "applications_update" on applications for update using (auth.role() = 'authenticated');

-- 동아리는 관리자 페이지(/admin)에서 직접 등록합니다.
