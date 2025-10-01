# 🛠️ Guia de Instalação - Vital Cajá Vet

## Pré-requisitos

### Software Necessário
- **Node.js** versão 18 ou superior
- **pnpm** (recomendado) ou **npm**
- **Git** (para clonar o repositório)

### Verificar Instalações
```bash
# Verificar Node.js
node --version

# Verificar npm
npm --version

# Instalar pnpm (se não tiver)
npm install -g pnpm
```

## Instalação Passo a Passo

### 1. Obter o Projeto
```bash
# Se você tem o projeto em um repositório Git
git clone [URL_DO_REPOSITORIO]
cd vital-caja-pet

# Ou se você baixou o arquivo ZIP
# Extraia o arquivo e navegue até a pasta
cd vital-caja-pet
```

### 2. Instalar Dependências
```bash
# Usando pnpm (recomendado)
pnpm install

# Ou usando npm
npm install
```

### 3. Executar o Projeto
```bash
# Modo desenvolvimento
pnpm run dev

# Ou com npm
npm run dev
```

### 4. Acessar a Aplicação
Abra seu navegador e acesse:
```
http://localhost:5173
```

## Comandos Disponíveis

### Desenvolvimento
```bash
# Iniciar servidor de desenvolvimento
pnpm run dev

# Iniciar com host exposto (para acesso em rede)
pnpm run dev --host
```

### Build
```bash
# Gerar build de produção
pnpm run build

# Visualizar build localmente
pnpm run preview
```

### Linting
```bash
# Verificar código
pnpm run lint
```

## Estrutura de Pastas Após Instalação

```
vital-caja-pet/
├── public/                 # Arquivos públicos
├── src/                    # Código fonte
│   ├── components/         # Componentes React
│   ├── contexts/           # Contextos
│   ├── data/              # Dados mockados
│   ├── services/          # Serviços
│   └── ...
├── node_modules/          # Dependências (criado após install)
├── package.json           # Configurações do projeto
├── vite.config.js         # Configuração do Vite
├── tailwind.config.js     # Configuração do Tailwind
└── README.md              # Documentação
```

## Solução de Problemas

### Erro: "command not found: pnpm"
```bash
# Instalar pnpm globalmente
npm install -g pnpm
```

### Erro: "Port 5173 is already in use"
```bash
# Usar porta diferente
pnpm run dev --port 3000
```

### Erro de Dependências
```bash
# Limpar cache e reinstalar
rm -rf node_modules
rm pnpm-lock.yaml  # ou package-lock.json
pnpm install       # ou npm install
```

### Erro de Permissões (Linux/Mac)
```bash
# Dar permissões de execução
chmod +x node_modules/.bin/*
```

## Configurações Opcionais

### Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto:
```env
# URL da API (quando integrar com backend)
REACT_APP_API_URL=http://localhost:3000/api

# Outras configurações
REACT_APP_APP_NAME=Vital Cajá Vet
```

### Configuração do Editor
Para melhor experiência de desenvolvimento, instale as extensões:

**VS Code:**
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Prettier - Code formatter
- ESLint

## Primeiros Passos Após Instalação

1. **Acesse a aplicação** em `http://localhost:5173`

2. **Faça login** com uma das credenciais:
   - Admin: `admin@vitalcaja.com` / `admin123`
   - Veterinário: `vet@vitalcaja.com` / `vet123`
   - Atendente: `atendente@vitalcaja.com` / `atendente123`

3. **Explore os módulos:**
   - Dashboard
   - Prontuários de Animais
   - Consultas
   - Controle de Vacinas

4. **Teste as funcionalidades:**
   - Navegação entre seções
   - Visualização de detalhes
   - Busca e filtros
   - Responsividade

## Próximos Passos

### Para Desenvolvimento
1. Familiarize-se com a estrutura do código
2. Leia a documentação dos componentes
3. Entenda o sistema de autenticação mockado
4. Explore os dados mockados em `src/data/`

### Para Integração com Backend
1. Configure as variáveis de ambiente
2. Ajuste os endpoints em `src/services/api.js`
3. Implemente os formulários de cadastro/edição
4. Teste a integração com APIs reais

## Suporte

Se encontrar problemas durante a instalação:

1. Verifique se todos os pré-requisitos estão instalados
2. Consulte a seção de solução de problemas
3. Verifique se há atualizações do Node.js
4. Tente reinstalar as dependências

---

**Instalação concluída com sucesso! 🎉**

