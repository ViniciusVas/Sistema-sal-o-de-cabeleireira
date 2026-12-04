# Protótipo — premissas e pontos para validação

Este protótipo é uma interface demonstrativa para validar os fluxos de clientes e atendimentos. Não há conexão com banco de dados; os registros exibidos são exemplos e as alterações ficam apenas na página aberta.

## Decisões representadas

- Nome completo e telefone/WhatsApp são obrigatórios no cadastro de clientes. Nascimento, e-mail, endereço e observações gerais são opcionais.
- A busca única atualiza os resultados enquanto se digita e considera nome e telefone.
- Clientes podem ser desativadas e reativadas. A ficha e o histórico continuam acessíveis.
- Data, valor e ao menos um procedimento são obrigatórios no atendimento. Produtos e observações adicionais são opcionais.
- Valor zero força o estado Pago e dispensa forma de pagamento.
- Para valores acima de zero, a pessoa escolhe Pago ou Pendente. Um atendimento pago exige uma forma de pagamento e uma data de pagamento; pendente não tem forma nem data registrados.
- Data do pagamento é um campo próprio e pode anteceder a data do atendimento.
- Correções do valor de um atendimento pago pedem confirmação. Cancelamentos também pedem confirmação e mantêm o registro visível no histórico.
- Itens cancelados não entram nos indicadores do resumo.
- A visão geral permite escolher mês e ano. Atendimentos e total cobrado são agrupados pela data do atendimento; recebimentos são agrupados pela data do pagamento. Essa separação respeita os dois campos de data, mas a regra dos relatórios financeiros ainda deve ser validada.
- O cartão de recebimentos abre os atendimentos pagos do mês pela data do pagamento; itens cancelados e valores zero ficam fora da lista, pois cortesia não representa dinheiro recebido.
- O menu de reticências abre a edição do perfil com nome para exibição obrigatório e telefone/WhatsApp e e-mail opcionais. Foto, senha e dados do salão ainda não fazem parte desta tela e os campos precisam ser validados.
- Editar atualiza o registro vigente; versões anteriores não são guardadas, pois não haverá trilha de auditoria.
- Não há trilha de auditoria.

## Premissas de interface ainda sujeitas à validação

- Procedimentos e produtos são texto livre nesta etapa; não foi definido um catálogo de serviços ou estoque.
- O telefone é validado com pelo menos 10 dígitos (DDD e número) e o e-mail, quando informado, precisa ter formato básico válido; os formatos finais ainda devem ser definidos.
- Ao editar um atendimento, a cliente vinculada permanece fixa. A conversa não definiu se a troca de cliente deve ser permitida.
- A lista mostra clientes ativas por padrão; os filtros permitem consultar todas ou apenas inativas.
- A data do atendimento inicia no dia atual como conveniência de preenchimento. A data do pagamento é independente e também inicia no dia atual quando Pago é selecionado; ambas podem ser ajustadas livremente.
- Os exemplos de clientes, serviços, produtos, valores e formas de pagamento servem apenas para demonstrar a navegação. As formas listadas são opções provisórias e devem ser validadas.
- A confirmação antes de cancelar preserva o registro com o estado Cancelado. Não são armazenados detalhes de quem alterou, o valor anterior ou a justificativa.

Abra `index.html` no navegador para percorrer a interface.
