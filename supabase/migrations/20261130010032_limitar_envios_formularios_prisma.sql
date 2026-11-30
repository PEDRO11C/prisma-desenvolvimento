-- The public forms still use the existing INSERT permissions and approval workflow.
create schema if not exists prisma_private;
revoke all on schema prisma_private from public, anon, authenticated;

create index if not exists mensagens_criado_em_idx on public.mensagens (criado_em);

create function prisma_private.normalizar_texto(valor text)
returns text
language sql immutable
set search_path = ''
as $$
  select lower(btrim(regexp_replace(coalesce(valor, ''), '[[:space:]]+', ' ', 'g')))
$$;

create function prisma_private.normalizar_contato(valor text)
returns text
language sql immutable
set search_path = ''
as $$
  select case
    when btrim(valor) ~ '^\+?[0-9().[:space:]-]+$'
      then regexp_replace(valor, '[^0-9]', '', 'g')
    else prisma_private.normalizar_texto(valor)
  end
$$;

create function prisma_private.limitar_formularios()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  chave text;
  recentes integer;
  repetido boolean;
  recebido_em timestamptz := statement_timestamp();
begin
  if tg_table_name = 'mensagens' then
    chave := prisma_private.normalizar_contato(new.contato);
  else
    chave := prisma_private.normalizar_texto(new.nome);
  end if;

  -- Keep the lookup and insert serial for submissions with the same form and key.
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || ':' || chave, 0));

  if tg_table_name = 'mensagens' then
    select count(*) filter (where m.criado_em >= recebido_em - interval '10 minutes'),
           coalesce(bool_or(
             prisma_private.normalizar_texto(m.negocio) = prisma_private.normalizar_texto(new.negocio)
             and prisma_private.normalizar_texto(m.servico) = prisma_private.normalizar_texto(new.servico)
             and prisma_private.normalizar_texto(m.detalhes) = prisma_private.normalizar_texto(new.detalhes)
           ), false)
      into recentes, repetido
      from public.mensagens m
     where m.criado_em >= recebido_em - interval '30 minutes'
       and prisma_private.normalizar_contato(m.contato) = chave;
  else
    select count(*) filter (where a.criado_em >= recebido_em - interval '10 minutes'),
           coalesce(bool_or(
             a.nota = new.nota
             and prisma_private.normalizar_texto(a.comentario) = prisma_private.normalizar_texto(new.comentario)
           ), false)
      into recentes, repetido
      from public.avaliacoes a
     where a.criado_em >= recebido_em - interval '30 minutes'
       and prisma_private.normalizar_texto(a.nome) = chave;
  end if;

  if recentes >= 3 or repetido then
    raise sqlstate 'PT429' using message = 'Envio repetido ou limite de envios atingido.';
  end if;
  return new;
end;
$$;

revoke all on function prisma_private.normalizar_texto(text) from public, anon, authenticated;
revoke all on function prisma_private.normalizar_contato(text) from public, anon, authenticated;
revoke all on function prisma_private.limitar_formularios() from public, anon, authenticated;

create trigger limitar_mensagens_prisma
before insert on public.mensagens
for each row execute function prisma_private.limitar_formularios();

create trigger limitar_avaliacoes_prisma
before insert on public.avaliacoes
for each row execute function prisma_private.limitar_formularios();

-- Preserve published reviews for both roles and full moderation for administrators.
alter policy "Publico consulta avaliacoes aprovadas"
on public.avaliacoes to anon;

alter policy "Administradores consultam todas avaliacoes"
on public.avaliacoes to authenticated
using (aprovado = true or exists (
  select 1 from public.admins where user_id = (select auth.uid())
));
