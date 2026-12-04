# 📚 SABER — Sistema Acadêmico de Boletins e Avaliações Regionais

> *Educação que conecta resultados.*

O **SABER** é uma aplicação web desenvolvida em **React** para gestão acadêmica multiperfil, conectando administradores e estudantes em um ambiente unificado para acompanhamento de notas, frequências, metas pessoais e calendário escolar.

🔗 **Acesse a aplicação online:** [https://gestao-academica-projeto-final.onrender.com](https://gestao-academica-projeto-final.onrender.com)

---

## 🖼️ Visão Geral da Interface

### 🔐 Autenticação e Cadastro Multiperfil
Tela de acesso com suporte para entrada rápida e alternância instantânea de idioma (**PT**, **EN**, **ES**).
![Tela de Login do SABER](./screenshots/login.png)

### 🛠️ Painel do Administrador
Visão gerencial completa com filtros por aluno, curso e semestre, indicadores (KPIs) em tempo real, gráfico de desempenho por disciplina, agenda acadêmica e controle de lançamentos.
![Dashboard do Administrador](./screenshots/homepage.png)

### 🎓 Painel do Aluno
Boletim interativo com cálculo automático de média geral, acompanhamento de frequência mínima (75%), status de aprovação em tempo real e acesso rápido às metas e avaliações.
![Dashboard do Aluno](./screenshots/homealuno.png)

---

## ✨ Principais Funcionalidades

* **Gestão Multiperfil (Admin e Aluno):**
  * **Administrador:** Cadastro de alunos, gerenciamento de disciplinas, lançamento de notas (1ª e 2ª avaliação) e controle de frequência por semestre.
  * **Aluno:** Consulta de boletim individual, situação acadêmica automática (*Aprovado*, *Em atenção* ou *Não registrado*), acompanhamento de objetivos e calendário de provas/trabalhos.
* **Sincronização em Tempo Real:** Todo lançamento realizado pelo administrador reflete imediatamente nos gráficos, médias e tabelas do respectivo estudante.
* **Internacionalização Nativa (`PT` | `EN` | `ES`):** Alternância dinâmica entre Português, Inglês e Espanhol diretamente na barra superior via **React Context API**, sem recarregar a página.
* **Regras de Negócio Automatizadas:** Cálculo dinâmico de médias e validação cruzada entre nota mínima (`6,0`) e frequência mínima exigida (`75%`).
* **Persistência de Dados:** Armazenamento estruturado no `localStorage` do navegador, mantendo os registros salvos entre sessões sem necessidade de servidor externo.
* **Design Responsivo:** Layout adaptado tanto para telas Desktop (gráficos comparativos e tabelas completas) quanto para dispositivos Mobile (cards compactos e acesso rápido).

---

## 🛠️ Tecnologias Utilizadas

* **React** (Hooks: `useState`, `useEffect`, `useContext`)
* **Vite** (Build e servidor de desenvolvimento)
* **JavaScript (ES6+)**
* **CSS3** (Layout responsivo com Grid e Flexbox)
* **LocalStorage API** (Persistência relacional em memória no navegador)
* **Render** (Hospedagem e Deploy Contínuo / CI-CD)

---

## 📂 Estrutura de Pastas

