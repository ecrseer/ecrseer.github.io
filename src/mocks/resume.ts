import type { ResumeBlock } from '../types/resume'

export const resumeBlocks: ResumeBlock[] = [
  {
    id: 'resumo',
    category: 'Perfil',
    title: 'Resumo profissional',
    summary: 'Desenvolvedor full stack desde 2022 em produtos B2B e sistemas de saúde ocupacional.',
    entries: [{
      description: 'Na QWST, criei um assistente de formulários com OpenAI. Na DSG, implementei APIs e integrações com eSocial e investiguei falhas entre frontend, serviços e banco de dados.',
    }],
  },
  {
    id: 'dsg',
    category: 'Experiência profissional',
    title: 'DSG Technology',
    summary: 'APIs, integrações com eSocial e investigação de regressões em saúde ocupacional.',
    entries: [{
      title: 'Desenvolvedor Full Stack',
      meta: 'jan. 2024 – dez. 2026',
      bullets: [
        'Implementei APIs com TypeScript, NestJS, TypeORM e PostgreSQL e integrações SOAP/XML com eSocial, incluindo recibos e estados de processamento.',
        'Revisei consultas e regras de acesso multiempresa, conferindo o vínculo dos registros com o cliente correto e o isolamento dos dados.',
        'Criei cenários HTTP reproduzíveis e usei logs e consultas SQL para validar fluxos e regressões entre frontend, APIs e banco de dados.',
        'Investiguei falhas entre versões, documentei o contexto técnico e participei de code reviews e correções que preservaram as regras de negócio.',
        'Desenvolvi e mantive componentes de saúde ocupacional em Vue 3 e PrimeVue, com reaproveitamento, separação de responsabilidades e refatoração gradual.',
        'Configurei ambientes Linux com Docker Compose para aplicação e banco, acompanhando serviços, logs e requisições na investigação de falhas.',
      ],
    }],
  },
  {
    id: 'qwst',
    category: 'Experiência profissional',
    title: 'QWST',
    summary: 'Assistente de formulários com OpenAI e colaboração em tempo real.',
    entries: [{
      title: 'Desenvolvedor Full Stack',
      meta: 'jan. 2022 – jan. 2024',
      bullets: [
        'Criei um assistente de geração de formulários integrado à OpenAI na plataforma de satisfação do cliente. Trabalhei com TypeScript, NestJS e AWS S3.',
        'Desenvolvi formulários reutilizáveis em Vue, Nuxt e Quasar e campos monetários para diferentes moedas com Intl.NumberFormat.',
        'Organizei o estado com Pinia e implementei colaboração em tempo real com WebSocket/Socket.IO para edição de layouts.',
        'Desenvolvi tabelas com Quasar QTable e consultas MongoDB com ordenação, paginação e agregações com $facet.',
        'Evoluí fluxos de questionários e envio de e-mails em equipe, com Git, reuniões diárias e Kanban.',
      ],
    }],
  },
  {
    id: 'formacao',
    category: 'Educação',
    title: 'Formação acadêmica',
    summary: 'Engenharia de Software no INFNET e Processamento de Dados na FAETEC.',
    entries: [
      {
        title: 'Engenharia de Software',
        meta: 'Instituto INFNET · Rio de Janeiro, Brasil · 2021 – 2026',
      },
      {
        title: 'Processamento de Dados',
        meta: 'Escola técnica estadual República – FAETEC · 2013 – 2017',
      },
    ],
  },
  {
    id: 'competencias',
    category: 'Tecnologias',
    title: 'Competências técnicas',
    summary: 'TypeScript, Node.js, NestJS, Vue 3, PostgreSQL, Docker Compose e testes.',
    technologies: [
      'TypeScript', 'JavaScript', 'Node.js', 'NestJS', 'OpenAI API', 'AWS S3',
      'REST', 'SOAP/XML', 'TypeORM', 'PostgreSQL', 'MongoDB', 'Nuxt', 'Vue 3',
      'Quasar', 'PrimeVue', 'React/Next.js', 'Linux', 'Docker Compose', 'Git',
      'Playwright', 'Cypress', 'Clean Code', 'SOLID',
    ],
    entries: [{ description: 'Conhecimentos complementares: Java e contato com CI/CD em Jenkins.' }],
  },
  {
    id: 'projetos-pessoais',
    category: 'Projetos pessoais',
    title: 'Fluxos de desenvolvimento assistido',
    summary: 'Estruturei skills, hooks e memória persistente no Claude Code e no Codex.',
    entries: [{
      description: 'Organizei registros de decisões, handoffs e roteiros de investigação e validação com revisão humana.',
    }],
  },
]
