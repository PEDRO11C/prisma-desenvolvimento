set local lock_timeout = '5s';
-- Admin membership remains readable by its owner before the MFA prompt.
create policy prisma_mfa_required on public.clientes
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.configuracoes_prisma
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.despesas
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.mensagens
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.notificacoes
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.projetos
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.recebimentos
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_required on public.usuarios_admin
  as restrictive for all to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

-- Public review reads and pending submissions retain their existing policies.
create policy prisma_mfa_private_reviews on public.avaliacoes
  as restrictive for select to authenticated
  using (aprovado is true or ((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_review_update on public.avaliacoes
  as restrictive for update to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2')) with check (((select auth.jwt() ->> 'aal') = 'aal2'));

create policy prisma_mfa_review_delete on public.avaliacoes
  as restrictive for delete to authenticated
  using (((select auth.jwt() ->> 'aal') = 'aal2'));
