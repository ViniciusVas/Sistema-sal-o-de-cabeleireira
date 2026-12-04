# Sistema de salão — protótipo navegável

Protótipo de interface para validar os fluxos diários de um salão: localizar clientes, consultar fichas e registrar atendimentos.

## Como abrir

Abra `index.html` em um navegador. O protótipo não exige instalação nem conexão com banco de dados.

## Fluxos incluídos

- Busca de clientes por nome ou telefone, cadastro, edição, desativação e reativação.
- Ficha da cliente com histórico expansível e acesso para registrar novos atendimentos.
- Edição e cancelamento de atendimentos, com cancelados preservados no histórico.
- Registro de pagamentos, incluindo cortesias de valor zero e pagamentos antecipados.
- Visão geral com seleção de mês e detalhamento dos recebimentos.
- Edição dos dados de perfil pelo menu de três pontos.

## Limites desta versão

Os dados são demonstrativos e mantidos apenas enquanto a página estiver aberta. Não há persistência, autenticação nem integração com PostgreSQL. As regras e decisões ainda sujeitas à validação estão em [PREMISSAS.md](./PREMISSAS.md).
