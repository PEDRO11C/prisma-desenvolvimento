/* Configuração pública do Supabase. Nunca coloque a service_role/secret key aqui. */
const SUPABASE_URL = "https://modmykuoqzdqbbazfmrw.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_cSwOhR7F5dgRVnIyU4Rg4w_Jkz04dOE";
const WHATSAPP_NUMBER = "5541998883968";
const whatsappBase = /^55[1-9][0-9]9[0-9]{8}$/.test(WHATSAPP_NUMBER)
  ? `https://wa.me/${WHATSAPP_NUMBER}`
  : null;

if (whatsappBase) {
  const contactWhatsapp = document.getElementById("contact-whatsapp");
  contactWhatsapp.href = whatsappBase;
  contactWhatsapp.hidden = false;
}

const quotePlans = new Set(["Essencial", "Profissional", "Premium"]);
const quotePlan = document.getElementById("quote-plan");
document.querySelectorAll("[data-plan]").forEach(link => {
  link.addEventListener("click", () => {
    if (quotePlans.has(link.dataset.plan)) quotePlan.value = link.dataset.plan;
  });
});

const apiHeaders = {
  apikey: SUPABASE_PUBLISHABLE_KEY
};

function setStatus(elementId, message, isError = false) {
  const element = document.getElementById(elementId);
  element.textContent = message;
  element.style.color = isError ? "#F0A5A5" : "#BFD8C4";
}

async function sendForm(table, payload) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: { ...apiHeaders, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
}

function formHasSpamTrap(data, statusId) {
  if (!data.get("website")) return false;
  setStatus(statusId, "Não foi possível enviar. Recarregue a página e tente novamente.", true);
  return true;
}

document.getElementById("quote-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton.disabled || !form.reportValidity()) return;

  const data = new FormData(form);
  const whatsappLink = document.getElementById("quote-whatsapp");
  whatsappLink.hidden = true;
  if (formHasSpamTrap(data, "quote-status")) return;

  const plan = data.get("plano");
  const selectedPlan = quotePlans.has(plan) ? plan : "";
  const service = data.get("servico");
  const lead = {
    nome: data.get("nome").trim(),
    negocio: data.get("negocio").trim(),
    // Keep the existing database contract and the full notes field.
    servico: service && selectedPlan ? `${service} | Plano: ${selectedPlan}` : service,
    contato: data.get("contato").trim(),
    detalhes: data.get("detalhes").trim() || null
  };
  if (!service || lead.nome.length < 2 || lead.negocio.length < 2 || lead.contato.length < 5) {
    setStatus("quote-status", "Confira seu nome, o tipo de negócio e o contato.", true);
    return;
  }
  if (whatsappBase) {
    const message = [
      "Olá, Prisma! Enviei um pedido de orçamento pelo site e gostaria de conversar.",
      `Serviço desejado: ${service}`,
      ...(selectedPlan ? [`Plano: ${selectedPlan}`] : [])
    ].join("\n");
    whatsappLink.href = `${whatsappBase}?text=${encodeURIComponent(message)}`;
  }
  submitButton.disabled = true;
  setStatus("quote-status", "Registrando sua solicitação...");

  try {
    await sendForm("mensagens", lead);
    form.reset();
    setStatus("quote-status", whatsappBase
      ? "Pedido registrado. Se quiser continuar pelo WhatsApp, use o botão abaixo."
      : "Pedido registrado. Vamos responder pelo contato informado.");
  } catch (error) {
    const alternative = whatsappBase ? " pelo WhatsApp ou por e-mail" : " por e-mail";
    const message = error.status === 429
      ? "O limite de envios foi atingido ou este pedido já foi registrado."
      : "Não foi possível registrar o pedido.";
    setStatus("quote-status", `${message} Você pode entrar em contato${alternative}.`, true);
  } finally {
    whatsappLink.hidden = !whatsappBase;
    submitButton.disabled = false;
  }
});

const reviewForm = document.getElementById("review-form");

function updateStars() {
  const selectedRating = Number(reviewForm.elements.nota.value);
  reviewForm.querySelectorAll(".rating-input").forEach((input) => {
    input.nextElementSibling.classList.toggle("active", Number(input.value) <= selectedRating);
  });
  document.getElementById("rating-hint").textContent =
    selectedRating ? `${selectedRating} de 5 estrelas` : "Selecione";
}

reviewForm.addEventListener("change", updateStars);

function renderStars(rating) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function formatDate(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

function renderReviews(reviews) {
  const list = document.getElementById("reviews-list");
  const count = reviews.length;
  document.getElementById("review-count").textContent =
    count === 1 ? "1 avaliação publicada" : `${count} avaliações publicadas`;

  if (!count) {
    document.getElementById("review-average").textContent = "—";
    document.getElementById("review-average-stars").textContent = "☆☆☆☆☆";
    list.replaceChildren();
    const empty = document.createElement("p");
    empty.className = "empty-reviews";
    empty.textContent = "Ainda não há avaliações publicadas. Seja a primeira pessoa a compartilhar sua experiência!";
    list.appendChild(empty);
    return;
  }

  const average = reviews.reduce((sum, review) => sum + Number(review.nota), 0) / count;
  document.getElementById("review-average").textContent = average.toFixed(1).replace(".", ",");
  document.getElementById("review-average-stars").textContent = renderStars(Math.round(average));
  list.replaceChildren();

  reviews.forEach((review) => {
    const article = document.createElement("article");
    article.className = "review-item";

    const top = document.createElement("div");
    top.className = "review-item-top";
    const name = document.createElement("span");
    name.className = "review-name";
    name.textContent = review.nome;
    const date = document.createElement("span");
    date.className = "review-date";
    date.textContent = formatDate(review.criado_em);
    top.append(name, date);

    const stars = document.createElement("div");
    stars.className = "review-item-stars";
    stars.setAttribute("aria-label", `${review.nota} de 5 estrelas`);
    stars.textContent = renderStars(Number(review.nota));

    const comment = document.createElement("p");
    comment.className = "review-comment";
    comment.textContent = review.comentario;

    article.append(top, stars, comment);
    list.appendChild(article);
  });
}

async function loadReviews() {
  const list = document.getElementById("reviews-list");
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/avaliacoes?select=id,nome,nota,comentario,criado_em&aprovado=eq.true&order=criado_em.desc&limit=30`,
      { headers: apiHeaders }
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const reviews = await response.json();
    renderReviews(reviews);
  } catch (error) {
    console.error("Erro ao carregar avaliações:", error);
    list.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-reviews";
    message.textContent = "Não foi possível carregar as avaliações agora. Tente novamente mais tarde.";
    list.appendChild(message);
    document.getElementById("review-count").textContent = "Falha ao carregar";
  }
}

reviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton.disabled || !form.reportValidity()) return;

  const data = new FormData(form);
  if (formHasSpamTrap(data, "review-status")) return;
  const payload = {
    nome: data.get("nome").trim(),
    nota: Number(data.get("nota")),
    comentario: data.get("comentario").trim()
  };
  if (payload.nome.length < 2 || payload.comentario.length < 10) {
    setStatus("review-status", "Informe seu nome e escreva um comentário com pelo menos 10 caracteres.", true);
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Enviando...";
  setStatus("review-status", "Enviando sua avaliação...");

  try {
    await sendForm("avaliacoes", payload);
    form.reset();
    updateStars();
    setStatus("review-status", "Avaliação enviada! Ela ficará visível após a aprovação da equipe da Prisma.");
  } catch (error) {
    setStatus("review-status", error.status === 429
      ? "O limite de envios foi atingido ou esta avaliação já foi recebida. Aguarde antes de tentar novamente."
      : "Não foi possível enviar agora. Confira sua conexão e tente novamente.", true);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Enviar avaliação";
  }
});

loadReviews();
