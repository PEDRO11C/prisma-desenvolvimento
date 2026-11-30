const db=window.supabase.createClient("https://modmykuoqzdqbbazfmrw.supabase.co","sb_publishable_cSwOhR7F5dgRVnIyU4Rg4w_Jkz04dOE");
const $=id=>document.getElementById(id), login=$("login"),dash=$("dashboard");
function message(id,text,type=""){const e=$(id);e.textContent=text;e.className="status "+type}
function show(on){login.hidden=on;dash.hidden=!on}
function btn(text,cls,fn){const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=text;b.onclick=fn;return b}
async function load(){message("status","Carregando avaliações...");$("reviews").replaceChildren();const {data,error}=await db.from("avaliacoes").select("id,nome,nota,comentario,aprovado,criado_em").order("criado_em",{ascending:false});if(error){message("status","Acesso negado ou erro ao carregar: "+error.message,"error");$("summary").textContent="Não foi possível carregar";return}const pending=data.filter(x=>!x.aprovado).length;$("summary").textContent=data.length+" avaliação(ões) · "+pending+" pendente(s)";if(!data.length){$("reviews").textContent="Nenhuma avaliação encontrada.";message("status","");return}for(const item of data){const card=document.createElement("article");card.className="review";const head=document.createElement("div");head.className="head";const identity=document.createElement("div");const name=document.createElement("div");name.className="name";name.textContent=item.nome;const stars=document.createElement("div");stars.className="stars";stars.textContent="★".repeat(item.nota)+"☆".repeat(5-item.nota);identity.append(name,stars);const date=document.createElement("span");date.className="date";date.textContent=new Date(item.criado_em).toLocaleString("pt-BR");head.append(identity,date);const comment=document.createElement("p");comment.className="comment";comment.textContent=item.comentario;const actions=document.createElement("div");actions.className="actions";const state=document.createElement("span");state.className="status "+(item.aprovado?"ok":"");state.textContent=item.aprovado?"Aprovada e publicada":"Aguardando aprovação";actions.append(state);actions.append(item.aprovado?btn("Retirar publicação","secondary",()=>approval(item.id,false)):btn("Aprovar avaliação","primary",()=>approval(item.id,true)));actions.append(btn("Excluir","danger",()=>remove(item.id)));card.append(head,comment,actions);$("reviews").append(card)}message("status","")}
async function approval(id,value){message("status","Salvando...");const {data,error}=await db.from("avaliacoes").update({aprovado:value}).eq("id",id).select("id").maybeSingle();if(error||!data){message("status","Falha ao atualizar: "+(error?.message||"nenhum registro alterado"),"error");return}await load();message("status",value?"Avaliação aprovada.":"Publicação retirada.","ok")}
async function remove(id){if(!confirm("Excluir esta avaliação permanentemente?"))return;const {data,error}=await db.from("avaliacoes").delete().eq("id",id).select("id").maybeSingle();if(error||!data){message("status","Falha ao excluir: "+(error?.message||"nenhum registro alterado"),"error");return}await load();message("status","Avaliação excluída.","ok")}
async function verifyAdmin(){
 const {data:{user},error:userError}=await db.auth.getUser();
 if(userError||!user)return false;
 const {data:admin,error:adminError}=await db.from("admins").select("user_id").eq("user_id",user.id).maybeSingle();
 return !adminError&&!!admin;
}
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();$("login-btn").disabled=true;message("login-status","Verificando acesso...");
 const {error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
 if(error){$("login-btn").disabled=false;message("login-status","Não foi possível entrar. Confira seus dados.","error");return}
 if(!(await verifyAdmin())){await db.auth.signOut();$("login-btn").disabled=false;show(false);message("login-status","Esta conta não está autorizada a acessar o painel.","error");return}
 $("login-btn").disabled=false;show(true);await load()
});
$("refresh").onclick=load;$("logout").onclick=async()=>{await db.auth.signOut();show(false);$("login-form").reset();message("login-status","Você saiu do painel.")};
db.auth.onAuthStateChange((event)=>{
 if(event==="SIGNED_OUT"){show(false);$("reviews").replaceChildren();}
});
async function restoreSession(){
 const {data:{session}}=await db.auth.getSession();if(session){if(await verifyAdmin()){show(true);await load()}else{await db.auth.signOut();show(false);message("login-status","Esta conta não está autorizada a acessar o painel.","error")}}
}
void restoreSession();
