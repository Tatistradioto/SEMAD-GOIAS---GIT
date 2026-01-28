// ===============================
// MENU SIDEBAR – ABRIR / FECHAR
// ===============================

function toggleMenu(nome) {
  const menu = document.getElementById(`menu-${nome}`);
  if (!menu) return;

  const botao = document.querySelector(
    `.btn-toggle[onclick="toggleMenu('${nome}')"]`
  );

  const seta = botao ? botao.querySelector(".seta") : null;

  const aberto = menu.style.display === "block";

  // Fecha todos
  document.querySelectorAll(".menu-lista").forEach(m => {
    m.style.display = "none";
  });

  document.querySelectorAll(".seta").forEach(s => {
    s.classList.remove("aberta");
  });

  // Abre o clicado
  if (!aberto) {
    menu.style.display = "block";
    if (seta) seta.classList.add("aberta");
  }
}
