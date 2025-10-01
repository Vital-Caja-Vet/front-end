# 🐾 Vital Cajá Vet - Sistema Veterinário

Sistema completo de gestão veterinária desenvolvido em React + Vite com autenticação JWT e dados mockados para desenvolvimento independente.

## 📋 Sobre o Projeto

O **Vital Cajá Vet** é um sistema frontend completo para gestão de clínicas veterinárias, desenvolvido como parte de um projeto de microsserviços. Este frontend funciona de forma independente com dados mockados, permitindo desenvolvimento e demonstração sem necessidade de backend.

### 🎯 Funcionalidades Principais

- **Sistema de Autenticação JWT** com diferentes níveis de acesso
- **Dashboard** com estatísticas e resumo das atividades
- **Gestão de Prontuários** de animais com histórico médico completo
- **Agendamento de Consultas** com calendário e controle de status
- **Controle de Estoque** de vacinas e medicamentos
- **Gestão de Clientes** (estrutura preparada)
- **Relatórios** (estrutura preparada)

### 👥 Tipos de Usuário

1. **Administrador** - Acesso completo ao sistema
2. **Veterinário** - Acesso a prontuários, consultas e vacinas
3. **Atendente** - Acesso a prontuários, consultas e clientes

## 🚀 Tecnologias Utilizadas

- **React 18** - Biblioteca principal
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Framework de CSS
- **shadcn/ui** - Componentes de UI
- **Lucide React** - Ícones
- **date-fns** - Manipulação de datas
- **jwt-decode** - Decodificação de JWT
- **axios** - Cliente HTTP

## 📦 Instalação e Execução

### Pré-requisitos

- Node.js 18+ 
- pnpm (recomendado) ou npm

### Passos para Instalação

1. **Clone ou baixe o projeto**
   ```bash
   cd vital-caja-pet
   ```

2. **Instale as dependências**
   ```bash
   npm i react-day-picker@latest date-fns@^4
   npm install
   ```

3. **Execute o projeto**
   ```bash
   pnpm run dev
   # ou
   npm run dev
   ```

4. **Acesse no navegador**
   ```
   http://localhost:5173
   ```

## 🔐 Credenciais de Demonstração

### Administrador
- **Email:** admin@vitalcaja.com
- **Senha:** admin123
- **Acesso:** Todas as funcionalidades

### Veterinário
- **Email:** vet@vitalcaja.com
- **Senha:** vet123
- **Acesso:** Dashboard, Prontuários, Consultas, Vacinas

### Atendente
- **Email:** atendente@vitalcaja.com
- **Senha:** atendente123
- **Acesso:** Dashboard, Prontuários, Consultas, Clientes

## 📁 Estrutura do Projeto

```
src/
├── components/
│   ├── auth/              # Componentes de autenticação
│   ├── common/            # Componentes compartilhados
│   ├── layout/            # Layout e navegação
│   ├── animals/           # Módulo de animais
│   ├── appointments/      # Módulo de consultas
│   ├── vaccines/          # Módulo de vacinas
│   └── ui/                # Componentes base (shadcn/ui)
├── contexts/              # Contextos React
├── services/              # Serviços de API
├── data/                  # Dados mockados
├── hooks/                 # Hooks customizados
├── lib/                   # Utilitários
└── assets/                # Recursos estáticos
```

## 🎨 Design System

### Cores Principais
- **Verde Principal:** `#16a34a` (green-600)
- **Verde Hover:** `#15803d` (green-700)
- **Cinza Claro:** `#f9fafb` (gray-50)
- **Cinza Escuro:** `#111827` (gray-900)

### Componentes
- Utiliza **shadcn/ui** para componentes base
- **Tailwind CSS** para estilização
- **Lucide React** para ícones consistentes
- Design responsivo para mobile e desktop

## 📊 Dados Mockados

### Animais (3 registros)
- Rex (Golden Retriever)
- Mimi (Persa)
- Thor (Pastor Alemão)

### Consultas (4 registros)
- Diferentes tipos e status
- Veterinários responsáveis
- Horários e observações

### Vacinas (4 tipos)
- V10, Tríplice Felina, Antirrábica, V8
- Controle de estoque e validade
- Alertas automáticos

### Clientes (3 registros)
- Dados completos dos tutores
- Informações de contato
- Endereços

## 🔧 Funcionalidades Implementadas

### ✅ Completas
- [x] Sistema de login com JWT mockado
- [x] Dashboard com estatísticas
- [x] Listagem e visualização de animais
- [x] Histórico médico detalhado
- [x] Agendamento de consultas
- [x] Controle de estoque de vacinas
- [x] Sistema de busca e filtros
- [x] Navegação responsiva
- [x] Controle de acesso por roles

### 🚧 Em Desenvolvimento
- [ ] Formulários de cadastro/edição
- [ ] Módulo de relatórios
- [ ] Calendário interativo
- [ ] Aplicação de vacinas
- [ ] Gestão completa de clientes

## 🔌 Integração com Backend

O projeto está preparado para integração com microsserviços:

### Configuração de API
```javascript
// src/services/api.js
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
});
```

### Interceptadores
- Adiciona automaticamente token JWT nas requisições
- Redireciona para login em caso de token expirado
- Trata erros de autenticação

### Endpoints Esperados
```
GET /api/animals          # Listar animais
GET /api/animals/:id      # Detalhes do animal
POST /api/animals         # Criar animal
PUT /api/animals/:id      # Atualizar animal

GET /api/appointments     # Listar consultas
POST /api/appointments    # Criar consulta
PUT /api/appointments/:id # Atualizar consulta

GET /api/vaccines         # Listar vacinas
POST /api/vaccines        # Criar vacina
PUT /api/vaccines/:id     # Atualizar vacina
```

## 🧪 Testes

### Testes Realizados
- ✅ Autenticação com diferentes usuários
- ✅ Navegação entre módulos
- ✅ Visualização de dados mockados
- ✅ Busca e filtros
- ✅ Responsividade
- ✅ Controle de acesso por roles

### Como Testar
1. Execute o projeto
2. Use as credenciais de demonstração
3. Navegue pelos diferentes módulos
4. Teste as funcionalidades de busca
5. Verifique a responsividade

## 📱 Responsividade

- **Desktop:** Layout completo com sidebar
- **Tablet:** Sidebar colapsável
- **Mobile:** Menu hambúrguer e layout adaptado

## 🚀 Deploy

### Build para Produção
```bash
pnpm run build
# ou
npm run build
```

### Variáveis de Ambiente
```env
REACT_APP_API_URL=https://api.vitalcaja.com
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto é parte de um trabalho acadêmico sobre microsserviços.

## 📞 Suporte

Para dúvidas ou sugestões sobre o projeto, entre em contato através dos canais apropriados da instituição.

## Personalização da marca

### Onde colocar o arquivo
- `public/branding/logo.png` - PNG quadrado (recomendado 512x512 com fundo transparente) usado no login, favicon e atalhos em dispositivos.

### Como preparar rapidamente
1. Exporte a logo quadrada em PNG (ideal >=512x512).
2. Salve como `logo.png` dentro de `public/branding/`.
3. Reinicie o servidor (`pnpm run dev` ou `npm run dev`) para que o Vite recarregue a imagem.

O mesmo arquivo será utilizado automaticamente na tela de login, favicons e manifesto PWA.

---

**Desenvolvido com ❤️ para a disciplina de Microsserviços**

