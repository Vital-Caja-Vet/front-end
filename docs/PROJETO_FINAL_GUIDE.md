Resumo do Projeto Final

Este frontend já está preparado para integrar três microsserviços independentes e um serviço de autenticação externo, conforme a especificação do professor. Abaixo está o mapa entre requisitos e a implementação, além de como configurar o ambiente.

Arquitetura e Serviços
- ms-prontuario-animal (Python): cadastro de animais, prontuário (consultas, diagnóstico, tratamento, cirurgias, peso, imagens).
- ms-agendamento-consultas (Java): consultas com animal, veterinário, data/hora, tipo (ROTINA/EMERGENCIA) e status (AGENDADA/REALIZADA/CANCELADA).
- ms-controle-vacinas (Node.js): estoque de vacinas/medicamentos, aplicação em animais, alertas de estoque/validade.
- Auth (serviço do professor): login, validação de token, perfil, troca de senha, recuperação.

Integração (Frontend)
- Variáveis de ambiente (arquivo .env) controlam as bases das APIs e o cabeçalho de autenticação:
  - VITE_AUTH_API_URL: base do serviço de autenticação.
  - VITE_MS_PRONTUARIO_URL, VITE_MS_AGENDAMENTO_URL, VITE_MS_VACINAS_URL: bases dos microsserviços.
  - (Opcional) VITE_AUTH_HEADER, VITE_AUTH_SCHEME: cabeçalho e esquema para enviar o token ao Auth (padrão: Authorization + Bearer).
  - (Opcional) VITE_MS_AUTH_HEADER, VITE_MS_AUTH_SCHEME e específicos por serviço: mesmos controles para os microsserviços (padrão: Authorization + Bearer).
- O token JWT é salvo no localStorage como 'token' após o login e é anexado automaticamente em todas as requisições (Authorization: Bearer <token>, a não ser que o token já venha com esquema).

Páginas/Seções Principais
- Login: src/components/auth/Login.jsx. Integra com o serviço de autenticação do professor.
- Dashboard: src/components/common/Dashboard.jsx. Resumo (animais, consultas do dia, vacinas aplicadas, alertas de estoque/validade).
- Prontuário/Animais: src/components/animals/*. CRUD de animais; histórico de consultas; registrar nova consulta.
- Agendamento: src/components/appointments/*. CRUD, edição e cancelamento de consultas.
- Vacinas/Estoque: src/components/vaccines/*. Listagem, criação/edição; aplicação de vacinas; alertas.

Regras de Negócio implementadas no Frontend
- Prontuário:
  - Nova consulta pode ser vinculada a um agendamento existente do animal (opcional). Se vincular e salvar, o frontend chama atualização de status do agendamento para REALIZADA.
  - Um animal com histórico não é removido; a API deve inativá-lo. A UI já trata a mensagem retornada.
- Agendamentos:
  - Valida data/hora futura no formulário.
  - Em caso de conflito (mesmo veterinário/horário), mostra erro quando a API retorna 409.
  - Cancelamento chama a API; a janela mínima de cancelamento deve ser validada no backend.
- Vacinas:
  - Apresenta alertas de estoque baixo e validade próxima (via endpoint dashboard do ms de vacinas).
  - Aplica vacina vinculando a animal e debitando estoque (via API).

Fluxos (alto nível)
- Agendar consulta: Frontend → ms-agendamento-consultas (POST /consultas). Autorização via JWT.
- Realizar consulta: Frontend → ms-prontuario-animal (POST /consultas). Se vinculada a agendamento, após salvar atualiza status no ms-agendamento-consultas para REALIZADA.
- Administrar vacina: Frontend → ms-controle-vacinas (POST /aplicacoes) e consulta de estoque; dashboard para alertas.

Como rodar o frontend
1) Node 18+ instalado.
2) Configurar .env (exemplo):
   - VITE_AUTH_API_URL=https://<host_auth>/api/v1/
   - VITE_MS_PRONTUARIO_URL=http://localhost:8090/api/v1/
   - VITE_MS_AGENDAMENTO_URL=http://localhost:8091/api/v1/
   - VITE_MS_VACINAS_URL=http://localhost:8092/api/v1/
3) Instalar e executar:
   - npm install
   - npm run dev

Observações de Produção
- O atalho de login 'admin/admin' é habilitado apenas em ambiente de desenvolvimento.
- Ajuste VITE_AUTH_HEADER/VITE_AUTH_SCHEME se o serviço do professor exigir formato diferente (ex.: 'Token <jwt>').
- Os microsserviços DEVEM validar o JWT com o serviço do professor no backend (não é função do frontend).

Entregáveis e Organização (sugestão)
- Organização no GitHub com 4 repositórios: ms-prontuario-animal, ms-agendamento-consultas, ms-controle-vacinas e front-end.
- Documentação das APIs (OpenAPI/Swagger em cada serviço).
- Documentação de Arquitetura (diagramas + descrição de integração por token JWT e independência de serviços).
- Apresentação: demonstração do login, CRUDs, regras de negócio (conflito de agendamento, inativação de animal com histórico, alertas de estoque/validade).

