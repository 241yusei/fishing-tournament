-- tournament-photos バケット作成（プライベート）
insert into storage.buckets (id, name, public)
values ('tournament-photos', 'tournament-photos', false);

-- サービスロールキーのみアクセス可能（API Route から service_role で操作）
