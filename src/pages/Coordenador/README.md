# Organização do módulo Coordenador

Este documento explica a prática usada para tornar as regras de condições e os componentes
do módulo Coordenador mais claros, menores e fáceis de manter.

## Estrutura atual

```text
condicoes.ts
  Regras de domínio compartilhadas

Tipologias/
  TipologiasTab.tsx
    Orquestração da tela de tipologias
  lista/
    ListaTipologias.tsx
      Lista lateral e criação de tipologias
  context/
    TipologiasContext.ts
      Estado compartilhado do módulo Tipologias
    TipologiasProvider.tsx
      Disponibiliza o estado para os componentes filhos
  editor/
    EditorTipologia.tsx
      Estado geral do editor da tipologia selecionada
    CabecalhoEditorTipologia.tsx
      Nome, status e ativação da tipologia
    FormularioVazio.tsx
      Estado quando a tipologia ainda não possui formulário
    FormularioCampos.tsx
      Tabela, ações e cópia do formulário existente
    LinhaCampoFormulario.tsx
      Uma linha da tabela de campos
  hooks/
    useTipologiasTab.ts
      Estado, consultas e ações do módulo
  CelularPreview/
    CelularPreview.tsx
      Estado e fluxo da simulação
    ConfiguracaoPreview.tsx
      Dados de teste do item
    TelaCelularPreview.tsx
      Estrutura da tela do celular
    CampoPreview.tsx
      Renderização de um campo no celular

Modais/
  itens/
    ModalItensTipologias.tsx
      Orquestração do modal de itens
    ControlesItensTipologias.tsx
      Sugestões e associação em lote
    TabelaItensTipologias.tsx
      Lista e edição individual dos itens
    useModalItens.ts
      Estado, consultas e ações do modal

Campos/
  CamposTab.tsx
    Estado e filtro da tabela de campos
  table/
    CamposToolbar.tsx
      Busca, filtro e criação
    CamposTable.tsx
      Renderização da tabela de campos
  modal/
    ModalCampo.tsx
      Composição do modal
    DadosCampo.tsx
      Dados principais do campo
    CondicoesCampo.tsx
      Regras de exibição
    EditorCondicao.tsx
      Uma condição editável
    RodapeModalCampo.tsx
      Ações de salvar, cancelar e ativar/inativar
    ModalCampoProvider.tsx
      Executa o hook do modal
    ModalCampoContext.ts
      Estado compartilhado do modal
    ModalCampoLogic.ts
      Estado, validação e gravação
```

## Responsabilidade de cada parte

### `condicoes.ts`

Concentra regras usadas por mais de uma tela:

- encontrar uma fonte de condição;
- descobrir seu rótulo, tipo, opções e operadores;
- montar o texto resumido da condição;
- verificar visibilidade;
- identificar dependências.

O helper `resolverFonteCondicao()` transforma o código de uma fonte em um objeto completo.
Com isso, as telas não precisam saber se a fonte veio do Hetmo ou do catálogo.

### `EditorCondicao.tsx`

Recebe uma condição e mostra:

- campo observado;
- operador;
- valor esperado;
- botão para remover.

O componente decide somente como editar uma condição. A regra que altera a lista continua
no hook `ModalCampoLogic`.

### `LinhaCampoFormulario.tsx`

Recebe um campo da tabela e renderiza sua linha completa:

- rótulo e tipo;
- condições;
- dependências;
- obrigatório;
- valor padrão;
- mover e remover.

Assim, `TipologiasTab` deixa de conhecer detalhes de apresentação de cada linha.

### `ListaTipologias.tsx` e `EditorTipologia.tsx`

`ListaTipologias` cuida somente da coluna lateral. `EditorTipologia` coordena o cabeçalho
e os dois estados do formulário: vazio ou com campos.

Os componentes `FormularioVazio` e `FormularioCampos` mantêm cada estado separado, evitando
condicionais grandes dentro da tela principal.

Esses componentes não recebem uma lista extensa de props. `TipologiasTab` executa
`useTipologiasTab()` uma única vez e entrega o resultado ao `TipologiasProvider`.
Os componentes internos usam `useTipologiasContext()` para ler o estado e as ações
necessárias.

Essa prática evita:

- props repetidas entre vários níveis;
- componentes que apenas repassam dados;
- divergência entre valores enviados por diferentes componentes;
- interfaces difíceis de ler quando uma tela cresce.

### `CampoPreview.tsx`

Recebe um campo e renderiza a entrada correspondente no celular:

- número;
- texto;
- foto;
- lista de opções;
- botões de escolha.

`CelularPreview` continua responsável pela simulação geral e pelo estado das respostas.

### `ControlesItensTipologias.tsx` e `TabelaItensTipologias.tsx`

O modal de itens ficou limitado à composição. Os controles de sugestão e associação em lote
ficaram em `ControlesItensTipologias`, enquanto a tabela e a edição individual ficaram em
`TabelaItensTipologias`.

### `CamposToolbar.tsx` e `CamposTable.tsx`

`CamposTab` mantém apenas o estado de busca, filtro e seleção. A barra de ferramentas e a
tabela ficaram em componentes próprios, deixando a tela principal curta.

## Benefícios

### Manutenção

- Uma regra compartilhada fica em um único lugar.
- Alterar a forma de resolver uma fonte não exige mudanças em várias telas.
- O comportamento de uma condição pode ser ajustado em `EditorCondicao`.
- A aparência de uma linha da tabela pode ser alterada em `LinhaCampoFormulario`.
- A renderização de um campo no celular pode ser alterada em `CampoPreview`.

Isso reduz o risco de corrigir uma tela e esquecer outra.

### Legibilidade

- Cada arquivo responde a uma pergunta específica.
- Os nomes dos componentes descrevem o que eles exibem.
- A tela principal contém menos estruturas condicionais e mapas grandes.
- A diferença entre campo Hetmo e campo cadastrado fica escondida dentro do resolver.

Um desenvolvedor consegue localizar o comportamento desejado pelo nome do arquivo, sem
precisar ler toda a tela.

### Facilidade

- Novos tipos de condição podem ser tratados em `EditorCondicao`.
- Novos tipos de campo no preview podem ser tratados em `CampoPreview`.
- Uma nova coluna da tabela pode ser adicionada em `LinhaCampoFormulario`.
- A lógica de salvar continua separada da apresentação em `ModalCampoLogic`.

O custo para entender, testar e modificar uma parte fica menor porque o contexto necessário
é limitado.

## Exemplo de fluxo

Quando o usuário edita uma condição:

1. `ModalCampo` apresenta a lista de condições.
2. `EditorCondicao` mostra uma condição específica.
3. `resolverFonteCondicao()` descobre opções, tipo e operadores.
4. `ModalCampoLogic` atualiza a condição na lista.
5. `ModalCampoLogic` valida e envia o campo salvo.

Quando o usuário altera uma tipologia:

1. `TipologiasTab` conecta o hook ao componente visual.
2. `TipologiasProvider` compartilha o estado com os componentes internos.
3. `ListaTipologias` permite escolher ou criar uma tipologia.
4. `EditorTipologia` coordena o cabeçalho e o formulário.
5. `FormularioCampos` apresenta a tabela e as ações de salvar/publicar.

Quando o usuário vê o formulário no celular:

1. `CelularPreview` decide quais campos estão visíveis.
2. `CampoPreview` renderiza cada campo visível.
3. `getOpcoesCampo()` fornece as opções conforme o tipo do campo.

## Regra prática

Antes de adicionar uma nova regra, pergunte:

- Essa regra é usada por mais de uma tela? Coloque em `condicoes.ts`.
- Essa parte é uma unidade visual reutilizável? Extraia um componente.
- Essa parte contém estado ou chamadas externas? Mantenha no hook ou serviço.
- Essa tela está ficando longa? Separe o bloco que possui uma responsabilidade própria.

O objetivo não é criar muitos arquivos, mas dar a cada arquivo uma responsabilidade clara.
