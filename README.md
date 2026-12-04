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

## Produtos e vendas
Cadastre o produto com o saldo inicial. Confirmar uma venda registra a quantidade e o preço e baixa as unidades. Ajustar estoque define o novo saldo. Produtos informados nos atendimentos servem apenas para histórico. Como os demais dados deste protótipo, os registros duram até recarregar a página.
Informe nome, preço de venda e saldo inicial em unidades. Marca, apresentação, código único e estoque mínimo são opcionais. A venda sugere o preço cadastrado, que pode ser ajustado para aquela venda. O saldo no mínimo configurado já indica reposição.

Em Produtos e vendas, o botão Registrar atendimento abre a ficha. Selecione a cliente e adicione produtos vendidos. Cada item traz o preço cadastrado e permite editar o valor unitário. O total reúne serviços e produtos. O histórico de vendas mostra a compradora, a data, a quantidade, o preço praticado e o subtotal. Cancelar o atendimento estorna os itens vendidos.
