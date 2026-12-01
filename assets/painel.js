const db=window.supabase.createClient('https://modmykuoqzdqbbazfmrw.supabase.co','sb_publishable_cSwOhR7F5dgRVnIyU4Rg4w_Jkz04dOE');
const $=id=>document.getElementById(id);let reviews=[], clients=[], projects=[], receivables=[], expenses=[], messages=[], notifications=[], prismaSettings={};
const labels={dashboard:['Visão geral','Resumo da operação da Prisma.'],clientes:['Clientes','Cadastro e relacionamento com clientes.'],projetos:['Projetos','Acompanhamento de etapas e entregas.'],financeiro:['Financeiro','Controle de valores e recebimentos.'],despesas:['Despesas','Controle de custos e pagamentos da Prisma.'],avaliacoes:['Avaliações','Moderação dos depoimentos enviados pelo site.'],mensagens:['Mensagens','Contatos e solicitações recebidas.'],notificacoes:['Notificações','Avisos e atualizações do sistema.'],configuracoes:['Configurações','Preferências e dados administrativos.']};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadReviews(){const {data,error}=await db.from('avaliacoes').select('id,nome,nota,comentario,criado_em,aprovado').order('criado_em',{ascending:false});if(error)throw error;reviews=data||[];$('pending').textContent=reviews.filter(r=>!r.aprovado).length;}
async function loadClients(){const {data,error}=await db.from('clientes').select('id,nome,email,telefone,empresa,servico_interesse,status,observacoes,criado_em,atualizado_em').order('criado_em',{ascending:false});if(error)throw error;clients=data||[];}
async function loadProjects(){const {data,error}=await db.from('projetos').select('id,cliente_id,nome,descricao,servico,valor,data_inicio,prazo_entrega,status,observacoes,criado_em,atualizado_em,clientes(nome)').order('criado_em',{ascending:false});if(error)throw error;projects=data||[];}
async function loadReceivables(){const {data,error}=await db.from('recebimentos').select('id,projeto_id,descricao,valor,vencimento,data_pagamento,status,forma_pagamento,observacoes,criado_em,atualizado_em,projetos(nome,clientes(nome))').order('vencimento',{ascending:true,nullsFirst:false}).order('criado_em',{ascending:false});if(error)throw error;receivables=data||[];}
async function loadExpenses(){const {data,error}=await db.from('despesas').select('id,projeto_id,descricao,categoria,valor,vencimento,data_pagamento,status,forma_pagamento,observacoes,criado_em,atualizado_em,projetos(nome,clientes(nome))').order('vencimento',{ascending:true,nullsFirst:false}).order('criado_em',{ascending:false});if(error)throw error;expenses=data||[];}
async function loadMessages(){const {data,error}=await db.from('mensagens').select('id,nome,negocio,servico,contato,detalhes,status,criado_em,atualizado_em').order('criado_em',{ascending:false});if(error)throw error;messages=data||[];const badge=$('messages-badge');if(badge)badge.textContent=messages.filter(m=>m.status==='nova').length;}
async function loadNotifications(){const {data,error}=await db.from('notificacoes').select('id,titulo,descricao,tipo,referencia_id,lida,criado_em').order('criado_em',{ascending:false}).limit(100);if(error)throw error;notifications=data||[];const badge=$('notifications-badge');if(badge)badge.textContent=notifications.filter(n=>!n.lida).length;}
async function loadPrismaSettings(){const {data,error}=await db.from('configuracoes_prisma').select('id,nome_empresa,email_contato,whatsapp,mensagem_rodape,notificacoes_ativas').eq('id',1).maybeSingle();if(error)throw error;prismaSettings=data||{id:1,nome_empresa:'Prisma Desenvolvimento',email_contato:'equipe.prismadev@gmail.com',whatsapp:'554198883968',mensagem_rodape:'',notificacoes_ativas:true};}

function clientsView(){
 const rows=clients.length?'<div class="tablewrap"><table><thead><tr><th>Nome</th><th>Contato</th><th>Empresa</th><th>Interesse</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+clients.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(c.email||'—')+'<br>'+esc(c.telefone||'')+'</td><td>'+esc(c.empresa||'—')+'</td><td>'+esc(c.servico_interesse||'—')+'</td><td><span class="status '+(c.status==='ativo'?'ok':'')+'">'+(c.status==='lead'?'Lead':c.status==='ativo'?'Ativo':'Inativo')+'</span></td><td><div class="actions"><button class="btn" data-client-edit="'+c.id+'">Editar</button><button class="btn danger" data-client-delete="'+c.id+'">Excluir</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Nenhum cliente cadastrado ainda.</div>';
 return '<section class="panel"><h2 id="client-form-title">Cadastrar cliente</h2><form id="client-form"><input type="hidden" name="id" id="client-id"><div class="form-layout"><div class="field"><label for="client-name">Nome *</label><input id="client-name" name="nome" maxlength="120" required></div><div class="field"><label for="client-email">E-mail</label><input id="client-email" name="email" type="email" maxlength="180"></div><div class="field"><label for="client-phone">Telefone / WhatsApp</label><input id="client-phone" name="telefone" maxlength="40"></div><div class="field"><label for="client-company">Empresa</label><input id="client-company" name="empresa" maxlength="140"></div><div class="field"><label for="client-service">Serviço de interesse</label><input id="client-service" name="servico_interesse" maxlength="160"></div><div class="field"><label for="client-status">Situação</label><select id="client-status" name="status"><option value="lead">Lead</option><option value="ativo">Cliente ativo</option><option value="inativo">Inativo</option></select></div></div><div class="field"><label for="client-notes">Observações</label><textarea id="client-notes" name="observacoes" maxlength="2000" rows="3"></textarea></div><div class="actions"><button class="btn primary" type="submit" id="client-save">Salvar cliente</button><button class="btn" type="button" id="client-cancel" style="display:none">Cancelar edição</button><span id="client-error" role="status" class="error"></span></div></form></section><section class="panel"><div class="heading"><h2>Clientes cadastrados ('+clients.length+')</h2><button id="clients-refresh" class="btn">Atualizar</button></div>'+rows+'</section>';
}
function resetClientForm(){const form=$('client-form');if(!form)return;form.reset();$('client-id').value='';$('client-form-title').textContent='Cadastrar cliente';$('client-cancel').style.display='none';}

function projectStatusLabel(status){return ({orcamento:'Orçamento',aguardando_aprovacao:'Aguardando aprovação',em_andamento:'Em andamento',concluido:'Concluído',cancelado:'Cancelado'})[status]||status;}
function money(value){return Number(value||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
function dateLabel(value){return value?new Date(value+'T12:00:00').toLocaleDateString('pt-BR'):'—';}
function projectsView(){
 const options=clients.map(c=>'<option value="'+c.id+'">'+esc(c.nome)+(c.empresa?' — '+esc(c.empresa):'')+'</option>').join('');
 const rows=projects.length?'<div class="tablewrap"><table><thead><tr><th>Projeto</th><th>Cliente</th><th>Serviço</th><th>Valor</th><th>Prazo</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+projects.map(p=>'<tr><td><b>'+esc(p.nome)+'</b></td><td>'+esc(p.clientes?.nome||'Cliente não encontrado')+'</td><td>'+esc(p.servico||'—')+'</td><td>'+money(p.valor)+'</td><td>'+dateLabel(p.prazo_entrega)+'</td><td><span class="status '+(p.status==='concluido'?'ok':'')+'">'+projectStatusLabel(p.status)+'</span></td><td><div class="actions"><button class="btn" data-project-edit="'+p.id+'">Editar</button><button class="btn danger" data-project-delete="'+p.id+'">Excluir</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Nenhum projeto cadastrado ainda. Use o formulário para adicionar o primeiro.</div>';
 return '<section class="panel"><h2 id="project-form-title">Cadastrar projeto</h2>'+(clients.length?'':'<div class="notice">Cadastre pelo menos um cliente antes de criar um projeto.</div>')+'<form id="project-form"><input type="hidden" name="id" id="project-id"><div class="form-layout"><div class="field"><label for="project-name">Nome do projeto *</label><input id="project-name" name="nome" maxlength="160" required></div><div class="field"><label for="project-client">Cliente *</label><select id="project-client" name="cliente_id" required><option value="">Selecione um cliente</option>'+options+'</select></div><div class="field"><label for="project-service">Serviço contratado</label><input id="project-service" name="servico" maxlength="160"></div><div class="field"><label for="project-value">Valor combinado (R$)</label><input id="project-value" name="valor" type="number" min="0" step="0.01" value="0"></div><div class="field"><label for="project-start">Data de início</label><input id="project-start" name="data_inicio" type="date"></div><div class="field"><label for="project-deadline">Prazo de entrega</label><input id="project-deadline" name="prazo_entrega" type="date"></div><div class="field"><label for="project-status">Status</label><select id="project-status" name="status"><option value="orcamento">Orçamento</option><option value="aguardando_aprovacao">Aguardando aprovação</option><option value="em_andamento">Em andamento</option><option value="concluido">Concluído</option><option value="cancelado">Cancelado</option></select></div></div><div class="field"><label for="project-description">Descrição</label><textarea id="project-description" name="descricao" maxlength="2000" rows="3"></textarea></div><div class="field"><label for="project-notes">Observações internas</label><textarea id="project-notes" name="observacoes" maxlength="2000" rows="2"></textarea></div><div class="actions"><button class="btn primary" type="submit" id="project-save" '+(clients.length?'':'disabled')+'>Salvar projeto</button><button class="btn" type="button" id="project-cancel" style="display:none">Cancelar edição</button><span id="project-error" role="status" class="error"></span></div></form></section><section class="panel"><div class="heading"><h2>Projetos cadastrados ('+projects.length+')</h2><button id="projects-refresh" class="btn">Atualizar</button></div>'+rows+'</section>';
}
function resetProjectForm(){const form=$('project-form');if(!form)return;form.reset();$('project-id').value='';$('project-value').value='0';$('project-form-title').textContent='Cadastrar projeto';$('project-cancel').style.display='none';$('project-save').textContent='Salvar projeto';}
function financeStatusLabel(status){return ({pendente:'Pendente',recebido:'Recebido',cancelado:'Cancelado'})[status]||status;}
function localToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function financeView(){
 const today=localToday();
 const received=receivables.filter(r=>r.status==='recebido').reduce((sum,r)=>sum+Number(r.valor||0),0);
 const pending=receivables.filter(r=>r.status==='pendente').reduce((sum,r)=>sum+Number(r.valor||0),0);
 const overdue=receivables.filter(r=>r.status==='pendente'&&r.vencimento&&r.vencimento<today).reduce((sum,r)=>sum+Number(r.valor||0),0);
 const options=projects.map(p=>'<option value="'+p.id+'">'+esc(p.nome)+' — '+esc(p.clientes?.nome||'Cliente')+'</option>').join('');
 const rows=receivables.length?'<div class="tablewrap"><table><thead><tr><th>Lançamento</th><th>Projeto / Cliente</th><th>Valor</th><th>Vencimento</th><th>Status</th><th>Pagamento</th><th>Ações</th></tr></thead><tbody>'+receivables.map(r=>'<tr><td><b>'+esc(r.descricao)+'</b></td><td>'+esc(r.projetos?.nome||'Projeto não encontrado')+'<br><span class="muted">'+esc(r.projetos?.clientes?.nome||'')+'</span></td><td>'+money(r.valor)+'</td><td>'+dateLabel(r.vencimento)+'</td><td><span class="status '+(r.status==='recebido'?'ok':'')+'">'+financeStatusLabel(r.status)+'</span></td><td>'+esc(r.forma_pagamento||'—')+(r.data_pagamento?'<br><span class="muted">'+dateLabel(r.data_pagamento)+'</span>':'')+'</td><td><div class="actions"><button class="btn" data-finance-edit="'+r.id+'">Editar</button><button class="btn danger" data-finance-delete="'+r.id+'">Excluir</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Nenhum recebimento cadastrado. Adicione a primeira parcela ou cobrança.</div>';
 return '<div class="notice">Este módulo controla recebimentos por projeto. Você pode cadastrar várias parcelas para o mesmo projeto. O módulo Despesas permite acompanhar os custos e pagamentos da operação.</div><div class="stats"><article class="stat"><span>Total recebido</span><strong>'+money(received)+'</strong></article><article class="stat"><span>A receber</span><strong>'+money(pending)+'</strong></article><article class="stat"><span>Em atraso</span><strong>'+money(overdue)+'</strong></article><article class="stat"><span>Lançamentos</span><strong>'+receivables.length+'</strong></article></div><section class="panel"><h2 id="finance-form-title">Registrar recebimento</h2>'+(projects.length?'':'<div class="notice">Cadastre um projeto antes de registrar recebimentos.</div>')+'<form id="finance-form"><input type="hidden" name="id" id="finance-id"><div class="form-layout"><div class="field"><label for="finance-description">Descrição / parcela *</label><input id="finance-description" name="descricao" maxlength="160" placeholder="Ex.: Entrada do projeto" required></div><div class="field"><label for="finance-project">Projeto *</label><select id="finance-project" name="projeto_id" required><option value="">Selecione um projeto</option>'+options+'</select></div><div class="field"><label for="finance-value">Valor (R$) *</label><input id="finance-value" name="valor" type="number" min="0.01" step="0.01" required></div><div class="field"><label for="finance-due">Data de vencimento</label><input id="finance-due" name="vencimento" type="date"></div><div class="field"><label for="finance-status">Situação</label><select id="finance-status" name="status"><option value="pendente">Pendente</option><option value="recebido">Recebido</option><option value="cancelado">Cancelado</option></select></div><div class="field"><label for="finance-paid">Data do recebimento</label><input id="finance-paid" name="data_pagamento" type="date"></div><div class="field"><label for="finance-method">Forma de pagamento</label><select id="finance-method" name="forma_pagamento"><option value="">Não informado</option><option>Pix</option><option>Transferência</option><option>Cartão</option><option>Boleto</option><option>Dinheiro</option><option>Outro</option></select></div></div><div class="field"><label for="finance-notes">Observações</label><textarea id="finance-notes" name="observacoes" maxlength="2000" rows="2"></textarea></div><div class="actions"><button class="btn primary" type="submit" id="finance-save" '+(projects.length?'':'disabled')+'>Salvar recebimento</button><button class="btn" type="button" id="finance-cancel" style="display:none">Cancelar edição</button><span id="finance-error" role="status" class="error"></span></div></form></section><section class="panel"><div class="heading"><h2>Recebimentos registrados ('+receivables.length+')</h2><button id="finance-refresh" class="btn">Atualizar</button></div>'+rows+'</section>';
}
function resetFinanceForm(){const form=$('finance-form');if(!form)return;form.reset();$('finance-id').value='';$('finance-form-title').textContent='Registrar recebimento';$('finance-cancel').style.display='none';$('finance-save').textContent='Salvar recebimento';}
function expenseStatusLabel(status){return ({pendente:'Pendente',pago:'Pago',cancelado:'Cancelado'})[status]||status;}
function expenseCategoryLabel(category){return ({ferramentas:'Ferramentas',software:'Softwares e assinaturas',marketing:'Marketing',servicos:'Serviços terceirizados',impostos:'Impostos e taxas',infraestrutura:'Infraestrutura',transporte:'Transporte',outros:'Outros'})[category]||category;}
function messageContactAction(contact){
 const value=contact.trim();
 if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
  return '<a class="btn" href="mailto:'+encodeURIComponent(value)+'">E-mail</a>';
 }
 if (!/^\+?[0-9().\s-]+$/.test(value)) return '';
 let number=value.replace(/\D/g,'');
 if (!value.startsWith('+')&&(number.length===10||number.length===11))number='55'+number;
 if (number.length<10||number.length>15)return '';
 return '<a class="btn" href="https://wa.me/'+number+'" target="_blank" rel="noopener">WhatsApp</a>';
}
function messagesView(){const rows=messages.length?'<div class="tablewrap"><table><thead><tr><th>Recebida</th><th>Contato</th><th>Negócio / Serviço</th><th>Mensagem</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+messages.map(m=>'<tr><td>'+dateLabel((m.criado_em||'').slice(0,10))+'</td><td><b>'+esc(m.nome)+'</b><br>'+esc(m.contato)+'</td><td>'+esc(m.negocio)+'<br><span class="muted">'+esc(m.servico)+'</span></td><td>'+esc(m.detalhes||'Sem detalhes')+'</td><td><select aria-label="Status da solicitação" data-message-status="'+m.id+'"><option value="nova" '+(m.status==='nova'?'selected':'')+'>Nova</option><option value="em_atendimento" '+(m.status==='em_atendimento'?'selected':'')+'>Em atendimento</option><option value="respondida" '+(m.status==='respondida'?'selected':'')+'>Respondida</option><option value="arquivada" '+(m.status==='arquivada'?'selected':'')+'>Arquivada</option></select></td><td><div class="actions">'+messageContactAction(m.contato)+'<button class="btn danger" data-message-delete="'+m.id+'">Excluir</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Nenhuma mensagem recebida ainda. Os pedidos enviados pelo formulário do site aparecerão aqui.</div>';return '<section class="panel"><div class="heading"><h2>Solicitações recebidas ('+messages.length+')</h2><button id="messages-refresh" class="btn">Atualizar</button></div><div class="stats"><article class="stat"><span>Novas</span><strong>'+messages.filter(m=>m.status==='nova').length+'</strong></article><article class="stat"><span>Em atendimento</span><strong>'+messages.filter(m=>m.status==='em_atendimento').length+'</strong></article><article class="stat"><span>Respondidas</span><strong>'+messages.filter(m=>m.status==='respondida').length+'</strong></article><article class="stat"><span>Arquivadas</span><strong>'+messages.filter(m=>m.status==='arquivada').length+'</strong></article></div>'+rows+'</section>';}
function notificationsView(){const rows=notifications.length?notifications.map(n=>'<article class="module" style="margin-bottom:9px;opacity:'+(n.lida?'.68':'1')+'"><div class="actions" style="justify-content:space-between"><b>'+esc(n.titulo)+'</b><span class="status '+(!n.lida?'ok':'')+'">'+(n.lida?'Lida':'Nova')+'</span></div><p>'+esc(n.descricao)+'</p><p class="muted">'+new Date(n.criado_em).toLocaleString('pt-BR')+'</p>'+(!n.lida?'<button class="btn" data-notification-read="'+n.id+'">Marcar como lida</button>':'')+'</article>').join(''):'<div class="empty">Nenhuma notificação por enquanto.</div>';return '<section class="panel"><div class="heading"><h2>Central de notificações</h2><div class="actions"><button id="notifications-read-all" class="btn">Marcar todas como lidas</button><button id="notifications-refresh" class="btn">Atualizar</button></div></div><p class="muted">Avisos automáticos de novos pedidos, avaliações, clientes, projetos, recebimentos e despesas.</p>'+rows+'</section>';}
function settingsView(){return '<section class="panel"><h2>Dados da Prisma</h2><form id="settings-form"><div class="form-layout"><div class="field"><label for="settings-nome-empresa">Nome da empresa</label><input id="settings-nome-empresa" name="nome_empresa" maxlength="120" required value="'+esc(prismaSettings.nome_empresa||'')+'"></div><div class="field"><label for="settings-email-contato">E-mail de contato</label><input id="settings-email-contato" name="email_contato" type="email" maxlength="180" value="'+esc(prismaSettings.email_contato||'')+'"></div><div class="field"><label for="settings-whatsapp">WhatsApp (somente números com DDI)</label><input id="settings-whatsapp" name="whatsapp" maxlength="20" value="'+esc(prismaSettings.whatsapp||'')+'"></div><div class="field"><label for="settings-mensagem-rodape">Mensagem de rodapé</label><input id="settings-mensagem-rodape" name="mensagem_rodape" maxlength="180" value="'+esc(prismaSettings.mensagem_rodape||'')+'"></div></div><div class="field"><label><input type="checkbox" name="notificacoes_ativas" style="width:auto;margin-right:8px" '+(prismaSettings.notificacoes_ativas?'checked':'')+'> Ativar notificações automáticas no painel</label></div><div class="actions"><button class="btn primary" id="settings-save" type="submit">Salvar configurações</button><span id="settings-status" class="error"></span></div></form></section><section class="panel"><h2>Segurança e acesso</h2><p class="muted">O acesso ao painel continua protegido pelo login do Supabase e pela autorização de administrador no banco de dados. A senha não é exibida nem armazenada nesta tela.</p><p><b>Conta conectada:</b> '+esc($('who').textContent)+'</p></section>';}
function cashflowDashboard(){const paidIn=receivables.filter(x=>x.status==='recebido').reduce((s,x)=>s+Number(x.valor||0),0);const dueIn=receivables.filter(x=>x.status==='pendente').reduce((s,x)=>s+Number(x.valor||0),0);const paidOut=expenses.filter(x=>x.status==='pago').reduce((s,x)=>s+Number(x.valor||0),0);const dueOut=expenses.filter(x=>x.status==='pendente').reduce((s,x)=>s+Number(x.valor||0),0);const net=paidIn-paidOut;const months=[];for(let n=5;n>=0;n--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');const label=d.toLocaleDateString('pt-BR',{month:'short'});const inc=receivables.filter(x=>x.status==='recebido'&&x.data_pagamento?.slice(0,7)===key).reduce((s,x)=>s+Number(x.valor||0),0);const out=expenses.filter(x=>x.status==='pago'&&x.data_pagamento?.slice(0,7)===key).reduce((s,x)=>s+Number(x.valor||0),0);months.push({label,inc,out});}const max=Math.max(1,...months.flatMap(x=>[x.inc,x.out]));return '<div class="stats"><article class="stat"><span>Total recebido</span><strong>'+money(paidIn)+'</strong></article><article class="stat"><span>Despesas pagas</span><strong>'+money(paidOut)+'</strong></article><article class="stat"><span>Saldo líquido realizado</span><strong class="'+(net>=0?'good':'danger')+'">'+money(net)+'</strong></article><article class="stat"><span>Saldo previsto (pendências)</span><strong>'+money(net+dueIn-dueOut)+'</strong></article></div><section class="panel"><h2>Fluxo financeiro — últimos 6 meses</h2><div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;align-items:end;height:190px">'+months.map(m=>'<div style="display:flex;flex-direction:column;justify-content:end;align-items:center;height:100%;gap:6px"><div style="display:flex;align-items:end;gap:4px;height:145px;width:100%;justify-content:center"><div title="Recebido: '+money(m.inc)+'" style="width:13px;height:'+Math.max(3,m.inc/max*130)+'px;background:#80d6a3;border-radius:4px 4px 0 0"></div><div title="Despesas: '+money(m.out)+'" style="width:13px;height:'+Math.max(3,m.out/max*130)+'px;background:#c5a7ff;border-radius:4px 4px 0 0"></div></div><small class="muted">'+m.label+'</small></div>').join('')+'</div><p class="muted">Verde: recebimentos. Roxo: despesas. O saldo considera somente valores marcados como recebidos/pagos.</p><p><b>A receber:</b> '+money(dueIn)+'　<b>A pagar:</b> '+money(dueOut)+'</p></section>';}

function expensesView(){const today=localToday();const paid=expenses.filter(x=>x.status==='pago').reduce((s,x)=>s+Number(x.valor||0),0);const pending=expenses.filter(x=>x.status==='pendente').reduce((s,x)=>s+Number(x.valor||0),0);const overdue=expenses.filter(x=>x.status==='pendente'&&x.vencimento&&x.vencimento<today).reduce((s,x)=>s+Number(x.valor||0),0);const options=projects.map(p=>'<option value="'+p.id+'">'+esc(p.nome)+' — '+esc(p.clientes?.nome||'Cliente')+'</option>').join('');const rows=expenses.length?'<div class="tablewrap"><table><thead><tr><th>Despesa</th><th>Categoria</th><th>Projeto</th><th>Valor</th><th>Vencimento</th><th>Status</th><th>Pagamento</th><th>Ações</th></tr></thead><tbody>'+expenses.map(x=>'<tr><td><b>'+esc(x.descricao)+'</b></td><td>'+expenseCategoryLabel(x.categoria)+'</td><td>'+esc(x.projetos?.nome||'—')+'</td><td>'+money(x.valor)+'</td><td>'+dateLabel(x.vencimento)+'</td><td><span class="status '+(x.status==='pago'?'ok':'')+'">'+expenseStatusLabel(x.status)+'</span></td><td>'+esc(x.forma_pagamento||'—')+(x.data_pagamento?'<br><span class="muted">'+dateLabel(x.data_pagamento)+'</span>':'')+'</td><td><div class="actions"><button class="btn" data-expense-edit="'+x.id+'">Editar</button><button class="btn danger" data-expense-delete="'+x.id+'">Excluir</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Nenhuma despesa cadastrada. Adicione custos e pagamentos da Prisma.</div>';return '<div class="notice">Registre custos da operação, como ferramentas, assinaturas, divulgação e serviços. Vincular a um projeto é opcional.</div><div class="stats"><article class="stat"><span>Total pago</span><strong>'+money(paid)+'</strong></article><article class="stat"><span>A pagar</span><strong>'+money(pending)+'</strong></article><article class="stat"><span>Em atraso</span><strong>'+money(overdue)+'</strong></article><article class="stat"><span>Lançamentos</span><strong>'+expenses.length+'</strong></article></div><section class="panel"><h2 id="expense-form-title">Registrar despesa</h2><form id="expense-form"><input type="hidden" name="id" id="expense-id"><div class="form-layout"><div class="field"><label for="expense-description">Descrição *</label><input id="expense-description" name="descricao" maxlength="160" placeholder="Ex.: Assinatura de ferramenta" required></div><div class="field"><label for="expense-category">Categoria *</label><select id="expense-category" name="categoria"><option value="outros">Outros</option><option value="ferramentas">Ferramentas</option><option value="software">Softwares e assinaturas</option><option value="marketing">Marketing</option><option value="servicos">Serviços terceirizados</option><option value="impostos">Impostos e taxas</option><option value="infraestrutura">Infraestrutura</option><option value="transporte">Transporte</option></select></div><div class="field"><label for="expense-project">Projeto relacionado (opcional)</label><select id="expense-project" name="projeto_id"><option value="">Despesa geral da Prisma</option>'+options+'</select></div><div class="field"><label for="expense-value">Valor (R$) *</label><input id="expense-value" name="valor" type="number" min="0.01" step="0.01" required></div><div class="field"><label for="expense-due">Vencimento</label><input id="expense-due" name="vencimento" type="date"></div><div class="field"><label for="expense-status">Situação</label><select id="expense-status" name="status"><option value="pendente">Pendente</option><option value="pago">Pago</option><option value="cancelado">Cancelado</option></select></div><div class="field"><label for="expense-paid">Data do pagamento</label><input id="expense-paid" name="data_pagamento" type="date"></div><div class="field"><label for="expense-method">Forma de pagamento</label><select id="expense-method" name="forma_pagamento"><option value="">Não informado</option><option>Pix</option><option>Transferência</option><option>Cartão</option><option>Boleto</option><option>Dinheiro</option><option>Outro</option></select></div></div><div class="field"><label for="expense-notes">Observações</label><textarea id="expense-notes" name="observacoes" maxlength="2000" rows="2"></textarea></div><div class="actions"><button class="btn primary" type="submit" id="expense-save">Salvar despesa</button><button class="btn" type="button" id="expense-cancel" style="display:none">Cancelar edição</button><span id="expense-error" role="status" class="error"></span></div></form></section><section class="panel"><div class="heading"><h2>Despesas registradas ('+expenses.length+')</h2><button id="expenses-refresh" class="btn">Atualizar</button></div>'+rows+'</section>';}
function resetExpenseForm(){const form=$('expense-form');if(!form)return;form.reset();$('expense-id').value='';$('expense-form-title').textContent='Registrar despesa';$('expense-cancel').style.display='none';$('expense-save').textContent='Salvar despesa';}

function stats(){let pub=reviews.filter(r=>r.aprovado),avg=pub.length?(pub.reduce((s,r)=>s+Number(r.nota||0),0)/pub.length).toFixed(1):'—';return '<div class="stats">'+[['Avaliações recebidas',reviews.length],['Pendentes',reviews.filter(r=>!r.aprovado).length],['Publicadas',pub.length],['Nota média',avg]].map(x=>'<article class="stat"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></article>').join('')+'</div>';}
function table(rows){if(!rows.length)return '<div class="empty">Nenhuma avaliação encontrada.</div>';return '<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Nota</th><th>Comentário</th><th>Data</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><b>'+esc(r.nome)+'</b></td><td class="stars">'+('★'.repeat(Math.max(0,Math.min(5,Number(r.nota)||0))))+'</td><td>'+esc(r.comentario)+'</td><td>'+ (r.criado_em?new Date(r.criado_em).toLocaleDateString('pt-BR'):'—')+'</td><td><span class="status '+(r.aprovado?'ok':'')+'">'+(r.aprovado?'Publicada':'Pendente')+'</span></td><td><div class="actions">'+(!r.aprovado?'<button class="btn good" data-act="approve" data-id="'+r.id+'">Aprovar</button>':'<button class="btn" data-act="hide" data-id="'+r.id+'">Ocultar</button>')+'<button class="btn danger" data-act="delete" data-id="'+r.id+'">Excluir</button></div></td></tr>').join('')+'</tbody></table></div>';}
function render(key){let [title,desc]=labels[key];$('crumb').textContent=title;$('nav').querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===key));let body='';
if(key==='dashboard'){body=cashflowDashboard()+stats()+'<section class="panel"><h2>Últimas avaliações recebidas</h2>'+table(reviews.slice(0,5))+'</section><section class="panel"><h2>Módulos do sistema</h2><div class="modules">'+[['Clientes','Cadastro e histórico de atendimento.'],['Projetos','Etapas, status e prazos.'],['Financeiro','Recebimentos e cobranças.'],['Despesas','Custos e pagamentos da operação.'],['Mensagens','Solicitações e contatos.'],['Notificações','Avisos e atualizações.'],['Configurações','Preferências administrativas.']].map(x=>'<article class="module"><b>'+x[0]+'</b><p>'+x[1]+'</p></article>').join('')+'</div></section>';}
else if(key==='clientes'){body='<div class="stats"><article class="stat"><span>Total de registros</span><strong>'+clients.length+'</strong></article><article class="stat"><span>Leads</span><strong>'+clients.filter(c=>c.status==='lead').length+'</strong></article><article class="stat"><span>Ativos</span><strong>'+clients.filter(c=>c.status==='ativo').length+'</strong></article><article class="stat"><span>Inativos</span><strong>'+clients.filter(c=>c.status==='inativo').length+'</strong></article></div>'+clientsView();}
else if(key==='projetos'){body='<div class="stats"><article class="stat"><span>Total de projetos</span><strong>'+projects.length+'</strong></article><article class="stat"><span>Em andamento</span><strong>'+projects.filter(p=>p.status==='em_andamento').length+'</strong></article><article class="stat"><span>Orçamentos</span><strong>'+projects.filter(p=>p.status==='orcamento').length+'</strong></article><article class="stat"><span>Concluídos</span><strong>'+projects.filter(p=>p.status==='concluido').length+'</strong></article></div>'+projectsView();}
else if(key==='financeiro'){body=financeView();}
else if(key==='despesas'){body=expensesView();}
else if(key==='mensagens'){body=messagesView();}
else if(key==='notificacoes'){body=notificationsView();}
else if(key==='configuracoes'){body=settingsView();}
else if(key==='avaliacoes'){body='<div class="notice">Somente avaliações aprovadas aparecem no site público. Ações de moderação são protegidas pelas políticas RLS configuradas no Supabase.</div>'+stats()+'<section class="panel"><div class="heading"><h2>Todas as avaliações</h2><button id="refresh" class="btn">Atualizar</button></div><div class="actions" style="margin-bottom:14px"><button class="btn" data-filter="all">Todas</button><button class="btn" data-filter="pending">Pendentes</button><button class="btn" data-filter="approved">Publicadas</button></div><div id="review-table">'+table(reviews)+'</div></section>';}
else{body='<section class="panel"><h2>'+title+'</h2><p class="muted">A estrutura deste módulo está preparada na navegação do painel. A conexão com dados será ativada depois de definir as tabelas, campos e permissões específicas no Supabase, mantendo os dados dos clientes protegidos.</p><span class="status">Estrutura inicial</span></section>';}
$('view').innerHTML='<div class="heading"><div><h1 tabindex="-1">'+title+'</h1><p>'+desc+'</p></div></div>'+body;}
async function refresh(){
 await Promise.all([loadReviews(),loadClients(),loadProjects(),loadReceivables(),loadExpenses(),loadMessages(),loadNotifications(),loadPrismaSettings()]);
 if (!$('app').classList.contains('hidden')) render($('nav').querySelector('.active')?.dataset.page||'dashboard');
}
let adminRealtime=null;
function subscribeAdminRealtime(){if(adminRealtime)db.removeChannel(adminRealtime);adminRealtime=db.channel('prisma-admin-live').on('postgres_changes',{event:'*',schema:'public',table:'notificacoes'},async()=>{try{await loadNotifications();if($('nav').querySelector('.active')?.dataset.page==='notificacoes')render('notificacoes');}catch(e){console.error(e);}}).on('postgres_changes',{event:'*',schema:'public',table:'mensagens'},async()=>{try{await loadMessages();if($('nav').querySelector('.active')?.dataset.page==='mensagens')render('mensagens');}catch(e){console.error(e);}}).subscribe();}

async function moderate(id,approved,remove,button){if(!id){alert('Não foi possível identificar esta avaliação. Atualize a página e tente novamente.');return;}const question=remove?'Excluir definitivamente esta avaliação?':approved?'Aprovar e publicar esta avaliação?':'Retirar esta avaliação do site?';if(!window.confirm(question))return;if(button){button.disabled=true;button.textContent='Processando...';}try{let result;if(remove){result=await db.from('avaliacoes').delete().eq('id',id).select('id').maybeSingle();}else{result=await db.from('avaliacoes').update({aprovado:approved}).eq('id',id).select('id,aprovado').maybeSingle();}if(result.error)throw result.error;if(!result.data){throw new Error('Nenhuma avaliação foi alterada. Verifique se ela ainda existe e se sua sessão continua ativa.');}await refresh();}catch(error){alert('Não foi possível concluir a ação: '+(error?.message||'erro desconhecido'));if(button){button.disabled=false;button.textContent=remove?'Excluir':approved?'Aprovar':'Ocultar';}}}
$('login-form').addEventListener('submit',async event=>{
 event.preventDefault();
 const form=event.currentTarget;
 const button=form.querySelector('button[type="submit"]');
 if(button.disabled)return;
 button.disabled=true;
 $('login-error').textContent='';
 try {
  const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
  if(error)throw error;
  $('password').value='';
  await init();
 } catch {
  $('login-error').textContent='Falha no acesso. Confira e-mail e senha e tente novamente.';
 } finally {
  button.disabled=false;
 }
});
async function logout(){
 const {error}=await db.auth.signOut({scope:'local'});
 if(error){alert('Não foi possível encerrar a sessão. Tente novamente.');return;}
 closePanel();
 $('login-form').reset();
 $('email').focus();
}
$('logout').onclick=logout;
$('mfa-logout').onclick=logout;
$('nav').onclick=e=>{let b=e.target.closest('[data-page]');if(b){render(b.dataset.page);setMenu(false,false);$('view').querySelector('h1')?.focus();}};
document.addEventListener('click',async e=>{
 const edit=e.target.closest('#view [data-client-edit]');
 if(edit){const c=clients.find(x=>x.id===edit.dataset.clientEdit);if(!c)return;$('client-id').value=c.id;$('client-name').value=c.nome||'';$('client-email').value=c.email||'';$('client-phone').value=c.telefone||'';$('client-company').value=c.empresa||'';$('client-service').value=c.servico_interesse||'';$('client-status').value=c.status||'lead';$('client-notes').value=c.observacoes||'';$('client-form-title').textContent='Editar cliente';$('client-cancel').style.display='inline-block';$('client-name').focus();return;}
 const del=e.target.closest('#view [data-client-delete]');
 if(del){const c=clients.find(x=>x.id===del.dataset.clientDelete);if(!c||!confirm('Excluir o cadastro de '+c.nome+'?'))return;const {error}=await db.from('clientes').delete().eq('id',c.id);if(error){alert('Não foi possível excluir: '+error.message);return;}await refresh();return;}
 if(e.target.closest('#view #client-cancel')){resetClientForm();return;}
 if(e.target.closest('#view #clients-refresh')){try{await loadClients();render('clientes');}catch(error){alert('Erro ao atualizar clientes: '+error.message);}return;}
 const a=e.target.closest('#view [data-act]');if(a){e.preventDefault();e.stopPropagation();await moderate(a.dataset.id,a.dataset.act==='approve',a.dataset.act==='delete',a);return;}const f=e.target.closest('#view [data-filter]');if(f){const k=f.dataset.filter;const rows=k==='pending'?reviews.filter(r=>!r.aprovado):k==='approved'?reviews.filter(r=>r.aprovado):reviews;$('review-table').innerHTML=table(rows);return;}if(e.target.closest('#view #refresh')){e.preventDefault();try{await refresh();}catch(error){alert('Erro ao atualizar: '+error.message);}}});
function setMenu(open,restoreFocus=true){
 $('side').classList.toggle('open',open);
 $('menu').setAttribute('aria-expanded',String(open));
 if(open)$('nav').querySelector('.active')?.focus();
 else if(restoreFocus)$('menu').focus();
}
$('menu').onclick=()=>setMenu(!$('side').classList.contains('open'));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&$('side').classList.contains('open'))setMenu(false);
});
document.addEventListener('change',async e=>{const status=e.target.closest('#view [data-message-status]');if(!status)return;status.disabled=true;try{const {data,error}=await db.from('mensagens').update({status:status.value,atualizado_em:new Date().toISOString()}).eq('id',status.dataset.messageStatus).select('id').maybeSingle();if(error||!data)throw error||new Error('A mensagem não foi alterada.');await loadMessages();if($('nav').querySelector('.active')?.dataset.page==='mensagens')render('mensagens');}catch(error){status.value=messages.find(message=>message.id===status.dataset.messageStatus)?.status||status.value;alert('Não foi possível atualizar: '+error.message);}finally{status.disabled=false;}});
document.addEventListener('click',async e=>{const md=e.target.closest('#view [data-message-delete]');if(md){if(!confirm('Excluir esta mensagem definitivamente?'))return;const {error}=await db.from('mensagens').delete().eq('id',md.dataset.messageDelete);if(error){alert('Não foi possível excluir: '+error.message);return;}await loadMessages();render('mensagens');return;}const nr=e.target.closest('#view [data-notification-read]');if(nr){const {error}=await db.from('notificacoes').update({lida:true}).eq('id',nr.dataset.notificationRead);if(error){alert('Não foi possível atualizar: '+error.message);return;}await loadNotifications();render('notificacoes');return;}if(e.target.closest('#view #notifications-read-all')){const {error}=await db.from('notificacoes').update({lida:true}).eq('lida',false);if(error){alert('Não foi possível atualizar: '+error.message);return;}await loadNotifications();render('notificacoes');return;}if(e.target.closest('#view #notifications-refresh')){await loadNotifications();render('notificacoes');return;}if(e.target.closest('#view #messages-refresh')){await loadMessages();render('mensagens');return;}});
document.addEventListener('submit',async e=>{const form=e.target.closest('#view #settings-form');if(!form)return;e.preventDefault();const button=$('settings-save'),status=$('settings-status');button.disabled=true;status.textContent='Salvando...';const values=Object.fromEntries(new FormData(form).entries());values.id=1;values.notificacoes_ativas=form.elements.notificacoes_ativas.checked;values.nome_empresa=(values.nome_empresa||'').trim();values.email_contato=(values.email_contato||'').trim()||null;values.whatsapp=(values.whatsapp||'').replace(/\D/g,'')||null;values.mensagem_rodape=(values.mensagem_rodape||'').trim()||null;values.atualizado_em=new Date().toISOString();try{const {error}=await db.from('configuracoes_prisma').upsert(values,{onConflict:'id'});if(error)throw error;await loadPrismaSettings();render('configuracoes');$('view').insertAdjacentHTML('afterbegin','<div class="notice">Configurações salvas com sucesso.</div>');}catch(error){status.textContent='Erro: '+error.message;button.disabled=false;}});

document.addEventListener('submit',async e=>{const form=e.target.closest('#view #client-form');if(!form)return;e.preventDefault();const save=$('client-save');if(save.disabled)return;const errorBox=$('client-error');if(!form||!form.reportValidity())return;save.disabled=true;save.textContent='Salvando...';errorBox.textContent='Salvando cliente...';try{const values=Object.fromEntries(new FormData(form).entries());const id=values.id;delete values.id;values.nome=(values.nome||'').trim();values.email=(values.email||'').trim()||null;values.telefone=(values.telefone||'').trim()||null;values.empresa=(values.empresa||'').trim()||null;values.servico_interesse=(values.servico_interesse||'').trim()||null;values.observacoes=(values.observacoes||'').trim()||null;values.atualizado_em=new Date().toISOString();const result=id?await db.from('clientes').update(values).eq('id',id).select('id').maybeSingle():await db.from('clientes').insert(values).select('id').maybeSingle();if(result.error)throw result.error;if(!result.data)throw new Error('O banco não confirmou a gravação. Confira sua sessão e as permissões.');await loadClients();render('clientes');const note=document.createElement('div');note.className='notice';note.textContent=id?'Cliente atualizado com sucesso.':'Cliente cadastrado com sucesso.';$('view').prepend(note);}catch(error){errorBox.textContent='Não foi possível salvar: '+(error?.message||'erro desconhecido');save.disabled=false;save.textContent='Salvar cliente';}});

document.addEventListener('click',async e=>{
 const edit=e.target.closest('#view [data-project-edit]');
 if(edit){const p=projects.find(x=>x.id===edit.dataset.projectEdit);if(!p)return;$('project-id').value=p.id;$('project-name').value=p.nome||'';$('project-client').value=p.cliente_id;$('project-service').value=p.servico||'';$('project-value').value=Number(p.valor||0).toFixed(2);$('project-start').value=p.data_inicio||'';$('project-deadline').value=p.prazo_entrega||'';$('project-status').value=p.status||'orcamento';$('project-description').value=p.descricao||'';$('project-notes').value=p.observacoes||'';$('project-form-title').textContent='Editar projeto';$('project-cancel').style.display='inline-block';$('project-save').textContent='Salvar alterações';$('project-name').focus();return;}
 const del=e.target.closest('#view [data-project-delete]');
 if(del){const p=projects.find(x=>x.id===del.dataset.projectDelete);if(!p||!confirm('Excluir o projeto '+p.nome+'?'))return;const {error}=await db.from('projetos').delete().eq('id',p.id);if(error){alert('Não foi possível excluir: '+error.message);return;}await loadProjects();render('projetos');return;}
 if(e.target.closest('#view #project-cancel')){resetProjectForm();return;}
 if(e.target.closest('#view #projects-refresh')){try{await loadProjects();render('projetos');}catch(error){alert('Erro ao atualizar projetos: '+error.message);}return;}
});

document.addEventListener('submit',async e=>{
 const form=e.target.closest('#view #project-form');if(!form)return;
 e.preventDefault();const save=$('project-save');if(save.disabled)return;
 const errorBox=$('project-error');if(!form||!form.reportValidity())return;
 if($('project-start').value&&$('project-deadline').value&&$('project-deadline').value<$('project-start').value){errorBox.textContent='O prazo de entrega não pode ser anterior à data de início.';return;}
 save.disabled=true;save.textContent='Salvando...';errorBox.textContent='Salvando projeto...';
 try{const values=Object.fromEntries(new FormData(form).entries());const id=values.id;delete values.id;values.nome=(values.nome||'').trim();values.servico=(values.servico||'').trim()||null;values.descricao=(values.descricao||'').trim()||null;values.observacoes=(values.observacoes||'').trim()||null;values.valor=Number(values.valor||0);values.data_inicio=values.data_inicio||null;values.prazo_entrega=values.prazo_entrega||null;values.atualizado_em=new Date().toISOString();const result=id?await db.from('projetos').update(values).eq('id',id).select('id').maybeSingle():await db.from('projetos').insert(values).select('id').maybeSingle();if(result.error)throw result.error;if(!result.data)throw new Error('O banco não confirmou a gravação. Confira sua sessão e as permissões.');await loadProjects();render('projetos');const note=document.createElement('div');note.className='notice';note.textContent=id?'Projeto atualizado com sucesso.':'Projeto cadastrado com sucesso.';$('view').prepend(note);
 }catch(error){errorBox.textContent='Não foi possível salvar: '+(error?.message||'erro desconhecido');save.disabled=false;save.textContent='Salvar projeto';}
});


document.addEventListener('click',async e=>{
 const edit=e.target.closest('#view [data-finance-edit]');
 if(edit){const r=receivables.find(x=>x.id===edit.dataset.financeEdit);if(!r)return;$('finance-id').value=r.id;$('finance-description').value=r.descricao||'';$('finance-project').value=r.projeto_id;$('finance-value').value=Number(r.valor||0).toFixed(2);$('finance-due').value=r.vencimento||'';$('finance-status').value=r.status||'pendente';$('finance-paid').value=r.data_pagamento||'';$('finance-method').value=r.forma_pagamento||'';$('finance-notes').value=r.observacoes||'';$('finance-form-title').textContent='Editar recebimento';$('finance-cancel').style.display='inline-block';$('finance-save').textContent='Salvar alterações';$('finance-description').focus();return;}
 const del=e.target.closest('#view [data-finance-delete]');
 if(del){const r=receivables.find(x=>x.id===del.dataset.financeDelete);if(!r||!confirm('Excluir o lançamento '+r.descricao+'?'))return;const {error}=await db.from('recebimentos').delete().eq('id',r.id);if(error){alert('Não foi possível excluir: '+error.message);return;}await loadReceivables();render('financeiro');return;}
 if(e.target.closest('#view #finance-cancel')){resetFinanceForm();return;}
 if(e.target.closest('#view #finance-refresh')){try{await loadReceivables();render('financeiro');}catch(error){alert('Erro ao atualizar financeiro: '+error.message);}return;}
});

document.addEventListener('submit',async e=>{
 const form=e.target.closest('#view #finance-form');if(!form)return;
 e.preventDefault();const save=$('finance-save');if(save.disabled)return;
 const errorBox=$('finance-error');if(!form||!form.reportValidity())return;
 const amount=Number($('finance-value').value);if(!Number.isFinite(amount)||amount<=0){errorBox.textContent='Informe um valor maior que zero.';return;}
 save.disabled=true;save.textContent='Salvando...';errorBox.textContent='Salvando recebimento...';
 try{const values=Object.fromEntries(new FormData(form).entries());const id=values.id;delete values.id;values.descricao=(values.descricao||'').trim();values.valor=amount;values.vencimento=values.vencimento||null;values.status=values.status||'pendente';values.data_pagamento=values.status==='recebido'?(values.data_pagamento||localToday()):null;values.forma_pagamento=(values.forma_pagamento||'').trim()||null;values.observacoes=(values.observacoes||'').trim()||null;values.atualizado_em=new Date().toISOString();const result=id?await db.from('recebimentos').update(values).eq('id',id).select('id').maybeSingle():await db.from('recebimentos').insert(values).select('id').maybeSingle();if(result.error)throw result.error;if(!result.data)throw new Error('O banco não confirmou a gravação. Confira sua sessão e as permissões.');await loadReceivables();render('financeiro');const note=document.createElement('div');note.className='notice';note.textContent=id?'Recebimento atualizado com sucesso.':'Recebimento registrado com sucesso.';$('view').prepend(note);
 }catch(error){errorBox.textContent='Não foi possível salvar: '+(error?.message||'erro desconhecido');save.disabled=false;save.textContent='Salvar recebimento';}
});


document.addEventListener('click',async e=>{
 const edit=e.target.closest('#view [data-expense-edit]');
 if(edit){const x=expenses.find(v=>v.id===edit.dataset.expenseEdit);if(!x)return;$('expense-id').value=x.id;$('expense-description').value=x.descricao||'';$('expense-category').value=x.categoria||'outros';$('expense-project').value=x.projeto_id||'';$('expense-value').value=Number(x.valor||0).toFixed(2);$('expense-due').value=x.vencimento||'';$('expense-status').value=x.status||'pendente';$('expense-paid').value=x.data_pagamento||'';$('expense-method').value=x.forma_pagamento||'';$('expense-notes').value=x.observacoes||'';$('expense-form-title').textContent='Editar despesa';$('expense-cancel').style.display='inline-block';$('expense-save').textContent='Salvar alterações';$('expense-description').focus();return;}
 const del=e.target.closest('#view [data-expense-delete]');
 if(del){const x=expenses.find(v=>v.id===del.dataset.expenseDelete);if(!x||!confirm('Excluir a despesa '+x.descricao+'?'))return;const {error}=await db.from('despesas').delete().eq('id',x.id);if(error){alert('Não foi possível excluir: '+error.message);return;}await loadExpenses();render('despesas');return;}
 if(e.target.closest('#view #expense-cancel')){resetExpenseForm();return;}
 if(e.target.closest('#view #expenses-refresh')){try{await loadExpenses();render('despesas');}catch(error){alert('Erro ao atualizar despesas: '+error.message);}return;}
});

document.addEventListener('submit',async e=>{
 const form=e.target.closest('#view #expense-form');if(!form)return;
 e.preventDefault();const save=$('expense-save');if(save.disabled)return;
 const errorBox=$('expense-error');if(!form||!form.reportValidity())return;const amount=Number($('expense-value').value);if(!Number.isFinite(amount)||amount<=0){errorBox.textContent='Informe um valor maior que zero.';return;}save.disabled=true;save.textContent='Salvando...';errorBox.textContent='Salvando despesa...';
 try{const values=Object.fromEntries(new FormData(form).entries());const id=values.id;delete values.id;values.descricao=(values.descricao||'').trim();values.categoria=values.categoria||'outros';values.projeto_id=values.projeto_id||null;values.valor=amount;values.vencimento=values.vencimento||null;values.status=values.status||'pendente';values.data_pagamento=values.status==='pago'?(values.data_pagamento||localToday()):null;values.forma_pagamento=(values.forma_pagamento||'').trim()||null;values.observacoes=(values.observacoes||'').trim()||null;values.atualizado_em=new Date().toISOString();const result=id?await db.from('despesas').update(values).eq('id',id).select('id').maybeSingle():await db.from('despesas').insert(values).select('id').maybeSingle();if(result.error)throw result.error;if(!result.data)throw new Error('O banco não confirmou a gravação. Confira sua sessão e as permissões.');await loadExpenses();render('despesas');const note=document.createElement('div');note.className='notice';note.textContent=id?'Despesa atualizada com sucesso.':'Despesa registrada com sucesso.';$('view').prepend(note);}catch(error){errorBox.textContent='Não foi possível salvar: '+(error?.message||'erro desconhecido');save.disabled=false;save.textContent='Salvar despesa';}
});

let authCheck=0;
function closePanel(){
 authCheck++;
 loginFactor=null;
 $('mfa-login').classList.add('hidden');
 $('mfa-login').reset();
 $('mfa-login-status').textContent='';
 $('login-form').classList.remove('hidden');
 $('mfa-settings').close();
 const channel=adminRealtime;
 adminRealtime=null;
 if(channel)queueMicrotask(()=>{void db.removeChannel(channel);});
 $('app').classList.add('hidden');
 $('login').classList.remove('hidden');
 $('who').textContent='';
 $('view').replaceChildren();
 setMenu(false,false);
}

let loginFactor=null;
let setupFactor=null;
const factorName='Prisma Desenvolvimento';
const mfaDialog=$('mfa-settings');
const mfaSetup=$('mfa-setup');

async function listMfaFactors(){
 const {data,error}=await db.auth.mfa.listFactors();
 if(error)throw error;
 return data;
}

$('mfa-open').onclick=async()=>{
 const button=$('mfa-open');
 if(button.disabled)return;
 button.disabled=true;
 $('mfa-setup-status').textContent='Consultando configuração…';
 mfaDialog.showModal();
 const operation=authCheck;
 try{
  const factors=await listMfaFactors();
  if(operation!==authCheck||!mfaDialog.open)return;
  if(factors.totp.length){
   $('mfa-setup-status').textContent='Seu autenticador já está ativo. Teste um novo login antes de depender dele.';
   return;
  }
  for(const pending of factors.all.filter(factor=>factor.status==='unverified'&&factor.factor_type==='totp'&&factor.friendly_name===factorName)){
   const {error}=await db.auth.mfa.unenroll({factorId:pending.id});
   if(error)throw error;
  }
  if(operation!==authCheck||!mfaDialog.open)return;
  const {data,error}=await db.auth.mfa.enroll({factorType:'totp',friendlyName:factorName});
  if(error)throw error;
  if(operation!==authCheck||!mfaDialog.open)return;
  const qr=data.totp.qr_code;
  if(!/^data:image\/svg\+xml(?:;[^,]+)?,/.test(qr))throw new Error('QR inválido');
  setupFactor=data.id;
  $('mfa-qr').src=qr;
  $('mfa-setup-status').textContent='';
  mfaSetup.classList.remove('hidden');
  $('mfa-setup-code').focus();
 }catch{
  if(mfaDialog.open)$('mfa-setup-status').textContent='Não foi possível preparar o autenticador. Feche e tente novamente.';
 }finally{
  button.disabled=false;
 }
};

mfaDialog.addEventListener('close',()=>{
 setupFactor=null;
 $('mfa-qr').removeAttribute('src');
 mfaSetup.reset();
 mfaSetup.classList.add('hidden');
});

async function confirmMfa(form,factorId,status,onSuccess){
 const button=form.querySelector('button[type="submit"]');
 if(!factorId||button.disabled)return;
 button.disabled=true;
 status.textContent='Verificando…';
 try{
  const code=form.querySelector('input').value;
  const {error}=await db.auth.mfa.challengeAndVerify({factorId,code});
  if(error)throw error;
  form.reset();
  await onSuccess();
 }catch{
  status.textContent='Não foi possível confirmar. Use o código mais recente do aplicativo e tente novamente.';
 }finally{
  button.disabled=false;
 }
}

mfaSetup.addEventListener('submit',event=>{
 event.preventDefault();
 void confirmMfa(mfaSetup,setupFactor,$('mfa-setup-status'),()=>{
  setupFactor=null;
  $('mfa-qr').removeAttribute('src');
  mfaSetup.classList.add('hidden');
  $('mfa-setup-status').textContent='Autenticador ativado. Encerre a sessão e entre novamente para testar.';
 });
});

$('mfa-login').addEventListener('submit',event=>{
 event.preventDefault();
 void confirmMfa(event.currentTarget,loginFactor,$('mfa-login-status'),init);
});

async function init(){
 const check=++authCheck;
 const {data:{user},error:userError}=await db.auth.getUser();
 if(check!==authCheck||userError||!user)return;
 const {data:admin,error:adminError}=await db.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();
 if(check!==authCheck)return;
 if(adminError||!admin){
  await db.auth.signOut({scope:'local'});
  closePanel();
  $('login-error').textContent=adminError
   ? 'Não foi possível verificar a autorização. Tente novamente.'
   : 'Esta conta não está autorizada a acessar o painel.';
  return;
 }
 try{
  const {data:level,error}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if(error)throw error;
  if(check!==authCheck)return;
  if(level.currentLevel!=='aal2'&&level.nextLevel==='aal2'){
   const factors=await listMfaFactors();
   if(check!==authCheck)return;
   loginFactor=factors.totp[0]?.id;
   if(!loginFactor)throw new Error('Autenticador indisponível');
   $('app').classList.add('hidden');
   $('login').classList.remove('hidden');
   $('login-form').classList.add('hidden');
   $('mfa-login').classList.remove('hidden');
   $('mfa-login-status').textContent='';
   $('mfa-login-code').focus();
   return;
  }
 }catch{
  if(check!==authCheck)return;
  await db.auth.signOut({scope:'local'});
  closePanel();
  $('login-error').textContent='Não foi possível verificar a segurança da sessão. Entre novamente.';
  return;
 }
 $('mfa-login').classList.add('hidden');
 $('login-form').classList.remove('hidden');
 $('who').textContent=user.email;
 $('login-error').textContent='';
 $('login').classList.add('hidden');
 $('app').classList.remove('hidden');
 reviews=[];clients=[];projects=[];receivables=[];expenses=[];messages=[];notifications=[];prismaSettings={};
 render('dashboard');
 try{
  await refresh();
  if(check===authCheck)subscribeAdminRealtime();
 }catch(error){
  if(check===authCheck)$('view').insertAdjacentHTML('afterbegin','<div class="notice" role="status">Não foi possível carregar todos os dados. '+esc(error.message)+'</div>');
 }
}
db.auth.onAuthStateChange((event)=>{
 if(event==='SIGNED_OUT')closePanel();
});
void init();
