export function gerarCertificado(nomeAgente, pontuacao) {
  // 1. Cria um elemento Canvas na memória (invisível)
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // 2. Define o tamanho (tipo um papel A4 deitado, mas em pixels)
  canvas.width = 1200;
  canvas.height = 800;

  // --- DESENHANDO O FUNDO ---
  // Fundo Preto Hacker
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borda Verde Neon
  ctx.strokeStyle = "#00ff00";
  ctx.lineWidth = 20;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Efeito "Scanlines" (linhas finas)
  ctx.fillStyle = "rgba(0, 255, 0, 0.05)";
  for (let i = 0; i < canvas.height; i += 4) {
    ctx.fillRect(0, i, canvas.width, 2);
  }

  // --- TEXTOS ---
  ctx.textAlign = "center";
  ctx.fillStyle = "#00ff00"; // Verde Hacker

  // Título
  ctx.font = "bold 60px 'Courier New', monospace";
  ctx.fillText("CERTIFICADO DE CONCLUSÃO", canvas.width / 2, 200);

  // Subtítulo
  ctx.font = "40px 'Courier New', monospace";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Treinamento Avançado em Cibersegurança", canvas.width / 2, 280);

  // Nome do Agente (O Destaque)
  ctx.font = "bold 80px 'Courier New', monospace";
  ctx.fillStyle = "#00ff00";
  ctx.shadowColor = "#00ff00";
  ctx.shadowBlur = 20; // Efeito Neon no nome
  ctx.fillText(`AGENTE: ${nomeAgente.toUpperCase()}`, canvas.width / 2, 450);

  // Resetar sombra para o resto
  ctx.shadowBlur = 0;

  // Pontuação e Data
  const dataHoje = new Date().toLocaleDateString('pt-BR');
  ctx.font = "30px 'Courier New', monospace";
  ctx.fillStyle = "#cccccc";
  ctx.fillText(`SCORE FINAL: ${pontuacao} // DATA: ${dataHoje}`, canvas.width / 2, 550);

  // Rodapé
  ctx.font = "20px 'Courier New', monospace";
  ctx.fillText("PUC-PR EXTENSION PROJECT // VERIFIED BY SYSTEM", canvas.width / 2, 700);

  // --- DOWNLOAD AUTOMÁTICO ---
  const link = document.createElement('a');
  link.download = `Certificado_CyberGuard_${nomeAgente}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}