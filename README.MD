# 🎫 TicketFlow API - Sistema de Ingressos de Alta Concorrência

Este projeto é uma API robusta de venda de ingressos desenvolvida com foco em **Engenharia de Software**, resolvendo problemas reais de concorrência e integridade de dados. Foi construído para demonstrar o uso de transações ACID, segurança de credenciais e validação rigorosa de dados.

## 🎯 O Desafio Técnico
O principal desafio deste sistema é lidar com a **Alta Concorrência (Race Conditions)**. Em cenários de venda de ingressos populares, milhares de utilizadores podem tentar comprar o mesmo assento ao mesmo tempo. 

### A Solução: Transações ACID
Utilizei as **Transações Interativas do Prisma** para garantir que a operação de "buscar um ingresso disponível" e "marcá-lo como vendido" ocorra de forma atómica. Se dois utilizadores tentarem comprar o último ingresso exatamente no mesmo milissegundo, o banco de dados enfileira as requisições, garantindo que apenas um consiga completar a compra e o outro receba uma mensagem de "Esgotado".

## 🚀 Tecnologias Utilizadas
- **Node.js & TypeScript**: Ambiente de execução e tipagem forte para evitar erros em tempo de desenvolvimento.
- **Express**: Framework web para construção das rotas e middlewares.
- **Prisma ORM**: Camada de abstração do banco de dados com total suporte a TypeScript.
- **PostgreSQL (Neon.tech)**: Banco de dados relacional hospedado na nuvem.
- **Zod**: Biblioteca de validação de esquemas para garantir a integridade dos dados de entrada (Data Sanitization).
- **Bcrypt**: Implementação de Hashing de senhas para garantir que as credenciais nunca sejam guardadas em texto puro.
- **Swagger (OpenAPI)**: Documentação interativa da API para facilitar o consumo por equipas de Front-end.

## 🛡️ Pilares de Robustez do Projeto
1. **Segurança**: As senhas são criptografadas antes de chegarem ao banco de dados.
2. **Validação**: Nenhum dado entra no sistema sem passar pelos filtros do Zod, garantindo e-mails válidos e IDs corretos.
3. **Documentação**: Interface Swagger disponível em `/docs` para teste em tempo real de todas as rotas.
4. **Tratamento de Erros**: Middleware centralizado que captura falhas e retorna mensagens amigáveis e estruturadas ao cliente.

## 📋 Endpoints Principais
- `POST /users`: Cadastro de utilizadores com hash de senha.
- `POST /events`: Criação de eventos com definição de capacidade.
- `POST /events/:id/generate-tickets`: Geração automática de lotes de ingressos.
- `POST /tickets/buy`: Fluxo de compra protegido por transação ACID.
- `GET /users/:id/tickets`: Listagem de ingressos comprados com detalhes do evento.

## ⚙️ Como Executar o Projeto
1. Clone este repositório.
2. Instale as dependências: `npm install`.
3. Configure o ficheiro `.env` com a sua `DATABASE_URL` do Neon.
4. Execute as migrações do banco: `npx prisma migrate dev`.
5. Inicie o servidor: `npx tsx watch src/server.ts`.
6. Aceda à documentação: `http://localhost:3000/docs`.

---
Desenvolvido por **Henrique Castro** – Estudante de Engenharia de Software na **UMC**.