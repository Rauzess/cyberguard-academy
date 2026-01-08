# 🛡️ CyberGuard Academy

![Status](https://img.shields.io/badge/Status-Concluído-green)
![Tech](https://img.shields.io/badge/Tech-HTML%20%7C%20JS%20%7C%20Firebase-blue)

> **Projeto de Extensão Universitária - PUC-PR**
> Plataforma Gamificada de Conscientização em Segurança da Informação.

---

## 🎯 Sobre o Projeto
O **CyberGuard Academy** é uma aplicação web interativa desenvolvida para combater a engenharia social e fraudes digitais através da gamificação. Diferente de cartilhas estáticas, o projeto coloca o usuário no papel de um "Agente de Defesa", onde ele precisa tomar decisões em tempo real contra ameaças simuladas (Phishing, Ransomware, Golpes do Pix, etc.).

O sistema utiliza um banco de dados com **150 cenários reais** de ataques cibernéticos, balanceados dinamicamente por dificuldade.

## ✨ Funcionalidades Técnicas

* **🎮 Engine de Quiz Dinâmico:** Algoritmo que seleciona aleatoriamente 15 questões a cada rodada (5 Fáceis, 5 Médias, 5 Difíceis), garantindo alta replayabilidade.
* **📊 Diagnóstico de Desempenho:** Ao final da partida, o sistema gera um relatório detalhado apontando as vulnerabilidades do usuário (ex: "Você precisa estudar mais sobre Senhas").
* **🏆 Ranking Persistente:** Integração com **Firebase Firestore** para leaderboard global em tempo real.
* **📜 Gerador de Certificados:** Uso da **Canvas API** para renderizar e exportar certificados nominais em imagem (PNG) diretamente no navegador do cliente.
* **🛡️ Segurança:** Sanitização de inputs contra XSS (Cross-Site Scripting) e validação de tipos de dados nas regras de segurança do banco.

## 🛠️ Tecnologias

* **Front-End:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES6 Modules).
* **Back-End (BaaS):** Google Firebase (Firestore Database).
* **Design:** Interface temática "Cyberpunk/Terminal" com design responsivo.

## 🚀 Como Rodar

1.  Clone o repositório:
    ```bash
    git clone [https://github.com/Rauzess/cyberguard-academy.git](https://github.com/Rauzess/cyberguard-academy.git)
    ```
2.  Abra o `index.html` no navegador.

---
**Autor:** Guilherme Rauzes - PUC-PR